import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@supabase/supabase-js';
import OpenAI from 'openai';

// Initialize OpenAI client
const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
});

// Function to generate AI job summary (same as in main route)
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
    const { data: { user }, error: authError } = await anonSupabase.auth.getUser(token);
    
    if (authError || !user) {
      console.error('❌ Auth error:', authError);
      return NextResponse.json(
        { error: 'Invalid authentication' },
        { status: 401 }
      );
    }

    // Check if user is a recruiter
    const { data: profile, error: profileError } = await serviceSupabase
      .from('profiles')
      .select('user_type')
      .eq('user_id', user.id)
      .single();

    if (profileError || profile?.user_type !== 'recruiter') {
      console.error('❌ Profile verification failed:', profileError);
      return NextResponse.json(
        { error: 'Only recruiters can regenerate job summaries' },
        { status: 403 }
      );
    }

    const { jobId } = await request.json();

    if (!jobId) {
      return NextResponse.json(
        { error: 'Job ID is required' },
        { status: 400 }
      );
    }

    // Get the job posting
    const { data: job, error: jobError } = await serviceSupabase
      .from('job_postings')
      .select('*')
      .eq('id', jobId)
      .single();

    if (jobError || !job) {
      console.error('❌ Error fetching job:', jobError);
      return NextResponse.json(
        { error: 'Job not found' },
        { status: 404 }
      );
    }

    // Verify the job belongs to the current recruiter
    if (job.recruiter_id !== user.id) {
      return NextResponse.json(
        { error: 'You can only regenerate summaries for your own job postings' },
        { status: 403 }
      );
    }

    console.log('🤖 Regenerating AI summary for job:', job.job_title);

    // Generate new AI summary
    const aiSummary = await generateJobSummary(job);
    
    if (aiSummary) {
      // Update the job posting with the new AI summary
      const { error: updateError } = await serviceSupabase
        .from('job_postings')
        .update({ 
          job_ai_summary: aiSummary,
          updated_at: new Date().toISOString()
        })
        .eq('id', jobId);

      if (updateError) {
        console.error('❌ Error updating job with AI summary:', updateError);
        return NextResponse.json(
          { error: 'Failed to update job summary' },
          { status: 500 }
        );
      }

      console.log('✅ AI summary regenerated successfully');
      return NextResponse.json({
        success: true,
        jobId: jobId,
        summary: aiSummary
      });
    } else {
      return NextResponse.json(
        { error: 'Failed to generate AI summary' },
        { status: 500 }
      );
    }

  } catch (error) {
    console.error('Unexpected error:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
} 