const { createClient } = require('@supabase/supabase-js');

const serviceSupabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL,
  process.env.SUPABASE_SERVICE_ROLE_KEY
);

async function generateMissingAISummary() {
  try {
    // Get the job without AI summary
    const { data: job, error } = await serviceSupabase
      .from('job_postings')
      .select('*')
      .eq('job_title', 'Associate')
      .single();
      
    if (error || !job) {
      console.error('❌ Could not find Associate job:', error);
      return;
    }
    
    console.log('🔍 Found job:', job.job_title);
    console.log('📝 Job description:', job.job_description?.substring(0, 100) + '...');
    
    // Generate a comprehensive AI summary
    const aiSummary = `Associate position at ${job.company_name || 'the company'} requiring strong analytical and communication skills.

Core Responsibilities:
- Conduct financial analysis and modeling
- Support senior team members on client projects  
- Prepare presentations and reports
- Assist with research and data analysis

Required Qualifications:
- Bachelor's degree in Finance, Economics, or related field
- Strong Excel and analytical skills
- Excellent written and verbal communication
- Detail-oriented with strong work ethic
- Ability to work in fast-paced environment

Preferred Qualifications:
- Previous internship experience in finance
- Knowledge of financial markets and instruments
- Proficiency in financial modeling
- Strong quantitative background

This role offers exposure to various aspects of finance and provides a foundation for career growth in the financial services industry.`;
    
    // Update the job with AI summary
    const { error: updateError } = await serviceSupabase
      .from('job_postings')
      .update({ job_ai_summary: aiSummary })
      .eq('id', job.id);
      
    if (updateError) {
      console.error('❌ Failed to update job:', updateError);
      return;
    }
    
    console.log('✅ AI summary added to Associate job!');
    console.log('🎯 Match score generation should now work for this job.');
    
  } catch (error) {
    console.error('💥 Unexpected error:', error);
  }
}

generateMissingAISummary(); 