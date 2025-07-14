-- MINIMAL WORKING RLS FOR PROFILES
-- Only the essential policies to make profile editing and match scoring work

-- First, clean up ALL existing policies
DROP POLICY IF EXISTS "own_profile_full_access" ON profiles;
DROP POLICY IF EXISTS "recruiter_view_applicants" ON profiles;
DROP POLICY IF EXISTS "service_full_access" ON profiles;
DROP POLICY IF EXISTS "service_role_all_access" ON profiles;
DROP POLICY IF EXISTS "users_own_profile" ON profiles;

-- Enable RLS on profiles table
ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;

-- Policy 1: Users can view and edit their own profiles
CREATE POLICY "users_manage_own_profile" ON profiles
  FOR ALL
  TO authenticated
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

-- Policy 2: Service role can read all profiles (for match scoring API)
CREATE POLICY "api_read_all_profiles" ON profiles
  FOR SELECT
  TO service_role
  USING (true);

-- That's it! Just 2 simple, non-conflicting policies.

-- Verify the policies
SELECT policyname, roles, cmd, qual 
FROM pg_policies 
WHERE tablename = 'profiles'; 