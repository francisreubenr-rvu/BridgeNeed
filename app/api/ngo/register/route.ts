import { createServerClient } from '@supabase/auth-helpers-nextjs';
import { cookies } from 'next/headers';
import { NextRequest, NextResponse } from 'next/server';
import { NGORegistrationSchema } from '@/lib/validation';
import { validateEnv } from '@/lib/env_validate';

export async function POST(req: NextRequest) {
  try {
    // Validate Env to prevent silent failures
    validateEnv();

    const body = await req.json();

    // Validate input
    const validation = NGORegistrationSchema.safeParse(body);
    if (!validation.success) {
      return NextResponse.json(
        { error: 'Validation failed', details: validation.error.errors },
        { status: 400 }
      );
    }

    // Create Supabase client
    const cookieStore = cookies();
    const supabase = createServerClient(
      process.env.NEXT_PUBLIC_SUPABASE_URL!,
      process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
      {
        cookies: {
          get(name: string) {
            return cookieStore.get(name)?.value;
          },
          set(name: string, value: string, options: any) {
            cookieStore.set({ name, value, ...options });
          },
          remove(name: string, options: any) {
            cookieStore.set({ name, value: '', ...options });
          },
        },
      }
    );

    // Check if user is authenticated
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      return NextResponse.json(
        { error: 'Unauthorized. Please log in first.' },
        { status: 401 }
      );
    }

    // Insert NGO organization into `orgs`
    const { data: orgData, error: orgError } = await supabase
      .from('orgs')
      .insert({
        name: validation.data.name,
        type: 'NGO',
        geo_scope: validation.data.region,
        verified: false,
        tier: 'BRONZE'
      })
      .select()
      .single();

    if (orgError) {
      console.error('Supabase error:', orgError);
      return NextResponse.json(
        { error: 'Failed to register NGO', details: orgError.message },
        { status: 500 }
      );
    }

    // Create user role entry in `users`
    const { error: roleError } = await supabase.from('users').insert({
      id: user.id,
      org_id: orgData.id,
      role: 'NGO_COORD',
      email: user.email,
    });

    if (roleError) {
      // Rollback org creation on failure
      await supabase.from('orgs').delete().eq('id', orgData.id);
      console.error('Role error:', roleError);
      return NextResponse.json(
        { error: 'Failed to assign role. Rolled back.', details: roleError.message },
        { status: 500 }
      );
    }

    // Auditing is handled automatically by the Postgres trigger `audit_tasks_trigger` / etc.
    // Actually, I didn't add triggers to `orgs` or `users`. Let's add a manual log just in case.
    const { error: auditError } = await supabase.from('audit_logs').insert({
      entity: 'orgs',
      entity_id: orgData.id,
      actor_id: user.id,
      action: 'CREATED_ORG',
      new_values: orgData,
    });
    
    if (auditError) {
      console.warn('Audit log failed but user created:', auditError);
    }

    return NextResponse.json(
      {
        message: 'NGO registered successfully. Pending verification.',
        ngo: orgData,
      },
      { status: 201 }
    );
  } catch (err: any) {
    console.error('Server error:', err);
    return NextResponse.json(
      { error: 'Internal server error', details: err.message },
      { status: 500 }
    );
  }
}
