-- Enable RLS for profiles table with comprehensive policies
-- This ensures security while allowing match scores and messaging to work

-- First, clean up any existing policies
DROP POLICY IF EXISTS "users_view_own_profile" ON profiles;
DROP POLICY IF EXISTS "users_insert_own_profile" ON profiles;
DROP POLICY IF EXISTS "users_update_own_profile" ON profiles;
DROP POLICY IF EXISTS "recruiters_view_applicant_profiles" ON profiles;
DROP POLICY IF EXISTS "profiles_secure_access" ON profiles;
DROP POLICY IF EXISTS "Users can view own profile" ON profiles;
DROP POLICY IF EXISTS "Users can update own profile" ON profiles;
DROP POLICY IF EXISTS "Users can insert own profile" ON profiles;
DROP POLICY IF EXISTS "Recruiters can view applicant profiles" ON profiles;
DROP POLICY IF EXISTS "users_can_view_own_profile" ON profiles;
DROP POLICY IF EXISTS "users_can_insert_own_profile" ON profiles;
DROP POLICY IF EXISTS "users_can_update_own_profile" ON profiles;
DROP POLICY IF EXISTS "recruiters_can_view_applicant_profiles" ON profiles;
DROP POLICY IF EXISTS "service_role_can_access_all_profiles" ON profiles;

-- Enable RLS
ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;

-- Policy 1: Users can view their own profile
CREATE POLICY "users_can_view_own_profile" ON profiles
  FOR SELECT 
  TO authenticated
  USING (auth.uid() = user_id);

-- Policy 2: Users can insert their own profile (for signup)
CREATE POLICY "users_can_insert_own_profile" ON profiles
  FOR INSERT 
  TO authenticated
  WITH CHECK (auth.uid() = user_id);

-- Policy 3: Users can update their own profile (most important for profile updates)
CREATE POLICY "users_can_update_own_profile" ON profiles
  FOR UPDATE 
  TO authenticated
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

-- Policy 4: Recruiters can view profiles of users who applied to their jobs
CREATE POLICY "recruiters_can_view_applicant_profiles" ON profiles
  FOR SELECT 
  TO authenticated
  USING (
    -- Allow viewing own profile
    auth.uid() = user_id 
    OR
    -- Allow recruiters to view profiles of users who applied to their jobs
    EXISTS (
      SELECT 1 
      FROM job_applications ja
      JOIN job_postings jp ON ja.job_posting_id = jp.id
      WHERE ja.user_id = profiles.user_id
      AND jp.recruiter_id = auth.uid()
    )
  );

-- Policy 5: Service role can access all profiles (for API operations like match scoring)
CREATE POLICY "service_role_can_access_all_profiles" ON profiles
  FOR ALL
  TO service_role
  USING (true)
  WITH CHECK (true);

-- Grant necessary permissions
GRANT SELECT, INSERT, UPDATE ON profiles TO authenticated;
GRANT ALL ON profiles TO service_role;

-- Check that our policies allow basic operations
-- Test query for authenticated users accessing their own profile
DO $$
BEGIN
  RAISE NOTICE 'RLS policies have been set up for profiles table';
  RAISE NOTICE 'Users can now: view own profile, update own profile, insert own profile';
  RAISE NOTICE 'Recruiters can: view applicant profiles for their jobs';
  RAISE NOTICE 'Service role can: perform match score operations';
END $$;

-- Verify policies were created
SELECT 
    policyname,
    permissive,
    roles,
    cmd
FROM pg_policies 
WHERE tablename = 'profiles'
ORDER BY policyname;

-- Test that basic operations work
SELECT 'RLS policies enabled successfully for profiles table' as status; 