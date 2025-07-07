-- Test New Challenges Structure
-- Run this after rebuilding the tables to verify everything works

-- 1. Verify challenges were created correctly
SELECT 
  category,
  difficulty,
  title,
  slug,
  points,
  total_questions
FROM challenges 
ORDER BY category, 
  CASE difficulty 
    WHEN 'easy' THEN 1 
    WHEN 'medium' THEN 2 
    WHEN 'hard' THEN 3 
  END;

-- 2. Test the lookup that our code will use
SELECT 
  id,
  title,
  slug
FROM challenges 
WHERE category = 'financial-ratios' 
  AND difficulty = 'easy';

-- 3. Check current user (make sure you're logged in)
SELECT 
  auth.uid() as current_user_id,
  auth.jwt() ->> 'email' as user_email;

-- 4. Test challenge_results table structure
SELECT column_name, data_type, is_nullable 
FROM information_schema.columns 
WHERE table_name = 'challenge_results' 
ORDER BY ordinal_position;

-- 5. Test RLS policies work
SELECT 'Testing challenge_results policies...' as test_status;

-- This should work (selecting your own records)
SELECT COUNT(*) as my_challenge_results 
FROM challenge_results 
WHERE user_id = auth.uid();

-- 6. Verify foreign key relationships
SELECT 
  tc.constraint_name, 
  tc.table_name, 
  kcu.column_name, 
  ccu.table_name AS foreign_table_name,
  ccu.column_name AS foreign_column_name 
FROM information_schema.table_constraints AS tc 
JOIN information_schema.key_column_usage AS kcu
  ON tc.constraint_name = kcu.constraint_name
  AND tc.table_schema = kcu.table_schema
JOIN information_schema.constraint_column_usage AS ccu
  ON ccu.constraint_name = tc.constraint_name
  AND ccu.table_schema = tc.table_schema
WHERE tc.constraint_type = 'FOREIGN KEY' 
  AND tc.table_name = 'challenge_results';

SELECT 'New challenges structure test complete!' as final_status; 