-- COMPLETE FIX for profiles RLS - Remove ALL policies and create only 3 clean ones
-- This will resolve the infinite login loop

-- Step 1: Disable RLS temporarily to avoid conflicts
ALTER TABLE profiles DISABLE ROW LEVEL SECURITY;

-- Step 2: Drop ALL existing policies (comprehensive cleanup)
DROP POLICY IF EXISTS "own_profile_access" ON profiles;
DROP POLICY IF EXISTS "service_role_access" ON profiles;
DROP POLICY IF EXISTS "recruiter_applicant_view" ON profiles;
DROP POLICY IF EXISTS "Users can insert their own profile" ON profiles;
DROP POLICY IF EXISTS "Users can update their own profile" ON profiles;
DROP POLICY IF EXISTS "Users can view their own profile" ON profiles;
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

-- Step 3: Verify all policies are gone
SELECT 'Checking remaining policies...' as status;
SELECT policyname FROM pg_policies WHERE tablename = 'profiles';

-- Step 4: Re-enable RLS
ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;

-- Step 5: Create ONLY 3 essential policies with correct role assignments

-- Policy 1: Own profile access for authenticated users
CREATE POLICY "own_profile_full_access" ON profiles
  FOR ALL 
  TO authenticated
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

-- Policy 2: Service role full access (for APIs)
CREATE POLICY "service_full_access" ON profiles
  FOR ALL
  TO service_role
  USING (true)
  WITH CHECK (true);

-- Policy 3: Recruiter viewing applicant profiles
CREATE POLICY "recruiter_view_applicants" ON profiles
  FOR SELECT
  TO authenticated
  USING (
    auth.uid() = user_id 
    OR 
    EXISTS (
      SELECT 1 
      FROM job_applications ja
      JOIN job_postings jp ON ja.job_posting_id = jp.id
      WHERE ja.user_id = profiles.user_id
      AND jp.recruiter_id = auth.uid()
    )
  );

-- Step 6: Grant proper permissions
GRANT SELECT, INSERT, UPDATE ON profiles TO authenticated;
GRANT ALL ON profiles TO service_role;

-- Step 7: Verify final setup
SELECT 'Final policy check:' as status;
SELECT 
    policyname,
    permissive,
    roles,
    cmd
FROM pg_policies 
WHERE tablename = 'profiles'
ORDER BY policyname;

SELECT 'RLS setup complete - should have exactly 3 policies' as final_status; 