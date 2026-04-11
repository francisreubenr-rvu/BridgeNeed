import { NextResponse } from 'next/server';
import { createRouteHandlerClient } from '@supabase/auth-helpers-nextjs';
import { cookies } from 'next/headers';

export async function POST(request: Request) {
  try {
    const supabase = createRouteHandlerClient({ cookies });
    const { data: { session } } = await supabase.auth.getSession();

    if (!session) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { need_id, region_id, title, description, expected_completion_date, visibility_flag } = await request.json();

    // 1. Get user's org info
    const { data: userRecord, error: userError } = await supabase
      .from('users')
      .select('org_id, role')
      .eq('id', session.user.id)
      .single();

    if (userError || !userRecord || !['NGO_COORD', 'GOV_OFFICER'].includes(userRecord.role)) {
      return NextResponse.json({ error: 'Forbidden. Only NGOs and Gov Officers can create tasks.' }, { status: 403 });
    }

    // 2. Begin a flow to create a task.
    // Insert into tasks table
    const { data: task, error: taskError } = await supabase
      .from('tasks')
      .insert({
        need_id,
        region_id,
        title,
        description,
        expected_completion_date,
        visibility_flag: visibility_flag !== undefined ? visibility_flag : true,
      })
      .select()
      .single();

    if (taskError) {
      console.error('Task creation error:', taskError);
      return NextResponse.json({ error: 'Failed to create task' }, { status: 500 });
    }

    // 3. Auto-assign the creator's org as LEAD collaborator
    const { error: collabError } = await supabase
      .from('task_org_collaborators')
      .insert({
        task_id: task.id,
        org_id: userRecord.org_id,
        role: 'LEAD',
      });

    if (collabError) {
      console.error('Collab assignment error:', collabError);
    }

    return NextResponse.json({ success: true, task });

  } catch (error) {
    console.error('Task Submission error:', error);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}
