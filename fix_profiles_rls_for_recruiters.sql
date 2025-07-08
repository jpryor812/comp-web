-- Fix Row Level Security policies for profiles table
-- Allow recruiters to view profiles of students who applied to their job postings

-- First, check if there are any existing policies that might be blocking access
-- DROP POLICY IF EXISTS "Recruiters can view applicant profiles" ON profiles;

-- Create policy to allow recruiters to view profiles of students who applied to their jobs
CREATE POLICY "Recruiters can view applicant profiles" ON profiles
  FOR SELECT USING (
    -- Allow users to see their own profile
    auth.uid() = user_id 
    OR
    -- Allow recruiters to see profiles of students who applied to their jobs
    EXISTS (
      SELECT 1 FROM job_applications ja
      JOIN job_postings jp ON ja.job_posting_id = jp.id
      WHERE ja.user_id = profiles.user_id
      AND jp.recruiter_id = auth.uid()
    )
  );

-- Also ensure the basic policies exist
-- Policy for users to see their own profiles
CREATE POLICY IF NOT EXISTS "Users can view own profile" ON profiles
  FOR SELECT USING (auth.uid() = user_id);

-- Policy for users to update their own profiles  
CREATE POLICY IF NOT EXISTS "Users can update own profile" ON profiles
  FOR UPDATE USING (auth.uid() = user_id);

-- Policy for users to insert their own profiles
CREATE POLICY IF NOT EXISTS "Users can insert own profile" ON profiles
  FOR INSERT WITH CHECK (auth.uid() = user_id); 