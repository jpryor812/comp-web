-- Rebuild Challenges Tables - Clean Structure
-- This creates a simple, clean structure that matches your 6 local challenges

-- 1. Drop existing tables (in correct order due to foreign keys)
DROP TABLE IF EXISTS challenge_results CASCADE;
DROP TABLE IF EXISTS challenge_levels CASCADE;
DROP TABLE IF EXISTS challenges CASCADE;

-- 2. Create a simple challenges table with built-in difficulty levels
CREATE TABLE challenges (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  slug VARCHAR(50) NOT NULL UNIQUE, -- URL-friendly identifier
  title VARCHAR(100) NOT NULL,
  description TEXT,
  category VARCHAR(50) NOT NULL,
  difficulty VARCHAR(20) NOT NULL,
  points INTEGER DEFAULT 100,
  time_estimate_minutes INTEGER DEFAULT 20,
  total_questions INTEGER DEFAULT 20,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW(),
  
  -- Ensure unique combinations
  UNIQUE(category, difficulty)
);

-- 3. Create challenge_results table (simplified)
CREATE TABLE challenge_results (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  challenge_id UUID NOT NULL REFERENCES challenges(id) ON DELETE CASCADE,
  
  -- Completion data
  completed BOOLEAN DEFAULT FALSE,
  score_percentage INTEGER,
  correct_answers INTEGER,
  total_questions INTEGER,
  completion_time_minutes INTEGER,
  completion_time_seconds INTEGER,
  
  -- Timestamps
  started_at TIMESTAMPTZ DEFAULT NOW(),
  completed_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW(),
  
  -- Prevent duplicate completions
  UNIQUE(user_id, challenge_id)
);

-- 4. Insert your 6 challenges with all difficulty levels
INSERT INTO challenges (slug, title, description, category, difficulty, points, time_estimate_minutes, total_questions) VALUES
-- Financial Ratios
('financial-ratios-easy', 'Financial Ratios - Easy', 'Master key financial ratios and their interpretations', 'financial-ratios', 'easy', 200, 20, 20),
('financial-ratios-medium', 'Financial Ratios - Medium', 'Advanced financial ratio analysis', 'financial-ratios', 'medium', 300, 25, 20),
('financial-ratios-hard', 'Financial Ratios - Hard', 'Expert-level financial ratio mastery', 'financial-ratios', 'hard', 400, 30, 20),

-- Mental Math
('mental-math-easy', 'Mental Math - Easy', 'Quick calculations and number crunching under pressure', 'mental-math', 'easy', 150, 10, 20),
('mental-math-medium', 'Mental Math - Medium', 'Intermediate mental math challenges', 'mental-math', 'medium', 250, 15, 20),
('mental-math-hard', 'Mental Math - Hard', 'Advanced mental math under time pressure', 'mental-math', 'hard', 350, 20, 20),

-- Excel Formulas
('excel-formulas-easy', 'Excel Formulas - Easy', 'Test your Excel skills with basic formulas and functions', 'excel-formulas', 'easy', 250, 15, 20),
('excel-formulas-medium', 'Excel Formulas - Medium', 'Intermediate Excel formula challenges', 'excel-formulas', 'medium', 350, 20, 20),
('excel-formulas-hard', 'Excel Formulas - Hard', 'Advanced Excel formulas and functions', 'excel-formulas', 'hard', 450, 25, 20),

-- DCF Model  
('dcf-model-easy', 'DCF Model - Easy', 'Introduction to discounted cash flow modeling', 'dcf-model', 'easy', 300, 30, 15),
('dcf-model-medium', 'DCF Model - Medium', 'Intermediate DCF modeling techniques', 'dcf-model', 'medium', 500, 45, 15),
('dcf-model-hard', 'DCF Model - Hard', 'Create complex DCF models from scratch', 'dcf-model', 'hard', 700, 60, 15),

-- Market Analysis
('market-analysis-easy', 'Market Analysis - Easy', 'Basic market trend analysis and predictions', 'market-analysis', 'easy', 300, 25, 18),
('market-analysis-medium', 'Market Analysis - Medium', 'Intermediate market analysis techniques', 'market-analysis', 'medium', 400, 35, 18),
('market-analysis-hard', 'Market Analysis - Hard', 'Advanced market analysis and forecasting', 'market-analysis', 'hard', 500, 45, 18),

-- Three Statement Analysis
('three-statement-easy', 'Three-Statement Analysis - Easy', 'Basic financial statement analysis', 'three-statement', 'easy', 400, 35, 15),
('three-statement-medium', 'Three-Statement Analysis - Medium', 'Intermediate three-statement modeling', 'three-statement', 'medium', 600, 50, 15),
('three-statement-hard', 'Three-Statement Analysis - Hard', 'Advanced three-statement analysis and modeling', 'three-statement', 'hard', 750, 60, 15);

-- 5. Enable RLS
ALTER TABLE challenges ENABLE ROW LEVEL SECURITY;
ALTER TABLE challenge_results ENABLE ROW LEVEL SECURITY;

-- 6. Create RLS policies

-- Challenges are readable by everyone (public)
CREATE POLICY "challenges_select_all" ON challenges FOR SELECT USING (true);

-- Challenge results policies for authenticated users
CREATE POLICY "challenge_results_insert_own" ON challenge_results 
FOR INSERT TO authenticated WITH CHECK (auth.uid() = user_id);

CREATE POLICY "challenge_results_select_own" ON challenge_results 
FOR SELECT TO authenticated USING (auth.uid() = user_id);

CREATE POLICY "challenge_results_update_own" ON challenge_results 
FOR UPDATE TO authenticated USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);

-- 7. Grant permissions
GRANT SELECT ON challenges TO anon, authenticated;
GRANT ALL ON challenge_results TO authenticated;

-- 8. Verify the setup
SELECT 
  category,
  difficulty,
  title,
  slug,
  points
FROM challenges 
ORDER BY category, difficulty;

SELECT 'Challenges tables rebuilt successfully!' as status; 