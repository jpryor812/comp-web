-- Temporarily disable RLS on profiles table to fix infinite recursion
-- This will allow login to work while we debug the policy issue

-- Drop ALL policies to be absolutely sure
DROP POLICY IF EXISTS "users_view_own_profile" ON profiles;
DROP POLICY IF EXISTS "users_insert_own_profile" ON profiles;
DROP POLICY IF EXISTS "users_update_own_profile" ON profiles;
DROP POLICY IF EXISTS "recruiters_view_applicant_profiles" ON profiles;

-- Get list of all policies on profiles table (run this to see what exists)
SELECT policyname, cmd FROM pg_policies WHERE tablename = 'profiles';

-- Completely disable RLS for now
ALTER TABLE profiles DISABLE ROW LEVEL SECURITY; 