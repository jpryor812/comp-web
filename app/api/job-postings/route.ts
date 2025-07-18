import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@supabase/supabase-js';
import OpenAI from 'openai';

// Initialize OpenAI client
const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
});

// Function to generate AI job summary
async function generateJobSummary(jobData: any) {
  try {
    console.log('🤖 Generating AI job summary for:', jobData.job_title);
    
    const prompt = `
    Create a concise, structured summary of this job posting for AI-powered resume matching.
    
    JOB POSTING:
    Title: ${jobData.job_title}
    Company: ${jobData.company_name}
    Type: ${jobData.job_type}
    Location: ${jobData.location}
    Work Format: ${jobData.work_format}
    
    About Company: ${jobData.about_company || 'Not specified'}
    Job Description: ${jobData.job_description || 'Not specified'}
    Tasks: ${jobData.tasks || 'Not specified'}
    Minimum Qualifications: ${jobData.min_qualifications || 'Not specified'}
    Nice to Haves: ${jobData.nice_to_haves || 'Not specified'}
    Salary/Benefits: ${jobData.salary_benefits || 'Not specified'}
    Additional Info: ${jobData.additional_info || 'Not specified'}
    
    EDUCATION REQUIREMENTS:
    ${jobData.selected_education_modules ? `Required Education Modules: ${JSON.stringify(jobData.selected_education_modules)}` : 'No specific education modules required'}
    
    CHALLENGE REQUIREMENTS:
    ${jobData.selected_challenges ? `Required Challenges: ${JSON.stringify(jobData.selected_challenges)}` : 'No specific challenges required'}
    
    COMPETITION REQUIREMENTS:
    ${jobData.selected_competitions ? `Required Competitions: ${JSON.stringify(jobData.selected_competitions)}` : 'No specific competitions required'}
    ${jobData.selected_competition_ranking ? `Competition Ranking: ${jobData.selected_competition_ranking}` : ''}
    
    OTHER REQUIREMENTS:
    Investment Thesis Required: ${jobData.investment_thesis_required ? 'Yes' : 'No'}
    Resume Required: ${jobData.resume_requirement || 'Not specified'}
    Cover Letter Required: ${jobData.cover_letter_requirement || 'Not specified'}
    Portfolio Required: ${jobData.portfolio_requirement || 'Not specified'}
    
    Create a structured summary that includes:
    1. Core role and responsibilities
    2. Required skills and qualifications
    3. Preferred qualifications
    4. Education and experience requirements
    5. Technical requirements (if any)
    6. Industry focus
    
    Remove any DEI statements, company boilerplate, legal disclaimers, or non-essential information.
    Focus only on what's needed to match candidates to this role.
    
    Return your response as a concise, well-structured summary (max 300 words).
    `;

    const response = await openai.chat.completions.create({
      model: "gpt-3.5-turbo",
      messages: [
        { 
          role: "system", 
          content: "You are an expert at analyzing job postings and creating concise summaries for AI-powered candidate matching. Focus on extracting the essential requirements and removing irrelevant information." 
        },
        { role: "user", content: prompt }
      ],
      max_tokens: 500,
      temperature: 0.3
    });

    const summary = response.choices[0].message.content?.trim();
    console.log('✅ AI job summary generated successfully');
    
    return summary;
  } catch (error) {
    console.error('❌ Error generating job summary:', error);
    return null;
  }
}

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

    // Check if we're updating an existing draft job
    const isUpdatingExisting = jobData.updateExistingJobId && !jobData.isDraft;
    
    if (isUpdatingExisting) {
      console.log('🔄 Updating existing draft job:', jobData.updateExistingJobId);
      
      // Verify the existing job is a draft and belongs to this user
      const { data: existingJob, error: existingJobError } = await serviceSupabase
        .from('job_postings')
        .select('id, is_draft, recruiter_id')
        .eq('id', jobData.updateExistingJobId)
        .single();
        
      if (existingJobError || !existingJob) {
        console.error('❌ Existing job not found:', existingJobError);
        return NextResponse.json(
          { error: 'Existing job not found' },
          { status: 404 }
        );
      }
      
      if (!existingJob.is_draft) {
        console.error('❌ Trying to update a non-draft job');
        return NextResponse.json(
          { error: 'Cannot update a published job' },
          { status: 400 }
        );
      }
      
      if (existingJob.recruiter_id !== user.id) {
        console.error('❌ Job does not belong to current user');
        return NextResponse.json(
          { error: 'Access denied' },
          { status: 403 }
        );
      }
    }

    // Prepare the data for insertion/update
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
      status: jobData.isDraft ? 'draft' : 'active',
      is_draft: jobData.isDraft || false
    };

    // Insert or update the job posting
    let insertedJob;
    let insertError;
    
    if (isUpdatingExisting) {
      console.log('🔄 Updating existing job posting...');
      const { data, error } = await serviceSupabase
        .from('job_postings')
        .update({
          ...jobPostingData,
          updated_at: new Date().toISOString()
        })
        .eq('id', jobData.updateExistingJobId)
        .select()
        .single();
        
      insertedJob = data;
      insertError = error;
      
      if (!insertError) {
        console.log('✅ Job posting updated successfully:', { 
          jobId: insertedJob.id, 
          title: insertedJob.job_title,
          company: insertedJob.company_name 
        });
      }
    } else {
      console.log('📝 Creating new job posting...');
      const { data, error } = await serviceSupabase
        .from('job_postings')
        .insert(jobPostingData)
        .select()
        .single();
        
      insertedJob = data;
      insertError = error;
      
      if (!insertError) {
        console.log('✅ Job posting created successfully:', { 
          jobId: insertedJob.id, 
          title: insertedJob.job_title,
          company: insertedJob.company_name 
        });
      }
    }

    if (insertError) {
      console.error('❌ Error saving job posting:', insertError);
      return NextResponse.json(
        { error: 'Failed to save job posting' },
        { status: 500 }
      );
    }

    // Generate AI summary for the job posting
    console.log('🤖 Starting AI summary generation...');
    const aiSummary = await generateJobSummary(insertedJob);
    
    if (aiSummary) {
      // Update the job posting with the AI summary
      const { error: updateError } = await serviceSupabase
        .from('job_postings')
        .update({ job_ai_summary: aiSummary })
        .eq('id', insertedJob.id);

      if (updateError) {
        console.error('❌ Error updating job with AI summary:', updateError);
        // Don't fail the request, just log the error
      } else {
        console.log('✅ AI summary added to job posting');
      }
    } else {
      console.warn('⚠️ Failed to generate AI summary, but job posting was created successfully');
    }

    return NextResponse.json({
      success: true,
      job: insertedJob,
      jobId: insertedJob.id,
      aiSummaryGenerated: !!aiSummary,
      isUpdate: isUpdatingExisting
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
      .eq('is_draft', false)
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