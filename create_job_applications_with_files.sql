-- Drop existing job_applications table if it exists (to ensure clean slate)
DROP TABLE IF EXISTS job_applications CASCADE;

-- Create job_applications table with file storage support
CREATE TABLE job_applications (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
  job_posting_id UUID REFERENCES job_postings(id) ON DELETE CASCADE,
  status TEXT DEFAULT 'submitted' CHECK (status IN ('submitted', 'reviewed', 'interviewing', 'offered', 'hired', 'rejected', 'withdrawn')),
  
  -- Application data fields
  application_data JSONB DEFAULT '{}'::jsonb,
  
  -- File storage URLs
  resume_url TEXT,
  cover_letter_url TEXT,
  portfolio_website TEXT,
  investment_thesis_url TEXT,
  other_document_url TEXT,
  video_url TEXT,
  
  -- Metadata
  applied_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW(),
  
  -- Ensure user can only apply once per job
  UNIQUE(user_id, job_posting_id)
);

-- Create indexes for better performance
CREATE INDEX idx_job_applications_user_id ON job_applications(user_id);
CREATE INDEX idx_job_applications_job_posting_id ON job_applications(job_posting_id);
CREATE INDEX idx_job_applications_status ON job_applications(status);
CREATE INDEX idx_job_applications_applied_at ON job_applications(applied_at);

-- Set up Row Level Security (RLS)
ALTER TABLE job_applications ENABLE ROW LEVEL SECURITY;

-- Policy: Users can only see their own applications
CREATE POLICY "Users can view own applications" ON job_applications
  FOR SELECT USING (auth.uid() = user_id);

-- Policy: Users can insert their own applications
CREATE POLICY "Users can create own applications" ON job_applications
  FOR INSERT WITH CHECK (auth.uid() = user_id);

-- Policy: Users can update their own applications
CREATE POLICY "Users can update own applications" ON job_applications
  FOR UPDATE USING (auth.uid() = user_id);

-- Policy: Recruiters can view applications for their jobs
CREATE POLICY "Recruiters can view applications for their jobs" ON job_applications
  FOR SELECT USING (
    EXISTS (
      SELECT 1 FROM job_postings 
      WHERE job_postings.id = job_applications.job_posting_id 
      AND job_postings.recruiter_id = auth.uid()
    )
  );

-- Policy: Recruiters can update applications for their jobs (status changes)
CREATE POLICY "Recruiters can update applications for their jobs" ON job_applications
  FOR UPDATE USING (
    EXISTS (
      SELECT 1 FROM job_postings 
      WHERE job_postings.id = job_applications.job_posting_id 
      AND job_postings.recruiter_id = auth.uid()
    )
  );

-- Function to update updated_at timestamp
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ language 'plpgsql';

-- Trigger to automatically update updated_at
CREATE TRIGGER update_job_applications_updated_at
  BEFORE UPDATE ON job_applications
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();

-- Create storage buckets for file uploads
INSERT INTO storage.buckets (id, name, public) 
VALUES 
  ('job-applications', 'job-applications', false),
  ('user-videos', 'user-videos', false)
ON CONFLICT (id) DO NOTHING;

-- Set up storage policies for job-applications bucket
CREATE POLICY "Users can upload their own files" ON storage.objects
  FOR INSERT WITH CHECK (
    bucket_id = 'job-applications' 
    AND auth.uid()::text = (storage.foldername(name))[1]
  );

CREATE POLICY "Users can view their own files" ON storage.objects
  FOR SELECT USING (
    bucket_id = 'job-applications' 
    AND auth.uid()::text = (storage.foldername(name))[1]
  );

-- Set up storage policies for user-videos bucket
CREATE POLICY "Users can upload their own videos" ON storage.objects
  FOR INSERT WITH CHECK (
    bucket_id = 'user-videos' 
    AND auth.uid()::text = (storage.foldername(name))[1]
  );

CREATE POLICY "Users can view their own videos" ON storage.objects
  FOR SELECT USING (
    bucket_id = 'user-videos' 
    AND auth.uid()::text = (storage.foldername(name))[1]
  );

-- Note: Recruiter file access policies will be added after table is confirmed to exist
-- Run this separately after the above completes successfully:
/*
CREATE POLICY "Recruiters can view application files" ON storage.objects
  FOR SELECT USING (
    bucket_id = 'job-applications'
    AND EXISTS (
      SELECT 1 FROM job_applications ja
      JOIN job_postings jp ON ja.job_posting_id = jp.id
      WHERE jp.recruiter_id = auth.uid()
      AND (
        ja.resume_url LIKE '%' || name || '%' OR
        ja.cover_letter_url LIKE '%' || name || '%' OR
        ja.investment_thesis_url LIKE '%' || name || '%' OR
        ja.other_document_url LIKE '%' || name || '%'
      )
    )
  );

CREATE POLICY "Recruiters can view application videos" ON storage.objects
  FOR SELECT USING (
    bucket_id = 'user-videos'
    AND EXISTS (
      SELECT 1 FROM job_applications ja
      JOIN job_postings jp ON ja.job_posting_id = jp.id
      WHERE jp.recruiter_id = auth.uid()
      AND ja.video_url LIKE '%' || name || '%'
    )
  );
*/ 