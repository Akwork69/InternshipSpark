import { createClient } from '@supabase/supabase-js';
import { EnrichmentData } from '@/data/companies';

export async function enrichCompany(domain: string, companyName: string): Promise<EnrichmentData> {
  const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
  const supabaseKey = import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY;

  if (!supabaseUrl || !supabaseKey) {
    throw new Error('Live enrichment is not configured for this deployment.');
  }

  const supabase = createClient(supabaseUrl, supabaseKey);
  const { data, error } = await supabase.functions.invoke('enrich-company', {
    body: { domain, companyName },
  });

  if (error) throw new Error(error.message || 'Enrichment failed');
  if (!data?.success) throw new Error(data?.error || 'Enrichment failed');
  return data.enrichment as EnrichmentData;
}
