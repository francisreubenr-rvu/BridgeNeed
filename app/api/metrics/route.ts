import { NextResponse } from 'next/server';
import { createRouteHandlerClient } from '@supabase/auth-helpers-nextjs';
import { cookies } from 'next/headers';

const ML_SERVICE_URL = process.env.ML_SERVICE_URL || 'http://localhost:8000';

export async function POST(request: Request) {
  try {
    const supabase = createRouteHandlerClient({ cookies });
    const { data: { session } } = await supabase.auth.getSession();

    if (!session) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { region_id, metrics, override_band, override_justification } = await request.json();

    // 1. Get user's org info
    const { data: userRecord, error: userError } = await supabase
      .from('users')
      .select('org_id, role')
      .eq('id', session.user.id)
      .single();

    if (userError || !userRecord || userRecord.role !== 'NGO_COORD') {
      return NextResponse.json({ error: 'Forbidden. Must be an NGO Coordinator.' }, { status: 403 });
    }

    // 2. Call ML Microservice
    const mlResponse = await fetch(`${ML_SERVICE_URL}/score`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(metrics),
    });

    if (!mlResponse.ok) {
      throw new Error('ML service failed to score metrics');
    }

    const mlData = await mlResponse.json();

    // 3. Insert region_metrics_snapshots into Supabase
    const { data: snapshot, error: insertError } = await supabase
      .from('region_metrics_snapshots')
      .insert({
        region_id: region_id,
        submitter_org_id: userRecord.org_id,
        metrics: metrics,
        ml_score: mlData.ml_score,
        ml_band: mlData.band,
        human_override_band: override_band || null,
        override_justification: override_justification || null,
        status: 'PENDING'
      })
      .select()
      .single();

    if (insertError) {
      console.error('Failed to insert snapshot', insertError);
      return NextResponse.json({ error: 'Database error' }, { status: 500 });
    }

    return NextResponse.json({ success: true, snapshot });

  } catch (error) {
    console.error('Submission error:', error);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}
