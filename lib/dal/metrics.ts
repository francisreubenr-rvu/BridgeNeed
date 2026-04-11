import { SupabaseClient } from '@supabase/supabase-js';

export class MetricsDAL {
  constructor(private supabase: SupabaseClient) {}

  async submitSnapshot(payload: { region_id: string; submitter_org_id: string; metrics: any; ml_score: number; ml_band: string; human_override_band?: string; override_justification?: string; status: string }) {
    const { data, error } = await this.supabase
      .from('region_metrics_snapshots')
      .insert(payload)
      .select()
      .single();
      
    if (error) throw new Error(`Failed to insert snapshot: ${error.message}`);
    return data;
  }

  async getPendingApprovals() {
    const { data, error } = await this.supabase
      .from('region_metrics_snapshots')
      .select('*, regions(name, code), orgs(name)')
      .eq('status', 'PENDING')
      .order('created_at', { ascending: false });
      
    if (error) throw new Error(`Failed to fetch pending snapshots: ${error.message}`);
    return data;
  }

  async getSnapshotById(id: string) {
    const { data, error } = await this.supabase
      .from('region_metrics_snapshots')
      .select('*')
      .eq('id', id)
      .single();
      
    if (error) throw new Error(`Failed to fetch snapshot: ${error.message}`);
    return data;
  }

  async approveSnapshot(snapshotId: string, regionId: string, targetBand: string, userId: string) {
    // We execute this in a pseudo-transaction style inside the logic block, 
    // but moving to a Supabase RPC transaction is more resilient if constraints align.
    
    // 1. Update Snapshot
    const { error: updateError } = await this.supabase
      .from('region_metrics_snapshots')
      .update({
        status: 'APPROVED',
        final_band: targetBand,
        approved_by: userId,
        approved_at: new Date().toISOString()
      })
      .eq('id', snapshotId);

    if (updateError) throw new Error(`Snapshot update failed: ${updateError.message}`);

    // 2. Update Region
    const { error: regionError } = await this.supabase
      .from('regions')
      .update({
        current_band: targetBand,
        updated_at: new Date().toISOString()
      })
      .eq('id', regionId);

    if (regionError) throw new Error(`Region update failed: ${regionError.message}`);
  }
}
