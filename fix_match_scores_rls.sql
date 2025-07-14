-- FIX MATCH SCORES RLS POLICIES
-- Remove all existing policies and create only the essential ones with correct roles

-- First, clean up ALL existing policies on match_scores table
DROP POLICY IF EXISTS "Recruiters can view match scores for their jobs" ON match_scores;
DROP POLICY IF EXISTS "Service role can manage all match scores" ON match_scores;
DROP POLICY IF EXISTS "Students can insert their own match scores" ON match_scores;
DROP POLICY IF EXISTS "Students can update their own match scores" ON match_scores;
DROP POLICY IF EXISTS "Students can view their own match scores" ON match_scores;

-- Enable RLS on match_scores table
ALTER TABLE match_scores ENABLE ROW LEVEL SECURITY;

-- Policy 1: Service role can manage all match scores (for APIs)
CREATE POLICY "api_manage_all_match_scores" ON match_scores
  FOR ALL
  TO service_role
  USING (true)
  WITH CHECK (true);

-- Policy 2: Students can view their own match scores
CREATE POLICY "students_view_own_scores" ON match_scores
  FOR SELECT
  TO authenticated
  USING (user_id = auth.uid());

-- That's it! Just 2 simple policies:
-- 1. APIs can manage all match scores (for generation and storage)
-- 2. Students can view their own scores (for the UI)

-- Verify the policies
SELECT policyname, roles, cmd, qual 
FROM pg_policies 
WHERE tablename = 'match_scores'; 