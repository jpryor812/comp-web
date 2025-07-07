-- Fix Challenge Results Table Structure
-- This adds the missing unique constraint and ensures proper data integrity

-- 1. First, let's see what constraints currently exist
SELECT 
  conname as constraint_name,
  contype as constraint_type,
  pg_get_constraintdef(oid) as constraint_definition
FROM pg_constraint 
WHERE conrelid = 'challenge_results'::regclass;

-- 2. Add unique constraint to prevent duplicate challenge completions
-- This allows ON CONFLICT to work properly
ALTER TABLE challenge_results 
ADD CONSTRAINT challenge_results_user_challenge_unique 
UNIQUE (user_id, challenge_id);

-- 3. Optionally, if you want to clean up any existing duplicates first, run this:
-- (Uncomment if needed - this keeps only the highest scoring attempt per user/challenge)
/*
DELETE FROM challenge_results 
WHERE id NOT IN (
  SELECT DISTINCT ON (user_id, challenge_id) id
  FROM challenge_results 
  ORDER BY user_id, challenge_id, score_percentage DESC, completed_at DESC
);
*/

-- 4. Verify the constraint was added
SELECT 
  conname as constraint_name,
  contype as constraint_type,
  pg_get_constraintdef(oid) as constraint_definition
FROM pg_constraint 
WHERE conrelid = 'challenge_results'::regclass
  AND contype = 'u'; -- unique constraints only 