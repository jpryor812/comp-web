-- Create storage bucket for profile images
INSERT INTO storage.buckets (id, name, public) 
VALUES ('profile-images', 'profile-images', true);

-- Set up RLS policies for profile images bucket
-- Allow authenticated users to upload their own profile images
CREATE POLICY "Users can upload their own profile images" 
ON storage.objects 
FOR INSERT 
TO authenticated 
WITH CHECK (
  bucket_id = 'profile-images' 
  AND name LIKE 'profile-pictures/%'
  AND split_part(split_part(name, '/', 2), '-', 1) = auth.uid()::text
);

-- Allow authenticated users to view all profile images
CREATE POLICY "Users can view all profile images" 
ON storage.objects 
FOR SELECT 
TO authenticated 
USING (bucket_id = 'profile-images');

-- Allow users to update their own profile images
CREATE POLICY "Users can update their own profile images" 
ON storage.objects 
FOR UPDATE 
TO authenticated 
USING (
  bucket_id = 'profile-images' 
  AND name LIKE 'profile-pictures/%'
  AND split_part(split_part(name, '/', 2), '-', 1) = auth.uid()::text
);

-- Allow users to delete their own profile images
CREATE POLICY "Users can delete their own profile images" 
ON storage.objects 
FOR DELETE 
TO authenticated 
USING (
  bucket_id = 'profile-images' 
  AND name LIKE 'profile-pictures/%'
  AND split_part(split_part(name, '/', 2), '-', 1) = auth.uid()::text
);

-- Enable RLS on the storage.objects table
ALTER TABLE storage.objects ENABLE ROW LEVEL SECURITY; 