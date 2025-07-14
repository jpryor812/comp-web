-- Create match_scores table for storing AI-generated match scores
CREATE TABLE IF NOT EXISTS match_scores (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
    job_posting_id UUID NOT NULL REFERENCES job_postings(id) ON DELETE CASCADE,
    overall_score INTEGER NOT NULL CHECK (overall_score >= 0 AND overall_score <= 99),
    summary TEXT,
    suggestions TEXT[],
    profile_version TEXT, -- Hash of profile data for cache invalidation
    last_updated TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    UNIQUE(user_id, job_posting_id)
);

-- Create index for efficient queries
CREATE INDEX IF NOT EXISTS idx_match_scores_user_id ON match_scores(user_id);
CREATE INDEX IF NOT EXISTS idx_match_scores_job_posting_id ON match_scores(job_posting_id);
CREATE INDEX IF NOT EXISTS idx_match_scores_overall_score ON match_scores(overall_score DESC);

-- Enable RLS
ALTER TABLE match_scores ENABLE ROW LEVEL SECURITY;

-- RLS policies
CREATE POLICY "Users can view their own match scores" ON match_scores
    FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "Recruiters can view match scores for their job postings" ON match_scores
    FOR SELECT USING (
        EXISTS (
            SELECT 1 FROM job_postings 
            WHERE job_postings.id = match_scores.job_posting_id 
            AND job_postings.recruiter_id = auth.uid()
        )
    );

-- Function to get profile version hash for cache invalidation
CREATE OR REPLACE FUNCTION get_profile_version_hash(user_profile_id UUID)
RETURNS TEXT AS $$
DECLARE
    profile_data TEXT;
    hash_value TEXT;
BEGIN
    -- Get relevant profile fields that affect match scores
    SELECT 
        COALESCE(first_name, '') || '|' ||
        COALESCE(last_name, '') || '|' ||
        COALESCE(university, '') || '|' ||
        COALESCE(degree_major, '') || '|' ||
        COALESCE(graduation_year_end::TEXT, '') || '|' ||
        COALESCE(summary_text, '') || '|' ||
        COALESCE(skills::TEXT, '') || '|' ||
        COALESCE(professional_experience::TEXT, '') || '|' ||
        COALESCE(projects::TEXT, '') || '|' ||
        COALESCE(extracurricular::TEXT, '') || '|' ||
        COALESCE(current_level, '')
    INTO profile_data
    FROM profiles 
    WHERE user_id = user_profile_id;
    
    -- Generate hash
    hash_value := encode(sha256(profile_data::bytea), 'hex');
    
    RETURN hash_value;
END;
$$ LANGUAGE plpgsql; 