-- Comprehensive Debug Script for Challenge Results Table
-- Run this in your Supabase SQL editor to diagnose the issue

-- 1. Check if the table exists and its structure
SELECT 
  column_name, 
  data_type, 
  is_nullable, 
  column_default
FROM information_schema.columns 
WHERE table_name = 'challenge_results' 
  AND table_schema = 'public'
ORDER BY ordinal_position;

-- 2. Check current RLS policies
SELECT 
  schemaname,
  tablename,
  policyname,
  permissive,
  roles,
  cmd,
  qual,
  with_check
FROM pg_policies 
WHERE tablename = 'challenge_results';

-- 3. Check table permissions
SELECT 
  grantee, 
  privilege_type, 
  is_grantable
FROM information_schema.table_privileges 
WHERE table_name = 'challenge_results' 
  AND table_schema = 'public';

-- 4. Check if RLS is enabled
SELECT 
  schemaname, 
  tablename, 
  rowsecurity
FROM pg_tables 
WHERE tablename = 'challenge_results';

-- 5. Get current authenticated user info (run this when logged in)
SELECT 
  auth.uid() as current_user_id,
  auth.jwt() ->> 'sub' as jwt_subject,
  auth.jwt() ->> 'email' as user_email;

-- 6. Check if any challenge_results exist and their data types
SELECT 
  user_id,
  pg_typeof(user_id) as user_id_type,
  challenge_id,
  completed,
  completed_at
FROM challenge_results 
LIMIT 5;

-- 7. Try a simple authenticated select to see if basic access works
SELECT id, score_percentage, challenge_id
FROM challenge_results
WHERE user_id = auth.uid()
  AND completed = true;

-- 8. Check if profiles table has matching user_id format
SELECT 
  user_id,
  pg_typeof(user_id) as user_id_type,
  first_name,
  last_name,
  email
FROM profiles 
WHERE user_id = auth.uid()
LIMIT 1;

-- 9. Skip insert test for now (table needs unique constraint first)
-- We'll test this after fixing the table structure
SELECT 'Insert test skipped - will work after adding unique constraint' as insert_test_status;

-- 10. Check what categories exist in challenges table
SELECT DISTINCT category, name FROM challenges ORDER BY category;

-- 11. Check challenge_levels with their related challenge info
SELECT 
  cl.id,
  cl.difficulty,
  c.category,
  c.name as challenge_name
FROM challenge_levels cl
JOIN challenges c ON cl.challenge_id = c.id
ORDER BY c.category, cl.difficulty;

-- 12. No cleanup needed since we skipped the insert test
SELECT 'Debug script completed!' as final_status; 