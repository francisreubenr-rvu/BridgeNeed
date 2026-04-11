import { SupabaseClient } from '@supabase/supabase-js';

export class TasksDAL {
  constructor(private supabase: SupabaseClient) {}

  async createTask(payload: { need_id: string; region_id: string; title: string; description: string; expected_completion_date?: string; visibility_flag?: boolean }) {
    const { data, error } = await this.supabase
      .from('tasks')
      .insert(payload)
      .select()
      .single();
      
    if (error) throw new Error(`Failed to create task: ${error.message}`);
    return data;
  }

  async addCollaborator(taskId: string, orgId: string, role: string) {
    const { error } = await this.supabase
      .from('task_org_collaborators')
      .insert({ task_id: taskId, org_id: orgId, role });
      
    if (error) {
      if (error.code === '23505') throw new Error('Already collaborating on this task.');
      throw new Error(`Failed to add collaborator: ${error.message}`);
    }
  }

  async getPublicTasks() {
    const { data, error } = await this.supabase
      .from('tasks')
      .select('*, regions(name)')
      .eq('visibility_flag', true)
      .order('created_at', { ascending: false });
      
    if (error) throw new Error(`Failed to load tasks: ${error.message}`);
    return data;
  }

  async getTasksByOrg(orgId: string) {
    const { data, error } = await this.supabase
      .from('task_org_collaborators')
      .select('role, tasks(*, regions(name))')
      .eq('org_id', orgId);
      
    if (error) throw new Error(`Failed to load org tasks: ${error.message}`);
    return data;
  }
  
  async updateTaskStatus(taskId: string, status: string) {
    const { error } = await this.supabase
      .from('tasks')
      .update({ status })
      .eq('id', taskId);
    if (error) throw new Error(`Failed to update task status: ${error.message}`);
  }
}
