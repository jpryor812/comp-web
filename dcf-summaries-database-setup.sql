-- DCF Summaries Database Setup
-- Run this in your Supabase SQL editor

-- 1. Create the dcf_summaries table
CREATE TABLE IF NOT EXISTS dcf_summaries (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
    submission_id TEXT, -- Optional reference to original Excel upload
    company_name TEXT NOT NULL,
    
    -- Text assumptions and explanations
    revenue_assumptions TEXT DEFAULT '',
    margin_assumptions TEXT DEFAULT '',
    growth_assumptions TEXT DEFAULT '',
    valuation_assumptions TEXT DEFAULT '',
    
    -- Main DCF table arrays (12 columns: base + 10 years + terminal)
    revenue_growth_rate JSONB DEFAULT '[]', -- Array of 12 numbers
    revenues JSONB DEFAULT '[]',
    ebit_operating_margin JSONB DEFAULT '[]',
    ebit_operating_income JSONB DEFAULT '[]',
    tax_rate JSONB DEFAULT '[]',
    ebit_after_tax JSONB DEFAULT '[]',
    reinvestment JSONB DEFAULT '[]',
    fcff JSONB DEFAULT '[]',
    nol JSONB DEFAULT '[]',
    cost_of_capital JSONB DEFAULT '[]',
    cumulated_discount_factor JSONB DEFAULT '[]',
    pv_fcff JSONB DEFAULT '[]',
    
    -- Valuation metrics (single values)
    discount_rate DECIMAL(5,4) DEFAULT 0.10,
    terminal_growth_rate DECIMAL(5,4) DEFAULT 0.025,
    terminal_value DECIMAL(15,2) DEFAULT 0,
    enterprise_value DECIMAL(15,2) DEFAULT 0,
    net_debt DECIMAL(15,2) DEFAULT 0,
    equity_value DECIMAL(15,2) DEFAULT 0,
    shares_outstanding DECIMAL(15,2) DEFAULT 0,
    price_per_share DECIMAL(10,2) DEFAULT 0,
    
    -- Valuation breakdown metrics (single values)
    terminal_cash_flow DECIMAL(15,2) DEFAULT 0,
    terminal_cost_of_capital DECIMAL(5,4) DEFAULT 0,
    pv_terminal_value DECIMAL(15,2) DEFAULT 0,
    pv_cf_next_10_years DECIMAL(15,2) DEFAULT 0,
    sum_of_pv DECIMAL(15,2) DEFAULT 0,
    probability_of_failure DECIMAL(5,4) DEFAULT 0,
    proceeds_if_firm_fails DECIMAL(15,2) DEFAULT 0,
    value_of_operating_assets DECIMAL(15,2) DEFAULT 0,
    debt DECIMAL(15,2) DEFAULT 0,
    minority_interests DECIMAL(15,2) DEFAULT 0,
    cash DECIMAL(15,2) DEFAULT 0,
    non_operating_assets DECIMAL(15,2) DEFAULT 0,
    value_of_options DECIMAL(15,2) DEFAULT 0,
    value_of_equity_in_common_stock DECIMAL(15,2) DEFAULT 0,
    number_of_shares DECIMAL(15,2) DEFAULT 0,
    estimated_value_per_share DECIMAL(10,2) DEFAULT 0,
    current_price DECIMAL(10,2) DEFAULT 0,
    price_as_percent_of_value DECIMAL(5,4) DEFAULT 0,
    
    -- Implied variables table arrays (12 columns: base + 10 years + terminal)
    sales_to_capital_ratio JSONB DEFAULT '[]',
    invested_capital JSONB DEFAULT '[]',
    roic JSONB DEFAULT '[]',
    
    -- Metadata
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- 2. Create indexes for better performance
CREATE INDEX IF NOT EXISTS idx_dcf_summaries_user_id ON dcf_summaries(user_id);
CREATE INDEX IF NOT EXISTS idx_dcf_summaries_submission_id ON dcf_summaries(submission_id);
CREATE INDEX IF NOT EXISTS idx_dcf_summaries_created_at ON dcf_summaries(created_at DESC);
CREATE INDEX IF NOT EXISTS idx_dcf_summaries_company_name ON dcf_summaries(company_name);

-- 3. Set up Row Level Security (RLS)
ALTER TABLE dcf_summaries ENABLE ROW LEVEL SECURITY;

-- 4. Create RLS policies
-- Users can only see their own summaries
CREATE POLICY "Users can view their own DCF summaries" ON dcf_summaries
    FOR SELECT USING (auth.uid() = user_id);

-- Users can only insert their own summaries
CREATE POLICY "Users can insert their own DCF summaries" ON dcf_summaries
    FOR INSERT WITH CHECK (auth.uid() = user_id);

-- Users can only update their own summaries
CREATE POLICY "Users can update their own DCF summaries" ON dcf_summaries
    FOR UPDATE USING (auth.uid() = user_id);

-- Users can only delete their own summaries
CREATE POLICY "Users can delete their own DCF summaries" ON dcf_summaries
    FOR DELETE USING (auth.uid() = user_id);

-- 5. Create a function to automatically update the updated_at timestamp
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = now();
    RETURN NEW;
END;
$$ language 'plpgsql';

-- 6. Create trigger for updated_at
CREATE TRIGGER update_dcf_summaries_updated_at 
    BEFORE UPDATE ON dcf_summaries 
    FOR EACH ROW 
    EXECUTE FUNCTION update_updated_at_column();

-- 7. Create a view for easier querying with submission info
CREATE OR REPLACE VIEW dcf_summaries_with_submission AS
SELECT 
    ds.*,
    sub.original_filename,
    sub.storage_path,
    p.username,
    p.first_name,
    p.last_name,
    p.email
FROM dcf_summaries ds
LEFT JOIN dcf_submissions sub ON ds.submission_id = sub.id
LEFT JOIN profiles p ON ds.user_id = p.user_id;

-- 8. Optional: Add some helper functions for common queries

-- Function to get summary statistics for a user
CREATE OR REPLACE FUNCTION get_user_dcf_stats(target_user_id UUID)
RETURNS TABLE (
    total_summaries BIGINT,
    avg_enterprise_value DECIMAL,
    avg_price_per_share DECIMAL,
    companies_analyzed TEXT[]
) AS $$
BEGIN
    RETURN QUERY
    SELECT 
        COUNT(*) as total_summaries,
        AVG(ds.enterprise_value) as avg_enterprise_value,
        AVG(ds.price_per_share) as avg_price_per_share,
        ARRAY_AGG(DISTINCT ds.company_name) as companies_analyzed
    FROM dcf_summaries ds
    WHERE ds.user_id = target_user_id;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Function to get revenue growth trends (updated for new schema)
CREATE OR REPLACE FUNCTION get_revenue_growth_trend(summary_id UUID)
RETURNS TABLE (
    year_index INTEGER,
    revenue_value DECIMAL,
    growth_rate DECIMAL
) AS $$
BEGIN
    RETURN QUERY
    WITH revenue_data AS (
        SELECT 
            jsonb_array_elements_text(revenues)::decimal as rev_val,
            generate_series(0, jsonb_array_length(revenues) - 1) as idx
        FROM dcf_summaries 
        WHERE id = summary_id
    ),
    growth_data AS (
        SELECT 
            jsonb_array_elements_text(revenue_growth_rate)::decimal as growth_val,
            generate_series(0, jsonb_array_length(revenue_growth_rate) - 1) as idx
        FROM dcf_summaries 
        WHERE id = summary_id
    )
    SELECT 
        r.idx::integer as year_index,
        r.rev_val as revenue_value,
        COALESCE(g.growth_val, 0) as growth_rate
    FROM revenue_data r
    LEFT JOIN growth_data g ON r.idx = g.idx
    ORDER BY r.idx;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Optional: Investment thesis integration table
-- This links DCF summaries to investment theses
CREATE TABLE IF NOT EXISTS investment_thesis_dcf_links (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    investment_thesis_id UUID NOT NULL, -- Reference to your investment thesis table
    dcf_summary_id UUID NOT NULL REFERENCES dcf_summaries(id) ON DELETE CASCADE,
    user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL,
    
    UNIQUE(investment_thesis_id, dcf_summary_id)
);

-- Index for the link table
CREATE INDEX IF NOT EXISTS investment_thesis_dcf_links_thesis_id_idx ON investment_thesis_dcf_links(investment_thesis_id);
CREATE INDEX IF NOT EXISTS investment_thesis_dcf_links_dcf_id_idx ON investment_thesis_dcf_links(dcf_summary_id);

-- RLS for link table
ALTER TABLE investment_thesis_dcf_links ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can manage their own thesis-DCF links" ON investment_thesis_dcf_links
    FOR ALL USING (auth.uid() = user_id); 