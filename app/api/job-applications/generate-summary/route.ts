import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@supabase/supabase-js';
import OpenAI from 'openai';

const openai = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });

export async function POST(request: NextRequest) {
  try {
    const { job_application_id } = await request.json();
    if (!job_application_id) {
      return NextResponse.json({ error: 'job_application_id required' }, { status: 400 });
    }

    // Supabase client
    const supabase = createClient(
      process.env.NEXT_PUBLIC_SUPABASE_URL!,
      process.env.SUPABASE_SERVICE_ROLE_KEY!
    );

    // Fetch job application
    const { data: application, error: appError } = await supabase
      .from('job_applications')
      .select('id, user_id, job_posting_id')
      .eq('id', job_application_id)
      .single();
    if (appError || !application) {
      return NextResponse.json({ error: 'Application not found' }, { status: 404 });
    }

    // Fetch user profile
    const { data: profile, error: profileError } = await supabase
      .from('profiles')
      .select('*')
      .eq('user_id', application.user_id)
      .single();
    if (profileError || !profile) {
      return NextResponse.json({ error: 'Profile not found' }, { status: 404 });
    }

    // Fetch job posting (with AI summary)
    const { data: job, error: jobError } = await supabase
      .from('job_postings')
      .select('*')
      .eq('id', application.job_posting_id)
      .single();
    if (jobError || !job) {
      return NextResponse.json({ error: 'Job posting not found' }, { status: 404 });
    }
    if (!job.job_ai_summary) {
      return NextResponse.json({ error: 'Job AI summary missing' }, { status: 400 });
    }

    // AI prompt (reuse your match scoring logic)
    const prompt = `
You are an expert AI recruiter. Analyze the match between this candidate and the job posting.

CANDIDATE PROFILE:
Name: ${profile.first_name} ${profile.last_name}
University: ${profile.university || 'Not specified'}
Major: ${profile.degree_major || 'Not specified'}
Graduation Year: ${profile.graduation_year_end || 'Not specified'}
Summary: ${profile.summary_text || 'Not specified'}
Skills: ${profile.skills ? profile.skills.join(', ') : 'Not specified'}
Professional Experience: ${profile.professional_experience ? JSON.stringify(profile.professional_experience) : 'Not specified'}
Projects: ${profile.projects ? JSON.stringify(profile.projects) : 'Not specified'}
Extracurricular: ${profile.extracurricular ? JSON.stringify(profile.extracurricular) : 'Not specified'}
Current Level: ${profile.current_level || 'Not specified'}

JOB POSTING:
${job.job_ai_summary}

Scoring:
- Experience Level (45%)
- Skills Alignment (35%)
- Education Requirements (20%)
- Be generous: elite candidates should get 95%+
- No perfect 100% scores

Return JSON:
{
  "overall_score": 97,
  "summary": "Goldman Sachs intern, Harvard finance, proven Excel modeling"
}
    `;

    const response = await openai.chat.completions.create({
      model: 'gpt-3.5-turbo',
      messages: [
        { role: 'system', content: 'You are an expert AI recruiter. Be generous for elite candidates.' },
        { role: 'user', content: prompt }
      ],
      response_format: { type: 'json_object' },
      max_tokens: 200,
      temperature: 0.3
    });

    const result = JSON.parse(response.choices[0].message.content || '{}');
    const score = Math.min(result.overall_score || 0, 99);

    // Update job_applications row
    const { error: updateError } = await supabase
      .from('job_applications')
      .update({
        ai_applicant_summary: result.summary,
        ai_applicant_match_score: score,
        ai_applicant_summary_last_updated: new Date().toISOString()
      })
      .eq('id', job_application_id);

    if (updateError) {
      return NextResponse.json({ error: 'Failed to update application' }, { status: 500 });
    }

    return NextResponse.json({
      success: true,
      ai_applicant_summary: result.summary,
      ai_applicant_match_score: score
    });
  } catch (error) {
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}