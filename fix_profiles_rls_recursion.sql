-- Fix infinite recursion in profiles RLS policies
-- Drop all existing policies and recreate them cleanly

-- First, drop all existing policies on profiles table
DROP POLICY IF EXISTS "Users can view own profile" ON profiles;
DROP POLICY IF EXISTS "Users can update own profile" ON profiles;
DROP POLICY IF EXISTS "Users can insert own profile" ON profiles;
DROP POLICY IF EXISTS "Recruiters can view applicant profiles" ON profiles;
DROP POLICY IF EXISTS "Enable read access for all users" ON profiles;
DROP POLICY IF EXISTS "Enable insert for authenticated users only" ON profiles;
DROP POLICY IF EXISTS "Enable update for users based on email" ON profiles;

-- Disable RLS temporarily to avoid conflicts
ALTER TABLE profiles DISABLE ROW LEVEL SECURITY;

-- Re-enable RLS
ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;

-- Create clean, non-conflicting policies

-- 1. Users can view their own profile
CREATE POLICY "users_view_own_profile" ON profiles
  FOR SELECT 
  USING (auth.uid() = user_id);

-- 2. Users can insert their own profile
CREATE POLICY "users_insert_own_profile" ON profiles
  FOR INSERT 
  WITH CHECK (auth.uid() = user_id);

-- 3. Users can update their own profile
CREATE POLICY "users_update_own_profile" ON profiles
  FOR UPDATE 
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

-- 4. Recruiters can view profiles of applicants to their jobs
CREATE POLICY "recruiters_view_applicant_profiles" ON profiles
  FOR SELECT 
  USING (
    auth.uid() = user_id 
    OR 
    auth.uid() IN (
      SELECT jp.recruiter_id 
      FROM job_applications ja
      JOIN job_postings jp ON ja.job_posting_id = jp.id
      WHERE ja.user_id = profiles.user_id
    )
  ); 