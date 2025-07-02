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