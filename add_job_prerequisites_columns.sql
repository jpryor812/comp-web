-- Add prerequisites columns to job_postings table
ALTER TABLE job_postings 
ADD COLUMN IF NOT EXISTS required_challenges UUID[] DEFAULT '{}',
ADD COLUMN IF NOT EXISTS required_education_modules UUID[] DEFAULT '{}',
ADD COLUMN IF NOT EXISTS prerequisites_updated_at TIMESTAMP WITH TIME ZONE;

-- Add comment to explain the columns
COMMENT ON COLUMN job_postings.required_challenges IS 'Array of challenge IDs that are required to apply for this job';
COMMENT ON COLUMN job_postings.required_education_modules IS 'Array of education chapter IDs that are required to apply for this job';
COMMENT ON COLUMN job_postings.prerequisites_updated_at IS 'Timestamp when prerequisites were last updated';

-- Create index for efficient prerequisite queries
CREATE INDEX IF NOT EXISTS idx_job_postings_required_challenges ON job_postings USING GIN (required_challenges);
CREATE INDEX IF NOT EXISTS idx_job_postings_required_education ON job_postings USING GIN (required_education_modules); 