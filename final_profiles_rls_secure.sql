-- Final secure RLS setup for profiles table
-- Simple policy that avoids recursion but maintains security

-- Re-enable RLS
ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;

-- Create ONE comprehensive policy to avoid conflicts
CREATE POLICY "profiles_secure_access" ON profiles
  FOR ALL 
  TO authenticated
  USING (
    -- Case 1: Users accessing their own profile
    auth.uid() = user_id 
    OR 
    -- Case 2: Recruiters accessing applicant profiles
    -- Check if current user is a recruiter who posted a job that this profile's user applied to
    auth.uid() IN (
      SELECT DISTINCT jp.recruiter_id 
      FROM job_postings jp
      JOIN job_applications ja ON jp.id = ja.job_posting_id
      WHERE ja.user_id = profiles.user_id
    )
  )
  WITH CHECK (
    -- Only allow users to create/update their own profile
    auth.uid() = user_id
  ); 