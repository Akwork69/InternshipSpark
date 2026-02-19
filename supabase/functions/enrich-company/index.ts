const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type, x-supabase-client-platform, x-supabase-client-platform-version, x-supabase-client-runtime, x-supabase-client-runtime-version',
};

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const { domain, companyName } = await req.json();

    if (!domain) {
      return new Response(
        JSON.stringify({ success: false, error: 'Domain is required' }),
        { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    const apiKey = Deno.env.get('LOVABLE_API_KEY');
    if (!apiKey) {
      return new Response(
        JSON.stringify({ success: false, error: 'API key not configured' }),
        { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    // Fetch the company website
    const url = `https://${domain}`;
    let websiteContent = '';
    try {
      const resp = await fetch(url, {
        headers: { 'User-Agent': 'VCScout/1.0 (research bot)' },
        signal: AbortSignal.timeout(10000),
      });
      const html = await resp.text();
      // Strip HTML tags to get text content
      websiteContent = html
        .replace(/<script[^>]*>[\s\S]*?<\/script>/gi, '')
        .replace(/<style[^>]*>[\s\S]*?<\/style>/gi, '')
        .replace(/<[^>]+>/g, ' ')
        .replace(/\s+/g, ' ')
        .trim()
        .slice(0, 8000);
    } catch (e) {
      websiteContent = `Could not fetch ${url}. Company name: ${companyName}, domain: ${domain}.`;
    }

    // Also try /about page
    let aboutContent = '';
    try {
      const aboutResp = await fetch(`${url}/about`, {
        headers: { 'User-Agent': 'VCScout/1.0 (research bot)' },
        signal: AbortSignal.timeout(8000),
      });
      if (aboutResp.ok) {
        const html = await aboutResp.text();
        aboutContent = html
          .replace(/<script[^>]*>[\s\S]*?<\/script>/gi, '')
          .replace(/<style[^>]*>[\s\S]*?<\/style>/gi, '')
          .replace(/<[^>]+>/g, ' ')
          .replace(/\s+/g, ' ')
          .trim()
          .slice(0, 4000);
      }
    } catch {}

    const scrapedAt = new Date().toISOString();
    const sources = [{ url, scrapedAt }];
    if (aboutContent) sources.push({ url: `${url}/about`, scrapedAt });

    const prompt = `You are an AI analyst for a venture capital firm. Analyze the following scraped website content for the company "${companyName}" (${domain}).

Website content:
${websiteContent}

${aboutContent ? `About page content:\n${aboutContent}` : ''}

Return a JSON object with EXACTLY these fields:
{
  "summary": "1-2 sentence summary of the company",
  "whatTheyDo": ["3-6 bullet points about what they do"],
  "keywords": ["5-10 relevant keywords"],
  "derivedSignals": ["2-4 signals inferred from the content, e.g. 'Careers page exists suggesting active hiring', 'Recent blog posts indicate active development', 'Changelog present suggesting product maturity'"]
}

Return ONLY valid JSON, no markdown formatting.`;

    const aiResp = await fetch('https://ai.gateway.lovable.dev/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${apiKey}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        model: 'google/gemini-2.5-flash',
        messages: [{ role: 'user', content: prompt }],
        temperature: 0.3,
      }),
    });

    if (!aiResp.ok) {
      const errText = await aiResp.text();
      console.error('AI error:', errText);
      return new Response(
        JSON.stringify({ success: false, error: 'AI analysis failed' }),
        { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    const aiData = await aiResp.json();
    const content = aiData.choices?.[0]?.message?.content || '';

    // Parse JSON from AI response
    let parsed;
    try {
      const jsonMatch = content.match(/\{[\s\S]*\}/);
      parsed = JSON.parse(jsonMatch ? jsonMatch[0] : content);
    } catch {
      parsed = {
        summary: `${companyName} is a company operating at ${domain}.`,
        whatTheyDo: ['Information could not be fully extracted from the website.'],
        keywords: [companyName.toLowerCase(), domain],
        derivedSignals: ['Website is accessible'],
      };
    }

    const enrichment = {
      summary: parsed.summary || '',
      whatTheyDo: parsed.whatTheyDo || [],
      keywords: parsed.keywords || [],
      derivedSignals: parsed.derivedSignals || [],
      sources,
      cachedAt: scrapedAt,
    };

    return new Response(
      JSON.stringify({ success: true, enrichment }),
      { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );

  } catch (error) {
    console.error('Enrichment error:', error);
    return new Response(
      JSON.stringify({ success: false, error: error instanceof Error ? error.message : 'Enrichment failed' }),
      { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );
  }
});
