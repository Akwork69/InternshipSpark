import { supabase } from '@/integrations/supabase/client';
import { EnrichmentData } from '@/data/companies';

export async function enrichCompany(domain: string, companyName: string): Promise<EnrichmentData> {
  const { data, error } = await supabase.functions.invoke('enrich-company', {
    body: { domain, companyName },
  });

  if (error) throw new Error(error.message || 'Enrichment failed');
  if (!data?.success) throw new Error(data?.error || 'Enrichment failed');
  return data.enrichment as EnrichmentData;
}
