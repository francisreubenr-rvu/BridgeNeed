import { SupabaseClient } from '@supabase/supabase-js';

export class AuthDAL {
  constructor(private supabase: SupabaseClient) {}

  async getUserSession() {
    const { data: { session }, error } = await this.supabase.auth.getSession();
    if (error) throw new Error(`Auth Error: ${error.message}`);
    return session;
  }

  async verifyUserRole(userId: string, allowedRoles: string[]) {
    const { data: userRecord, error } = await this.supabase
      .from('users')
      .select('org_id, role')
      .eq('id', userId)
      .single();

    if (error || !userRecord) {
      throw new Error('User not found in system or unauthorized configuration.');
    }

    if (!allowedRoles.includes(userRecord.role)) {
      throw new Error(`Forbidden. Requires one of: ${allowedRoles.join(', ')}`);
    }

    return userRecord;
  }
}
