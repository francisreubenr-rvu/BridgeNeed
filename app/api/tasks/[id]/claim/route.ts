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

    // Verify user is NGO
    const { data: userRecord, error: userError } = await supabase
      .from('users')
      .select('org_id, role')
      .eq('id', session.user.id)
      .single();

    if (userError || !userRecord || userRecord.role !== 'NGO_COORD') {
      return NextResponse.json({ error: 'Forbidden. Only NGOs can claim.' }, { status: 403 });
    }

    // Insert into task_org_collaborators as a PARTNER
    const { error: collabError } = await supabase
      .from('task_org_collaborators')
      .insert({
        task_id: task_id,
        org_id: userRecord.org_id,
        role: 'PARTNER',
      });

    if (collabError) {
      // Check for uniqueness constraint violation (already joined)
      if (collabError.code === '23505') {
         return NextResponse.json({ error: 'Already collaborating on this task.' }, { status: 400 });
      }
      console.error('Claim error:', collabError);
      return NextResponse.json({ error: 'Failed to claim task' }, { status: 500 });
    }

    // Update the task status to IN_PROGRESS if it was POSTED
    await supabase.from('tasks').update({ status: 'IN_PROGRESS' }).eq('id', task_id).eq('status', 'POSTED');

    return NextResponse.json({ success: true });

  } catch (error) {
    console.error('Task Claim error:', error);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}
