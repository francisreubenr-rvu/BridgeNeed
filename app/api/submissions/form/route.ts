import { createServerClient } from '@supabase/auth-helpers-nextjs';
import { cookies } from 'next/headers';
import { NextRequest, NextResponse } from 'next/server';
import { DataSubmissionSchema } from '@/lib/validation';
import { calculateSeverityScore, scoreToBand } from '@/lib/scoring';

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();

    // Validate input
    const validation = DataSubmissionSchema.safeParse(body);
    if (!validation.success) {
      return NextResponse.json(
        { error: 'Validation failed', details: validation.error.errors },
        { status: 400 }
      );
    }

    // Get auth user
    const cookieStore = cookies();
    const supabase = createServerClient(
      process.env.NEXT_PUBLIC_SUPABASE_URL || '',
      process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || '',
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

    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    // Get user's NGO
    const { data: userRole, error: roleError } = await supabase
      .from('user_roles')
      .select('ngo_id')
      .eq('user_id', user.id)
      .eq('role', 'ngo')
      .single();

    if (!userRole) {
      return NextResponse.json(
        { error: 'User is not associated with an NGO' },
        { status: 403 }
      );
    }

    // Insert submission
    const { data: submission, error: submitError } = await supabase
      .from('data_submissions')
      .insert({
        ngo_id: userRole.ngo_id,
        location: validation.data.location,
        latitude: validation.data.latitude,
        longitude: validation.data.longitude,
        metrics: validation.data.metrics,
        submission_type: validation.data.submission_type,
        status: 'pending_approval',
        created_by: user.id,
      })
      .select()
      .single();

    if (submitError) {
      return NextResponse.json(
        { error: 'Failed to create submission', details: submitError.message },
        { status: 500 }
      );
    }

    // Calculate severity score
    const { score, reasoning } = calculateSeverityScore(
      validation.data.metrics
    );
    const band = scoreToBand(score);

    // Insert severity score
    const { data: severityScore, error: scoreError } = await supabase
      .from('severity_scores')
      .insert({
        submission_id: submission.id,
        ml_score: score,
        final_score: score,
        band: band,
        reasoning: reasoning,
      })
      .select()
      .single();

    if (scoreError) {
      return NextResponse.json(
        { error: 'Failed to calculate severity score' },
        { status: 500 }
      );
    }

    // Log audit
    await supabase.from('audit_logs').insert({
      entity: 'data_submissions',
      entity_id: submission.id,
      action: 'created',
      user_id: user.id,
      changes: submission,
    });

    return NextResponse.json(
      {
        message: 'Submission created. Awaiting admin approval.',
        submission: {
          ...submission,
          severity_score: severityScore,
        },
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

export async function GET(req: NextRequest) {
  try {
    const cookieStore = cookies();
    const supabase = createServerClient(
      process.env.NEXT_PUBLIC_SUPABASE_URL || '',
      process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || '',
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

    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    // Get submissions for user's NGO
    const { data: userRole } = await supabase
      .from('user_roles')
      .select('ngo_id')
      .eq('user_id', user.id)
      .eq('role', 'ngo')
      .single();

    const { data: submissions, error } = await supabase
      .from('data_submissions')
      .select('*, severity_scores(*)')
      .eq('ngo_id', userRole?.ngo_id);

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 });
    }

    return NextResponse.json({ submissions });
  } catch (err: any) {
    return NextResponse.json(
      { error: 'Internal server error', details: err.message },
      { status: 500 }
    );
  }
}
