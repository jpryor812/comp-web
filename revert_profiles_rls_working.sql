-- COMPLETELY REMOVE HASH FUNCTION AND REVERT TO SIMPLE WORKING RLS
-- This will fix the infinite loop by removing all the problematic hash logic

-- Step 1: Remove the problematic hash function completely
DROP FUNCTION IF EXISTS get_profile_version_hash(UUID);

-- Step 2: Disable RLS temporarily to clean up
ALTER TABLE profiles DISABLE ROW LEVEL SECURITY;

-- Step 3: Drop ALL existing policies completely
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

-- Step 4: Re-enable RLS
ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;

-- Step 5: Create ONLY the essential policies that work
-- Policy 1: Users can manage their own profile
CREATE POLICY "users_own_profile" ON profiles
  FOR ALL
  TO authenticated
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

-- Policy 2: Service role can access all profiles (for APIs)
CREATE POLICY "service_role_all_access" ON profiles
  FOR ALL
  TO service_role
  USING (true)
  WITH CHECK (true);

-- That's it! Just 2 simple policies that actually work.
-- No complex joins, no hash functions, no recruiter-specific logic.

-- Verify the setup
SELECT schemaname, tablename, policyname, roles, cmd, qual 
FROM pg_policies 
WHERE tablename = 'profiles'; 