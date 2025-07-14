-- Enable RLS on match_scores table
ALTER TABLE match_scores ENABLE ROW LEVEL SECURITY;

-- Students can view their own match scores
CREATE POLICY "Students can view their own match scores"
  ON match_scores
  FOR SELECT
  USING (user_id = auth.uid());

-- Students can insert their own match scores
CREATE POLICY "Students can insert their own match scores"
  ON match_scores
  FOR INSERT
  WITH CHECK (user_id = auth.uid());

-- Students can update their own match scores
CREATE POLICY "Students can update their own match scores"
  ON match_scores
  FOR UPDATE
  USING (user_id = auth.uid())
  WITH CHECK (user_id = auth.uid());

-- Recruiters can view match scores for jobs they posted
CREATE POLICY "Recruiters can view match scores for their jobs"
  ON match_scores
  FOR SELECT
  USING (
    EXISTS (
      SELECT 1 
      FROM job_postings jp
      WHERE jp.id = match_scores.job_posting_id 
      AND jp.recruiter_id = auth.uid()
    )
  );

-- API service role can manage all match scores (for background processing)
CREATE POLICY "Service role can manage all match scores"
  ON match_scores
  FOR ALL
  USING (auth.role() = 'service_role')
  WITH CHECK (auth.role() = 'service_role'); 