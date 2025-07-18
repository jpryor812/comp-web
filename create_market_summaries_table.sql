-- Create market_summaries table for storing daily market news
CREATE TABLE market_summaries (
  id SERIAL PRIMARY KEY,
  date DATE NOT NULL,
  summary_type VARCHAR(20) NOT NULL CHECK (summary_type IN ('morning', 'evening')),
  content TEXT NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  UNIQUE(date, summary_type)
);

-- Add RLS (Row Level Security) if needed
ALTER TABLE market_summaries ENABLE ROW LEVEL SECURITY;

-- Allow all authenticated users to read market summaries
CREATE POLICY "Allow authenticated users to read market summaries" ON market_summaries
  FOR SELECT TO authenticated USING (true);

-- Only allow service role to insert/update market summaries
CREATE POLICY "Allow service role to manage market summaries" ON market_summaries
  FOR ALL TO service_role USING (true);

-- Create index for faster queries
CREATE INDEX idx_market_summaries_date_type ON market_summaries(date, summary_type); 