-- Function to get profile version hash for cache invalidation
CREATE OR REPLACE FUNCTION get_profile_version_hash(user_profile_id UUID)
RETURNS TEXT AS $$
DECLARE
    profile_data TEXT;
    hash_value TEXT;
BEGIN
    -- Get relevant profile fields that affect match scores
    SELECT 
        COALESCE(first_name, '') || '|' ||
        COALESCE(last_name, '') || '|' ||
        COALESCE(university, '') || '|' ||
        COALESCE(degree_major, '') || '|' ||
        COALESCE(graduation_year_end::TEXT, '') || '|' ||
        COALESCE(summary_text, '') || '|' ||
        COALESCE(skills::TEXT, '') || '|' ||
        COALESCE(professional_experience::TEXT, '') || '|' ||
        COALESCE(projects::TEXT, '') || '|' ||
        COALESCE(extracurricular::TEXT, '') || '|' ||
        COALESCE(current_level::TEXT, '')
    INTO profile_data
    FROM profiles 
    WHERE user_id = user_profile_id;
    
    -- Generate hash using built-in digest function
    hash_value := encode(digest(profile_data, 'sha256'), 'hex');
    
    RETURN hash_value;
END;
$$ LANGUAGE plpgsql; 