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

    // Create client for user verification
    const token = authHeader.replace('Bearer ', '');
    const anonSupabase = createClient(
      process.env.NEXT_PUBLIC_SUPABASE_URL!,
      process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
    );

    // Create service role client for database operations
    const serviceSupabase = createClient(
      process.env.NEXT_PUBLIC_SUPABASE_URL!,
      process.env.SUPABASE_SERVICE_ROLE_KEY!
    );

    // Verify user is authenticated and is a recruiter
    console.log('🔑 Verifying user with token:', token.slice(0, 20) + '...');
    const { data: { user }, error: authError } = await anonSupabase.auth.getUser(token);
    
    console.log('👤 Auth result:', { 
      hasUser: !!user, 
      userId: user?.id, 
      userEmail: user?.email,
      authError: authError?.message 
    });
    
    if (authError || !user) {
      console.error('❌ Auth error:', authError);
      return NextResponse.json(
        { error: 'Invalid authentication' },
        { status: 401 }
      );
    }

    // Check if user is a recruiter using service role (since we've already verified the user)
    const { data: profile, error: profileError } = await serviceSupabase
      .from('profiles')
      .select('user_type')
      .eq('user_id', user.id)
      .single();

    console.log('🔍 Profile check result:', { 
      userId: user.id, 
      profile, 
      profileError,
      userType: profile?.user_type 
    });

    if (profileError || profile?.user_type !== 'recruiter') {
      console.error('❌ Profile verification failed:', profileError);
      return NextResponse.json(
        { error: 'Only recruiters can post jobs' },
        { status: 403 }
      );
    }

    const jobData = await request.json();

    // Prepare the data for insertion
    const jobPostingData = {
      job_title: jobData.jobTitle,
      company_name: jobData.companyName,
      job_type: jobData.jobType,
      location: jobData.location,
      work_format: jobData.workFormat,
      about_company: jobData.aboutCompany,
      job_description: jobData.jobDescription,
      tasks: jobData.tasks,
      min_qualifications: jobData.minQualifications,
      nice_to_haves: jobData.niceToHaves,
      salary_benefits: jobData.salaryBenefits,
      additional_info: jobData.additionalInfo,
      resume_requirement: jobData.resumeRequirement,
      cover_letter_requirement: jobData.coverLetterRequirement,
      portfolio_requirement: jobData.portfolioRequirement,
      other_requirement: jobData.otherRequirement,
      other_text: jobData.otherText,
      selected_education_modules: jobData.selectedEducationModules,
      selected_challenges: jobData.selectedChallenges,
      selected_competitions: jobData.selectedCompetitions,
      selected_competition_ranking: jobData.selectedCompetitionRanking,
      investment_thesis_required: jobData.investmentThesisRequired,
      recruiter_id: user.id,
      eligible_users_count: jobData.eligibleUsersCount || 0,
      status: 'active'
    };

    // Insert the job posting
    const { data: insertedJob, error: insertError } = await serviceSupabase
      .from('job_postings')
      .insert(jobPostingData)
      .select()
      .single();

    if (insertError) {
      console.error('❌ Error inserting job posting:', insertError);
      return NextResponse.json(
        { error: 'Failed to create job posting' },
        { status: 500 }
      );
    }

    console.log('✅ Job posting created successfully:', { 
      jobId: insertedJob.id, 
      title: insertedJob.job_title,
      company: insertedJob.company_name 
    });

    return NextResponse.json({
      success: true,
      job: insertedJob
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
    console.log('📥 GET /api/job-postings called');
    
    // Get query parameters for filtering
    const { searchParams } = new URL(request.url);
    const jobType = searchParams.get('type');
    const location = searchParams.get('location');
    const search = searchParams.get('search');
    
    console.log('🔍 Query params:', { jobType, location, search });

    // Create service role client for database operations
    const serviceSupabase = createClient(
      process.env.NEXT_PUBLIC_SUPABASE_URL!,
      process.env.SUPABASE_SERVICE_ROLE_KEY!
    );

    // Build the query
    let query = serviceSupabase
      .from('job_postings')
      .select(`
        id,
        job_title,
        company_name,
        job_type,
        location,
        work_format,
        about_company,
        job_description,
        tasks,
        min_qualifications,
        nice_to_haves,
        salary_benefits,
        additional_info,
        resume_requirement,
        cover_letter_requirement,
        portfolio_requirement,
        other_requirement,
        other_text,
        selected_education_modules,
        selected_challenges,
        selected_competitions,
        selected_competition_ranking,
        investment_thesis_required,
        created_at,
        eligible_users_count
      `)
      .eq('status', 'active')
      .order('created_at', { ascending: false });

    // Apply filters
    if (jobType) {
      query = query.eq('job_type', jobType);
    }

    if (location) {
      query = query.ilike('location', `%${location}%`);
    }

    if (search) {
      query = query.or(`job_title.ilike.%${search}%,company_name.ilike.%${search}%,job_description.ilike.%${search}%`);
    }

    const { data: jobs, error } = await query;

    console.log('🗄️ Database query result:', { 
      jobCount: jobs?.length || 0, 
      error: error?.message,
      sampleJob: jobs?.[0] ? {
        id: jobs[0].id,
        title: jobs[0].job_title,
        company: jobs[0].company_name
      } : null
    });

    if (error) {
      console.error('❌ Error fetching job postings:', error);
      return NextResponse.json(
        { error: 'Failed to fetch job postings' },
        { status: 500 }
      );
    }

    // Fetch education modules and challenges to map IDs to labels
    const { data: educationModules, error: educationError } = await serviceSupabase
      .from('education_chapters')
      .select('id, title, order_index');

    const { data: challenges, error: challengesError } = await serviceSupabase
      .from('challenges')
      .select('id, title');

    console.log('📚 Education modules from DB:', educationModules);
    console.log('🎯 Challenges from DB:', challenges);

    if (educationError) {
      console.warn('⚠️ Could not fetch education modules:', educationError);
    }
    if (challengesError) {
      console.warn('⚠️ Could not fetch challenges:', challengesError);
    }

    // Create lookup maps
    const educationMap = new Map();
    if (educationModules) {
      educationModules.forEach(module => {
        educationMap.set(module.id, `Chapter #${module.order_index}: ${module.title}`);
      });
    }

    const challengeMap = new Map();
    if (challenges) {
      challenges.forEach(challenge => {
        challengeMap.set(challenge.id, challenge.title);
      });
    }

    console.log('🗺️ Education map:', Array.from(educationMap.entries()));
    console.log('🗺️ Challenge map:', Array.from(challengeMap.entries()));

    // Transform the data to match what the frontend expects
    const transformedJobs = jobs.map(job => {
      console.log('🔍 Raw job data for transformation:', {
        id: job.id,
        title: job.job_title,
        selected_education_modules: job.selected_education_modules,
        selected_challenges: job.selected_challenges,
        education_modules_type: typeof job.selected_education_modules,
        challenges_type: typeof job.selected_challenges
      });

      // Transform education modules from IDs to objects with labels
      const educationModulesArray = Array.isArray(job.selected_education_modules) 
        ? job.selected_education_modules.map(id => ({
            id,
            label: educationMap.get(id) || `Unknown Module (${id})`
          }))
        : [];

      // Transform challenges from IDs to objects with labels
      const challengesArray = Array.isArray(job.selected_challenges)
        ? job.selected_challenges.map(id => ({
            id,
            label: challengeMap.get(id) || `Unknown Challenge (${id})`
          }))
        : [];

      console.log('🔧 Transformed arrays:', {
        educationModulesArray,
        challengesArray
      });

      return {
        id: job.id,
        title: job.job_title,
        company: job.company_name,
        location: job.location,
        type: job.job_type,
        workFormat: job.work_format,
        posted: formatPostedDate(job.created_at),
        summary: job.job_description ? stripHtml(job.job_description).substring(0, 100) + '...' : '',
        aboutCompany: job.about_company,
        jobDescription: job.job_description,
        tasks: job.tasks,
        minQualifications: job.min_qualifications,
        niceToHaves: job.nice_to_haves,
        salaryBenefits: job.salary_benefits,
        additionalInfo: job.additional_info,
        resumeRequirement: job.resume_requirement,
        coverLetterRequirement: job.cover_letter_requirement,
        portfolioRequirement: job.portfolio_requirement,
        otherRequirement: job.other_requirement,
        otherText: job.other_text,
        educationModules: educationModulesArray,
        challenges: challengesArray,
        competitions: job.selected_competitions,
        competitionRanking: job.selected_competition_ranking,
        investmentThesisRequired: job.investment_thesis_required,
        eligibleUsersCount: job.eligible_users_count
      };
    });

    console.log('✅ Returning job postings:', { 
      count: transformedJobs.length,
      sampleTransformed: transformedJobs[0] ? {
        id: transformedJobs[0].id,
        title: transformedJobs[0].title,
        company: transformedJobs[0].company,
        educationModules: transformedJobs[0].educationModules,
        challenges: transformedJobs[0].challenges
      } : null
    });

    return NextResponse.json({
      success: true,
      jobs: transformedJobs
    });

  } catch (error) {
    console.error('Unexpected error:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}

// Helper function to format posted date
function formatPostedDate(dateString: string): string {
  const date = new Date(dateString);
  const now = new Date();
  const diffTime = Math.abs(now.getTime() - date.getTime());
  const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));

  if (diffDays === 1) return '1 day ago';
  if (diffDays < 7) return `${diffDays} days ago`;
  if (diffDays < 14) return '1 week ago';
  if (diffDays < 30) return `${Math.floor(diffDays / 7)} weeks ago`;
  if (diffDays < 60) return '1 month ago';
  return `${Math.floor(diffDays / 30)} months ago`;
}

// Helper function to strip HTML tags
function stripHtml(html: string): string {
  return html.replace(/<[^>]*>/g, '');
} 