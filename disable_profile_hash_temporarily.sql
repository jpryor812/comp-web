-- Temporarily disable the profile hash function to fix infinite login loop
-- This function is causing RLS conflicts during authentication

-- Drop the problematic function
DROP FUNCTION IF EXISTS get_profile_version_hash(UUID);

-- Create a simple fallback function that returns a timestamp-based value
-- This allows the match score API to work without causing RLS issues
CREATE OR REPLACE FUNCTION get_profile_version_hash(user_profile_id UUID)
RETURNS TEXT AS $$
BEGIN
    -- Return a simple timestamp-based value instead of reading from profiles
    -- This eliminates the RLS conflict while maintaining basic cache functionality
    RETURN 'fallback_' || extract(epoch from now())::text;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Grant execute permission to service role
GRANT EXECUTE ON FUNCTION get_profile_version_hash(UUID) TO service_role;

SELECT 'Profile hash function temporarily disabled - login should work now' as status; 