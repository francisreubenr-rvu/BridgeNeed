import { NextResponse } from 'next/server';
import { createRouteHandlerClient } from '@supabase/auth-helpers-nextjs';
import { cookies } from 'next/headers';

export async function POST(request: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const supabase = createRouteHandlerClient({ cookies });
    const { data: { session } } = await supabase.auth.getSession();

    if (!session) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { id: snapshot_id } = await params;

    // Verify user is Gov Officer or Admin
    const { data: userRecord, error: userError } = await supabase
      .from('users')
      .select('org_id, role')
      .eq('id', session.user.id)
      .single();

    if (userError || !userRecord || !['GOV_OFFICER', 'ADMIN'].includes(userRecord.role)) {
      return NextResponse.json({ error: 'Forbidden. Requires Gov Officer or Admin.' }, { status: 403 });
    }

    // Get the snapshot
    const { data: snapshot, error: snapError } = await supabase
      .from('region_metrics_snapshots')
      .select('*')
      .eq('id', snapshot_id)
      .single();

    if (snapError || !snapshot) {
      return NextResponse.json({ error: 'Snapshot not found' }, { status: 404 });
    }

    const target_band = snapshot.human_override_band ? snapshot.human_override_band : snapshot.ml_band;

    // Check if snapshot is already approved
    if (snapshot.status === 'APPROVED') {
      return NextResponse.json({ error: 'Snapshot already approved' }, { status: 400 });
    }

    // Approve the snapshot
    const { error: updateError } = await supabase
      .from('region_metrics_snapshots')
      .update({
        status: 'APPROVED',
        final_band: target_band,
        approved_by: session.user.id,
        approved_at: new Date().toISOString()
      })
      .eq('id', snapshot_id);

    if (updateError) {
      console.error(updateError);
      return NextResponse.json({ error: 'Failed to update snapshot' }, { status: 500 });
    }

    // Update the region's current_band
    const { error: regionError } = await supabase
      .from('regions')
      .update({
        current_band: target_band,
        updated_at: new Date().toISOString()
      })
      .eq('id', snapshot.region_id);

    if (regionError) {
      console.error(regionError);
      return NextResponse.json({ error: 'Failed to update region band' }, { status: 500 });
    }

    return NextResponse.json({ success: true, final_band: target_band });

  } catch (error) {
    console.error('Approve Submission error:', error);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}
