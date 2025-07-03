-- DCF Summaries Migration Script
-- Run this in your Supabase SQL editor to update existing table structure

-- 1. Add new columns with updated names
ALTER TABLE dcf_summaries 
ADD COLUMN IF NOT EXISTS revenue_growth_rate JSONB DEFAULT '[]'::jsonb,
ADD COLUMN IF NOT EXISTS revenues JSONB DEFAULT '[]'::jsonb,
ADD COLUMN IF NOT EXISTS ebit_operating_margin JSONB DEFAULT '[]'::jsonb,
ADD COLUMN IF NOT EXISTS ebit_operating_income JSONB DEFAULT '[]'::jsonb,
ADD COLUMN IF NOT EXISTS ebit_after_tax JSONB DEFAULT '[]'::jsonb,
ADD COLUMN IF NOT EXISTS reinvestment JSONB DEFAULT '[]'::jsonb,
ADD COLUMN IF NOT EXISTS fcff JSONB DEFAULT '[]'::jsonb,
ADD COLUMN IF NOT EXISTS nol JSONB DEFAULT '[]'::jsonb,
ADD COLUMN IF NOT EXISTS cost_of_capital JSONB DEFAULT '[]'::jsonb,
ADD COLUMN IF NOT EXISTS cumulated_discount_factor JSONB DEFAULT '[]'::jsonb,
ADD COLUMN IF NOT EXISTS pv_fcff JSONB DEFAULT '[]'::jsonb;

-- 2. Migrate existing data to new columns (if any exists)
-- Note: Old data will be migrated but may need manual adjustment for 12-column structure
UPDATE dcf_summaries 
SET 
    revenue_growth_rate = COALESCE(revenue_growth, '[null,null,null,null,null,null,null,null,null,null,null,null]'::jsonb),
    revenues = COALESCE(revenue, '[null,null,null,null,null,null,null,null,null,null,null,null]'::jsonb),
    ebit_operating_margin = COALESCE(ebitda_margin, '[null,null,null,null,null,null,null,null,null,null,null,null]'::jsonb),
    ebit_operating_income = COALESCE(ebit, '[null,null,null,null,null,null,null,null,null,null,null,null]'::jsonb),
    reinvestment = COALESCE(capex, '[null,null,null,null,null,null,null,null,null,null,null,null]'::jsonb),
    fcff = COALESCE(free_cash_flow, '[null,null,null,null,null,null,null,null,null,null,null,null]'::jsonb),
    pv_fcff = COALESCE(present_value_fcf, '[null,null,null,null,null,null,null,null,null,null,null,null]'::jsonb),
    ebit_after_tax = '[null,null,null,null,null,null,null,null,null,null,null,null]'::jsonb,
    nol = '[null,null,null,null,null,null,null,null,null,null,null,null]'::jsonb,
    cost_of_capital = '[null,null,null,null,null,null,null,null,null,null,null,null]'::jsonb,
    cumulated_discount_factor = '[null,null,null,null,null,null,null,null,null,null,null,null]'::jsonb
WHERE 
    revenue_growth_rate IS NULL 
    OR revenues IS NULL;

-- 3. Drop old columns (optional - uncomment if you want to remove old structure)
-- ALTER TABLE dcf_summaries 
-- DROP COLUMN IF EXISTS revenue,
-- DROP COLUMN IF EXISTS revenue_growth,
-- DROP COLUMN IF EXISTS ebitda,
-- DROP COLUMN IF EXISTS ebitda_margin,
-- DROP COLUMN IF EXISTS ebit,
-- DROP COLUMN IF EXISTS free_cash_flow,
-- DROP COLUMN IF EXISTS fcf_growth,
-- DROP COLUMN IF EXISTS capex,
-- DROP COLUMN IF EXISTS working_capital_change,
-- DROP COLUMN IF EXISTS present_value_fcf;

-- 4. Update the helper function for revenue growth trends
DROP FUNCTION IF EXISTS get_revenue_growth_trend(UUID);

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

-- Migration to add sensitivity_analysis field to dcf_summaries table
-- Run this in your Supabase SQL editor after the main setup

-- Add the sensitivity_analysis column to store the matrix data
ALTER TABLE dcf_summaries 
ADD COLUMN IF NOT EXISTS sensitivity_analysis JSONB DEFAULT NULL;

-- Add a comment explaining the structure
COMMENT ON COLUMN dcf_summaries.sensitivity_analysis IS 
'Stores sensitivity analysis matrix data as JSON:
{
  "revenue_percentages": [80, 90, 100, 110, 120],
  "margin_percentages": [80, 90, 100, 110, 120],
  "matrix_values": [[value1, value2, ...], [value3, value4, ...], ...],
  "row_percentages": [23, 26, 29, 32, 35] (optional)
}';

-- Create an index on the sensitivity_analysis field for performance
CREATE INDEX IF NOT EXISTS idx_dcf_summaries_sensitivity_analysis 
ON dcf_summaries USING GIN (sensitivity_analysis);

-- Optional: Create a helper function to validate sensitivity analysis structure
CREATE OR REPLACE FUNCTION validate_sensitivity_analysis(data JSONB)
RETURNS BOOLEAN AS $$
BEGIN
    -- Check if data is null (allowed)
    IF data IS NULL THEN
        RETURN TRUE;
    END IF;
    
    -- Check if required fields exist and are arrays
    IF NOT (
        data ? 'revenue_percentages' AND
        data ? 'margin_percentages' AND
        data ? 'matrix_values' AND
        jsonb_typeof(data->'revenue_percentages') = 'array' AND
        jsonb_typeof(data->'margin_percentages') = 'array' AND
        jsonb_typeof(data->'matrix_values') = 'array'
    ) THEN
        RETURN FALSE;
    END IF;
    
    -- Check if arrays have reasonable lengths (between 3 and 10 items)
    IF NOT (
        jsonb_array_length(data->'revenue_percentages') BETWEEN 3 AND 10 AND
        jsonb_array_length(data->'margin_percentages') BETWEEN 3 AND 10 AND
        jsonb_array_length(data->'matrix_values') BETWEEN 3 AND 10
    ) THEN
        RETURN FALSE;
    END IF;
    
    RETURN TRUE;
END;
$$ LANGUAGE plpgsql;

-- Add a check constraint to ensure valid sensitivity analysis data
ALTER TABLE dcf_summaries 
ADD CONSTRAINT check_valid_sensitivity_analysis 
CHECK (validate_sensitivity_analysis(sensitivity_analysis));

-- Update the view to include sensitivity analysis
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