import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@supabase/supabase-js';
import OpenAI from 'openai';

// Initialize OpenAI client
const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
});

// Function to generate match score using GPT (resume-based only)
async function generateMatchScore(userProfile: any, jobSummary: any) {
  try {
    console.log('🤖 Generating match score for user:', userProfile.first_name, 'vs job:', jobSummary.job_title);
    
    const prompt = `
    You are an expert AI recruiter analyzing the match between a candidate and a job posting.
    
    CANDIDATE PROFILE:
    Name: ${userProfile.first_name} ${userProfile.last_name}
    University: ${userProfile.university || 'Not specified'}
    Major: ${userProfile.degree_major || 'Not specified'}
    Graduation Year: ${userProfile.graduation_year_end || 'Not specified'}
    Summary: ${userProfile.summary_text || 'Not specified'}
    Skills: ${userProfile.skills ? userProfile.skills.join(', ') : 'Not specified'}
    Professional Experience: ${userProfile.professional_experience ? JSON.stringify(userProfile.professional_experience) : 'Not specified'}
    Projects: ${userProfile.projects ? JSON.stringify(userProfile.projects) : 'Not specified'}
    Extracurricular: ${userProfile.extracurricular ? JSON.stringify(userProfile.extracurricular) : 'Not specified'}
    Current Level: ${userProfile.current_level || 'Not specified'}
    
    JOB POSTING:
    ${jobSummary.job_ai_summary || 'No AI summary available'}
    
    Analyze the match between this candidate and job posting. Consider:
    1. Experience Level (45% weight) - Proven skill application, real-world impact, project complexity
    2. Skills Alignment (35% weight) - Technical capabilities, domain knowledge, skill relevance
    3. Education Requirements (20% weight) - University prestige, major relevance, academic foundation
    
    IMPORTANT SCORING GUIDELINES:
    - Focus ONLY on the candidate's resume/profile match
    - Do NOT consider completed challenges or education modules (handled as prerequisites)
    - Be GENEROUS with scoring - good candidates should see 85%+ scores
    - Excellent candidates should see 95%+ scores
    - Perfect matches are rare, so 95%+ indicates "very likely to interview"
    - Base scores should start higher for good fits (70%+ for decent matches)
    
    SCORING BREAKDOWN:
    - 95-99: Excellent match (very likely to interview)
    - 85-94: Very good match (probably interview)
    - 75-84: Good match (maybe interview)
    - 65-74: Fair match (unlikely to interview)
    - Below 65: Poor match (probably not interview)
    
    Return your analysis as JSON in the following format:
    {
      "overall_score": 92,
      "summary": "Strong technical background with proven Excel skills",
      "suggestions": [
        "Add more specific project outcomes to strengthen application",
        "Include quantifiable achievements in experience descriptions"
      ]
    }
    
    For suggestions, recommend ways to improve their profile/resume for this type of role.
    Keep the summary brief (5-20 words) and actionable.
    `;

    const response = await openai.chat.completions.create({
      model: "gpt-3.5-turbo",
      messages: [
        { 
          role: "system", 
          content: "You are an expert AI recruiter that analyzes candidate-job matches. Be generous with scoring for good candidates while maintaining meaningful differentiation. Focus on resume/profile fit only." 
        },
        { role: "user", content: prompt }
      ],
      response_format: { type: "json_object" },
      max_tokens: 300,
      temperature: 0.3
    });

    const result = JSON.parse(response.choices[0].message.content || '{}');
    
    // Ensure score doesn't exceed 99% (no perfect 100%)
    if (result.overall_score > 99) {
      result.overall_score = 99;
    }
    
    console.log('✅ Match score generated successfully');
    
    return result;
  } catch (error) {
    console.error('❌ Error generating match score:', error);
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

    // Create service role client for database operations
    const serviceSupabase = createClient(
      process.env.NEXT_PUBLIC_SUPABASE_URL!,
      process.env.SUPABASE_SERVICE_ROLE_KEY!
    );

    const { userId, jobId, forceRegenerate = false } = await request.json();

    if (!userId || !jobId) {
      return NextResponse.json(
        { error: 'User ID and Job ID are required' },
        { status: 400 }
      );
    }

    console.log('🔍 Generating match score for:', { userId, jobId, forceRegenerate });

    // Get user profile
    const { data: userProfile, error: profileError } = await serviceSupabase
      .from('profiles')
      .select('*')
      .eq('user_id', userId)
      .single();

    if (profileError || !userProfile) {
      console.error('❌ Error fetching user profile:', profileError);
      return NextResponse.json(
        { error: 'User profile not found' },
        { status: 404 }
      );
    }

    // Check if user is a student (only students get match scores)
    if (userProfile.user_type !== 'student') {
      return NextResponse.json(
        { error: 'Match scores are only generated for students' },
        { status: 400 }
      );
    }

    // Get job posting with AI summary
    const { data: jobPosting, error: jobError } = await serviceSupabase
      .from('job_postings')
      .select('*')
      .eq('id', jobId)
      .single();

    if (jobError || !jobPosting) {
      console.error('❌ Error fetching job posting:', jobError);
      return NextResponse.json(
        { error: 'Job posting not found' },
        { status: 404 }
      );
    }

    // Check if job has AI summary
    if (!jobPosting.job_ai_summary) {
      return NextResponse.json(
        { error: 'Job posting does not have an AI summary. Please regenerate the job summary first.' },
        { status: 400 }
      );
    }

    // Check if we should filter by job type (intern vs full-time)
    const currentYear = new Date().getFullYear();
    const yearsUntilGraduation = (userProfile.graduation_year_end || currentYear) - currentYear;
    
    // Filter logic: Freshman/Sophomore/Junior → Intern roles, Senior → Full-time roles
    if (yearsUntilGraduation > 1 && jobPosting.job_type !== 'internship') {
      return NextResponse.json(
        { error: 'Job type does not match student graduation timeline' },
        { status: 400 }
      );
    }
    
    if (yearsUntilGraduation <= 1 && jobPosting.job_type === 'internship') {
      return NextResponse.json(
        { error: 'Job type does not match student graduation timeline' },
        { status: 400 }
      );
    }

    // Check if match score already exists and is recent (unless force regenerate)
    if (!forceRegenerate) {
      const { data: existingScore, error: scoreError } = await serviceSupabase
        .from('match_scores')
        .select('*')
        .eq('user_id', userId)
        .eq('job_posting_id', jobId)
        .single();

      if (existingScore && !scoreError) {
        // Check if score is less than 7 days old
        const scoreAge = Date.now() - new Date(existingScore.last_updated).getTime();
        const sevenDaysMs = 7 * 24 * 60 * 60 * 1000;
        
        if (scoreAge < sevenDaysMs) {
          console.log('✅ Returning existing match score (less than 7 days old)');
          return NextResponse.json({
            success: true,
            score: existingScore,
            isCached: true
          });
        }
      }
    }

    // Generate new match score (resume-based only)
    console.log('🤖 Generating new match score...');
    const matchScore = await generateMatchScore(userProfile, jobPosting);
    
    if (!matchScore) {
      return NextResponse.json(
        { error: 'Failed to generate match score' },
        { status: 500 }
      );
    }

    // Calculate profile version hash for cache invalidation
    const profileVersion = await serviceSupabase.rpc('get_profile_version_hash', { user_profile_id: userId });

    // Save match score to database
    const { data: savedScore, error: saveError } = await serviceSupabase
      .from('match_scores')
      .upsert({
        user_id: userId,
        job_posting_id: jobId,
        overall_score: matchScore.overall_score,
        summary: matchScore.summary,
        suggestions: matchScore.suggestions || [],
        profile_version: profileVersion,
        last_updated: new Date().toISOString()
      })
      .select()
      .single();

    if (saveError) {
      console.error('❌ Error saving match score:', saveError);
      return NextResponse.json(
        { error: 'Failed to save match score' },
        { status: 500 }
      );
    }

    console.log('✅ Match score saved successfully');
    return NextResponse.json({
      success: true,
      score: savedScore,
      isCached: false
    });

  } catch (error) {
    console.error('Unexpected error:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
} 