-- Simple RLS Setup for education_user_progress table
-- Run this in your Supabase SQL Editor

-- Enable RLS on the table (if not already enabled)
ALTER TABLE education_user_progress ENABLE ROW LEVEL SECURITY;

-- Create basic RLS policies for authenticated users
-- Policy for users to view their own progress
CREATE POLICY "Users can view their own progress" 
ON education_user_progress 
FOR SELECT 
TO authenticated 
USING (auth.uid() = user_id);

-- Policy for users to insert their own progress
CREATE POLICY "Users can insert their own progress" 
ON education_user_progress 
FOR INSERT 
TO authenticated 
WITH CHECK (auth.uid() = user_id);

-- Policy for users to update their own progress
CREATE POLICY "Users can update their own progress" 
ON education_user_progress 
FOR UPDATE 
TO authenticated 
USING (auth.uid() = user_id)
WITH CHECK (auth.uid() = user_id);

-- Verify the policies were created
SELECT 
    policyname,
    cmd,
    permissive,
    roles,
    qual,
    with_check
FROM pg_policies 
WHERE tablename = 'education_user_progress';

-- Test query to make sure you can see the table structure
SELECT column_name, data_type, is_nullable
FROM information_schema.columns
WHERE table_name = 'education_user_progress'
ORDER BY ordinal_position; 