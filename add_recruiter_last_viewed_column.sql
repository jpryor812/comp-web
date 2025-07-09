-- Add recruiter_last_viewed_applicants column to profiles table
-- This tracks when recruiters last viewed their applicants page to show "new applicant" banners

ALTER TABLE profiles 
ADD COLUMN IF NOT EXISTS recruiter_last_viewed_applicants TIMESTAMPTZ;

-- Create index for better performance when querying this field
CREATE INDEX IF NOT EXISTS idx_profiles_recruiter_last_viewed_applicants 
ON profiles(recruiter_last_viewed_applicants) 
WHERE user_type = 'recruiter';

-- Add comment to document the column
COMMENT ON COLUMN profiles.recruiter_last_viewed_applicants IS 'Timestamp when recruiter last viewed their applicants page - used to show new applicant banners'; 