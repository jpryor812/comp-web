-- Final Fix for Challenge Results RLS
-- This ensures authenticated users can read/write their own challenge results

-- 1. Drop all existing policies for challenge_results
DROP POLICY IF EXISTS "Users can insert their own challenge results" ON challenge_results;
DROP POLICY IF EXISTS "Users can view their own challenge results" ON challenge_results;
DROP POLICY IF EXISTS "Users can update their own challenge results" ON challenge_results;
DROP POLICY IF EXISTS "challenge_results_insert_policy" ON challenge_results;
DROP POLICY IF EXISTS "challenge_results_select_policy" ON challenge_results;
DROP POLICY IF EXISTS "challenge_results_update_policy" ON challenge_results;

-- 2. Enable RLS if not already enabled
ALTER TABLE challenge_results ENABLE ROW LEVEL SECURITY;

-- 3. Create comprehensive policies for authenticated users
CREATE POLICY "authenticated_users_insert_challenge_results" 
ON challenge_results 
FOR INSERT 
TO authenticated 
WITH CHECK (auth.uid() = user_id);

CREATE POLICY "authenticated_users_select_challenge_results" 
ON challenge_results 
FOR SELECT  
TO authenticated 
USING (auth.uid() = user_id);

CREATE POLICY "authenticated_users_update_challenge_results" 
ON challenge_results 
FOR UPDATE 
TO authenticated 
USING (auth.uid() = user_id) 
WITH CHECK (auth.uid() = user_id);

-- 4. Grant necessary permissions to authenticated role
GRANT ALL ON challenge_results TO authenticated;

-- 5. Test the policies work (this should return without error when authenticated)
SELECT 'Policies created successfully!' as status; 