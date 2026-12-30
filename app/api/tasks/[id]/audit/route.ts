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

    const { id: task_id } = await params;
    const { verdict, score, notes } = await request.json();

    // Verify user is an Auditor
    const { data: userRecord, error: userError } = await supabase
      .from('users')
      .select('org_id, role')
      .eq('id', session.user.id)
      .single();

    if (userError || !userRecord || userRecord.role !== 'AUDITOR') {
      return NextResponse.json({ error: 'Forbidden. Only Auditors can verify.' }, { status: 403 });
    }

    // Assign the auditor to the task if not already assigned
    const { error: collabError } = await supabase
      .from('task_org_collaborators')
      .insert({
        task_id: task_id,
        org_id: userRecord.org_id,
        role: 'AUDITOR',
      });
      
    if (collabError && collabError.code !== '23505') {
       console.error('Collab assignment Error: ', collabError);
    }

    // Record verification verdict
    const { error: verifyError } = await supabase
      .from('verifications')
      .insert({
        task_id: task_id,
        auditor_org_id: userRecord.org_id,
        verdict: verdict,
        score: score,
        notes: notes,
      });

    if (verifyError) {
      console.error('Verify error:', verifyError);
      return NextResponse.json({ error: 'Failed to record verification' }, { status: 500 });
    }

    // Update task status based on verdict
    const newStatus = verdict === 'VERIFIED' ? 'VERIFIED' : 'DISPUTED';
    await supabase.from('tasks').update({ status: newStatus }).eq('id', task_id);

    return NextResponse.json({ success: true });

  } catch (error) {
    console.error('Verification error:', error);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}
