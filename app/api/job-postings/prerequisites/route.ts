import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@supabase/supabase-js';

export async function POST(request: NextRequest) {
  try {
    // Get the authorization header
    const authHeader = request.headers.get('authorization');
    if (!authHeader) {
      return NextResponse.json(
        { error: 'Authentication required' },
        { status: 401 }
      );
    }

    // Create service role client for database operations
    const serviceSupabase = createClient(
      process.env.NEXT_PUBLIC_SUPABASE_URL!,
      process.env.SUPABASE_SERVICE_ROLE_KEY!
    );

    const { jobId, prerequisites } = await request.json();

    if (!jobId || !prerequisites) {
      return NextResponse.json(
        { error: 'Job ID and prerequisites are required' },
        { status: 400 }
      );
    }

    console.log('🔍 Setting prerequisites for job:', { jobId, prerequisites });

    // Verify the job belongs to the authenticated recruiter
    const { data: jobPosting, error: jobError } = await serviceSupabase
      .from('job_postings')
      .select('recruiter_id')
      .eq('id', jobId)
      .single();

    if (jobError || !jobPosting) {
      console.error('❌ Error fetching job posting:', jobError);
      return NextResponse.json(
        { error: 'Job posting not found' },
        { status: 404 }
      );
    }

    // Extract user ID from auth header
    const token = authHeader.replace('Bearer ', '');
    const { data: { user }, error: authError } = await serviceSupabase.auth.getUser(token);
    
    if (authError || !user) {
      return NextResponse.json(
        { error: 'Invalid authentication' },
        { status: 401 }
      );
    }

    // Check if user is the job poster
    if (jobPosting.recruiter_id !== user.id) {
      return NextResponse.json(
        { error: 'Access denied. Only the job poster can set prerequisites.' },
        { status: 403 }
      );
    }

    // Update job posting with prerequisites
    const { data: updatedJob, error: updateError } = await serviceSupabase
      .from('job_postings')
      .update({
        required_challenges: prerequisites.challenges || [],
        required_education_modules: prerequisites.education || [],
        prerequisites_updated_at: new Date().toISOString()
      })
      .eq('id', jobId)
      .select()
      .single();

    if (updateError) {
      console.error('❌ Error updating job prerequisites:', updateError);
      return NextResponse.json(
        { error: 'Failed to update job prerequisites' },
        { status: 500 }
      );
    }

    console.log('✅ Job prerequisites updated successfully');
    return NextResponse.json({
      success: true,
      job: updatedJob
    });

  } catch (error) {
    console.error('Unexpected error:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}

export async function GET(request: NextRequest) {
  try {
    // Get the authorization header
    const authHeader = request.headers.get('authorization');
    if (!authHeader) {
      return NextResponse.json(
        { error: 'Authentication required' },
        { status: 401 }
      );
    }

    // Create service role client for database operations
    const serviceSupabase = createClient(
      process.env.NEXT_PUBLIC_SUPABASE_URL!,
      process.env.SUPABASE_SERVICE_ROLE_KEY!
    );

    const { searchParams } = new URL(request.url);
    const jobId = searchParams.get('jobId');

    if (!jobId) {
      return NextResponse.json(
        { error: 'Job ID is required' },
        { status: 400 }
      );
    }

    console.log('🔍 Getting prerequisites for job:', jobId);

    // Get job posting with prerequisites
    const { data: jobPosting, error: jobError } = await serviceSupabase
      .from('job_postings')
      .select('required_challenges, required_education_modules, recruiter_id')
      .eq('id', jobId)
      .single();

    if (jobError || !jobPosting) {
      console.error('❌ Error fetching job posting:', jobError);
      return NextResponse.json(
        { error: 'Job posting not found' },
        { status: 404 }
      );
    }

    // Extract user ID from auth header
    const token = authHeader.replace('Bearer ', '');
    const { data: { user }, error: authError } = await serviceSupabase.auth.getUser(token);
    
    if (authError || !user) {
      return NextResponse.json(
        { error: 'Invalid authentication' },
        { status: 401 }
      );
    }

    // Check if user is the job poster or a student viewing the job
    if (jobPosting.recruiter_id !== user.id) {
      // For students, we'll allow them to see prerequisites to check if they can apply
      const { data: userProfile } = await serviceSupabase
        .from('profiles')
        .select('user_type')
        .eq('user_id', user.id)
        .single();

      if (userProfile?.user_type !== 'student') {
        return NextResponse.json(
          { error: 'Access denied' },
          { status: 403 }
        );
      }
    }

    console.log('✅ Job prerequisites retrieved successfully');
    return NextResponse.json({
      success: true,
      prerequisites: {
        challenges: jobPosting.required_challenges || [],
        education: jobPosting.required_education_modules || []
      }
    });

  } catch (error) {
    console.error('Unexpected error:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
} 