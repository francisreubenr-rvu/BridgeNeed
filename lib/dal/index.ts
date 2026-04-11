import { SupabaseClient } from '@supabase/supabase-js';
import { AuthDAL } from './auth';
import { TasksDAL } from './tasks';
import { MetricsDAL } from './metrics';

export class BridgeNeedsDAL {
  public auth: AuthDAL;
  public tasks: TasksDAL;
  public metrics: MetricsDAL;

  constructor(supabaseClient: SupabaseClient) {
    this.auth = new AuthDAL(supabaseClient);
    this.tasks = new TasksDAL(supabaseClient);
    this.metrics = new MetricsDAL(supabaseClient);
  }
}

// Global factory to instantiate
export const createDAL = (supabase: SupabaseClient) => new BridgeNeedsDAL(supabase);
