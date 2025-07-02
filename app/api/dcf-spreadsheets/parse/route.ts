import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@supabase/supabase-js';
import * as XLSX from 'xlsx';

export async function GET(request: NextRequest) {
  try {
    // Get the authorization header
    const authHeader = request.headers.get('authorization');
    if (!authHeader) {
      return NextResponse.json(
        { error: 'Authentication required' },
        { status: 401 }
      );
    }

    // Create client for user verification (anon key)
    const token = authHeader.replace('Bearer ', '');
    const anonSupabase = createClient(
      process.env.NEXT_PUBLIC_SUPABASE_URL!,
      process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
    );

    // Verify user is authenticated
    const { data: { user }, error: authError } = await anonSupabase.auth.getUser(token);
    if (authError || !user) {
      console.error('Auth error:', authError);
      return NextResponse.json(
        { error: 'Invalid authentication' },
        { status: 401 }
      );
    }

    // Create service role client for storage operations
    const serviceSupabase = createClient(
      process.env.NEXT_PUBLIC_SUPABASE_URL!,
      process.env.SUPABASE_SERVICE_ROLE_KEY!
    );

    const { searchParams } = new URL(request.url);
    const filename = searchParams.get('filename');
    const worksheetName = searchParams.get('worksheet');

    if (!filename) {
      return NextResponse.json(
        { error: 'Filename is required' },
        { status: 400 }
      );
    }

    // Download the file from storage
    const { data: fileData, error: downloadError } = await serviceSupabase.storage
      .from('dcf-spreadsheets')
      .download(filename);

    if (downloadError) {
      console.error('Download error:', downloadError);
      return NextResponse.json(
        { error: 'Failed to download file' },
        { status: 500 }
      );
    }

    // Convert blob to array buffer
    const arrayBuffer = await fileData.arrayBuffer();
    
    // Parse the Excel file
    const workbook = XLSX.read(arrayBuffer, { type: 'buffer' });
    
    if (!worksheetName) {
      // Return available worksheets
      return NextResponse.json({
        worksheets: workbook.SheetNames.map(name => ({
          name,
          range: workbook.Sheets[name]['!ref'] || 'Unknown'
        }))
      });
    }

    // Get specific worksheet data
    if (!workbook.Sheets[worksheetName]) {
      return NextResponse.json(
        { error: 'Worksheet not found' },
        { status: 404 }
      );
    }

    const worksheet = workbook.Sheets[worksheetName];
    
    // Convert to JSON with headers
    const jsonData = XLSX.utils.sheet_to_json(worksheet, { 
      header: 1,
      defval: '',
      raw: false 
    }) as any[][];

    // Try to identify DCF structure and extract relevant data
    const dcfData = extractDCFData(jsonData);

    return NextResponse.json({
      worksheetName,
      rawData: jsonData.slice(0, 20), // First 20 rows for preview
      dcfData,
      totalRows: jsonData.length
    });

  } catch (error) {
    console.error('Error parsing Excel file:', error);
    return NextResponse.json(
      { error: 'Failed to parse Excel file' },
      { status: 500 }
    );
  }
}

function extractDCFData(jsonData: any[][]) {
  const dcfData = {
    revenue_growth_rate: new Array(12).fill(null),
    revenues: new Array(12).fill(null),
    ebit_operating_margin: new Array(12).fill(null),
    ebit_operating_income: new Array(12).fill(null),
    tax_rate: new Array(12).fill(null),
    ebit_after_tax: new Array(12).fill(null),
    reinvestment: new Array(12).fill(null),
    fcff: new Array(12).fill(null),
    nol: new Array(12).fill(null),
    cost_of_capital: new Array(12).fill(null),
    cumulated_discount_factor: new Array(12).fill(null),
    pv_fcff: new Array(12).fill(null),
    discount_rate: 0.10,
    terminal_growth_rate: 0.025,
    terminal_value: 0,
    enterprise_value: 0,
    equity_value: 0,
    price_per_share: 0,
    
    // Additional valuation breakdown metrics
    terminal_cash_flow: 0,
    terminal_cost_of_capital: 0,
    pv_terminal_value: 0,
    pv_cf_next_10_years: 0,
    sum_of_pv: 0,
    probability_of_failure: 0,
    proceeds_if_firm_fails: 0,
    value_of_operating_assets: 0,
    debt: 0,
    minority_interests: 0,
    cash: 0,
    non_operating_assets: 0,
    value_of_options: 0,
    value_of_equity_in_common_stock: 0,
    number_of_shares: 0,
    estimated_value_per_share: 0,
    current_price: 0,
    price_as_percent_of_value: 0,
    
    // Implied variables table (12 columns: base + 10 years + terminal)
    sales_to_capital_ratio: new Array(12).fill(null),
    invested_capital: new Array(12).fill(null),
    roic: new Array(12).fill(null)
  };

  // Keywords to identify rows (matching user's Excel format)
  const keywords = {
    revenue_growth_rate: ['revenue growth rate'],
    revenues: ['revenues'],
    ebit_operating_margin: ['ebit (operating) margin'],
    ebit_operating_income: ['ebit (operating income)'],
    tax_rate: ['tax rate'],
    ebit_after_tax: ['ebit(1-t)'],
    reinvestment: ['reinvestment'],
    fcff: ['fcff'],
    nol: ['net operating loss'],
    cost_of_capital: ['cost of capital'],
    cumulated_discount_factor: ['cumulated discount factor'],
    pv_fcff: ['pv(fcff)'], // Exact match only
    discount_rate: ['wacc'],
    terminal_growth: ['terminal growth', 'perpetual growth', 'long-term growth'],
    
    // Valuation breakdown keywords
    terminal_cash_flow: ['terminal cash flow'],
    terminal_cost_of_capital: ['terminal cost of capital'],
    terminal_value: ['terminal value'],
    pv_terminal_value: ['pv(terminal value)'],
    pv_cf_next_10_years: ['pv (cf over next 10 years)', 'pv of fcf'],
    sum_of_pv: ['sum of pv'],
    probability_of_failure: ['probability of failure'],
    proceeds_if_firm_fails: ['proceeds if firm fails'],
    value_of_operating_assets: ['value of operating assets'],
    debt: ['debt', '- debt'],
    minority_interests: ['minority interests', '- minority interests'],
    cash: ['cash', '+ cash'],
    non_operating_assets: ['non-operating assets', '+ non-operating assets'],
    equity_value: ['value of equity'],
    value_of_options: ['value of options', '- value of options'],
    value_of_equity_in_common_stock: ['value of equity in common stock'],
    number_of_shares: ['number of shares'],
    estimated_value_per_share: ['estimated value /share', 'estimated value per share'],
    current_price: ['price'],
    price_as_percent_of_value: ['price as % of value'],
    
    // Implied variables keywords
    sales_to_capital_ratio: ['sales to capital ratio'],
    invested_capital: ['invested capital'],
    roic: ['roic']
  };

  // Debug: Log first 50 rows to see what we're working with
  console.log('First 50 rows of Excel data:');
  jsonData.slice(0, 50).forEach((row, idx) => {
    if (row && row[0]) {
      console.log(`Row ${idx}: "${row[0]}" | Values: [${row.slice(1, 4).join(', ')}]`);
    }
  });

  jsonData.forEach((row, rowIndex) => {
    if (!row || row.length === 0) return;
    
    const firstCell = String(row[0] || '').toLowerCase().trim();
    
    // Special debug for PV(FCFF) detection
    if (firstCell.includes('pv') && firstCell.includes('fcf')) {
      console.log('🔍 POTENTIAL PV(FCFF) ROW DETECTED:', firstCell);
      console.log('🔍 Full row:', row);
    }
    
    // Check each keyword category - ORDER MATTERS! More specific terms first
    const sortedKeywords = Object.entries(keywords).sort(([a], [b]) => {
      // Put more specific fields first to avoid conflicts
      const priority: {[key: string]: number} = {
        'value_of_equity_in_common_stock': 1,
        'equity_value': 2,
        'pv_terminal_value': 1,
        'terminal_value': 2,
        'price_as_percent_of_value': 1,
        'current_price': 2,
        'terminal_cost_of_capital': 1,
        'cost_of_capital': 2,
        'pv_fcff': 1,
        'pv_cf_next_10_years': 2
      };
      return (priority[a] || 10) - (priority[b] || 10);
    });
    
    let matchedField: string | null = null;
    
    sortedKeywords.forEach(([field, terms]) => {
      // Skip if we already matched a field for this row
      if (matchedField) return;
      
      // Use exact match for pv_fcff, includes for others
      const matchCondition = field === 'pv_fcff' 
        ? terms.some(term => firstCell === term)
        : terms.some(term => firstCell.includes(term));
        
      if (matchCondition) {
        
        // Special exclusions to prevent conflicts
        if (field === 'equity_value' && firstCell.includes('common stock')) {
          console.log('⚠️ Skipping equity_value because row contains "common stock"');
          return;
        }
        
        if (field === 'terminal_value' && firstCell.includes('pv')) {
          console.log('⚠️ Skipping terminal_value because row contains "pv"');
          return;
        }
        
        // Debug: Log every match we find
        console.log(`🔍 MATCHED "${firstCell}" to field "${field}"`);
        console.log(`🔍 Terms: [${terms.join(', ')}]`);
        
        // Special debug for PV/FCF matches
        if (firstCell.includes('pv') && firstCell.includes('fcf')) {
          console.log(`🚨 PV/FCF ROW MATCHED TO: ${field}`);
        }
        
        matchedField = field;
        // Special handling for cost of capital - exclude "terminal cost of capital"
        if (field === 'cost_of_capital' && firstCell.includes('terminal')) {
          console.log('Skipping terminal cost of capital row:', firstCell);
          return; // Skip this row
        }
        
        // Debug logging for specific fields
        if (field === 'cost_of_capital') {
          console.log('Found cost of capital row:', row);
          console.log('Raw values:', row.slice(1));
        }
        
        // Debug logging for all valuation breakdown fields AND main table fields AND implied variables
        if (['terminal_cash_flow', 'terminal_cost_of_capital', 'terminal_value', 'pv_terminal_value', 
             'pv_cf_next_10_years', 'sum_of_pv', 'estimated_value_per_share', 'current_price', 
             'price_as_percent_of_value', 'equity_value', 'value_of_equity_in_common_stock',
             'debt', 'cash', 'value_of_operating_assets', 'pv_fcff', 'sales_to_capital_ratio',
             'invested_capital', 'roic'].includes(field)) {
          console.log(`✅ FOUND ${field} row:`, row);
          console.log('✅ Raw values:', row.slice(1));
        }
        
        // Special debug for price percentage issue
        if (field === 'price_as_percent_of_value') {
          console.log('🔍 PRICE PERCENTAGE DEBUG - Raw row:', row);
          console.log('🔍 Raw cell values:', row.slice(1));
        }
        
        // Extract numerical values from this row
        const values = extractNumbersFromRow(row.slice(1));
        
        // More debug logging for cost of capital
        if (field === 'cost_of_capital') {
          console.log('Extracted values:', values);
        }
        
        // Special debug for price percentage
        if (field === 'price_as_percent_of_value') {
          console.log('🔍 PRICE PERCENTAGE - Extracted values:', values);
          const firstValidValue = values.find(v => v !== null);
          console.log('🔍 PRICE PERCENTAGE - First valid value:', firstValidValue);
        }
        
        if (field === 'discount_rate' || field === 'terminal_growth') {
          // Single values - percentages
          const firstValidValue = values.find(v => v !== null);
          if (firstValidValue !== undefined) {
            (dcfData as any)[field] = firstValidValue / (firstValidValue > 1 ? 100 : 1); // Handle percentage
          }
        } else if (field === 'enterprise_value' || field === 'price_per_share') {
          // Single values - currency
          const firstValidValue = values.find(v => v !== null);
          if (firstValidValue !== undefined) {
            (dcfData as any)[field] = firstValidValue;
          }
        } else if (['terminal_cash_flow', 'terminal_value', 'pv_terminal_value', 'pv_cf_next_10_years', 
                   'sum_of_pv', 'proceeds_if_firm_fails', 'value_of_operating_assets', 'debt', 
                   'minority_interests', 'cash', 'non_operating_assets', 'equity_value',
                   'value_of_options', 'value_of_equity_in_common_stock', 'number_of_shares',
                   'estimated_value_per_share', 'current_price'].includes(field)) {
          // Single values - various currencies and counts
          const firstValidValue = values.find(v => v !== null);
          if (firstValidValue !== undefined) {
            (dcfData as any)[field] = firstValidValue;
          }
        } else if (field === 'price_as_percent_of_value') {
          // Special handling for price as % - store as decimal for frontend to display correctly
          const firstValidValue = values.find(v => v !== null);
          if (firstValidValue !== undefined) {
            // extractNumbersFromRow already converts "181.22%" to 1.8122 (decimal)
            // Store as decimal - frontend will multiply by 100 for display
            (dcfData as any)[field] = firstValidValue;
            console.log('🔍 PRICE PERCENTAGE - Final stored value (decimal):', (dcfData as any)[field]);
          }
        } else if (['terminal_cost_of_capital', 'probability_of_failure'].includes(field)) {
          // Single values - percentages (keep as decimals)
          const firstValidValue = values.find(v => v !== null);
          if (firstValidValue !== undefined) {
            (dcfData as any)[field] = firstValidValue / (firstValidValue > 1 ? 100 : 1); // Handle percentage
          }
        } else if (['sales_to_capital_ratio', 'invested_capital', 'roic'].includes(field)) {
          // Implied variables arrays - take up to 12 values (base + 10 years + terminal)
          const arrayField = (dcfData as any)[field];
          
          // Debug for implied variables
          console.log(`Processing ${field} array:`, values);
          console.log('Array length:', values.length);
          
          // For implied variables, take all 12 values (Base Year + Years 1-10 + Terminal Year)
          for (let i = 0; i < 12; i++) {
            if (i < values.length) {
              arrayField[i] = values[i]; // value can be number or null
            }
            // If values[i] is undefined, leave as null (already initialized)
          }
          
          console.log(`🔍 ${field.toUpperCase()} after processing:`, arrayField);
        } else {
          // Arrays - take up to 12 values (base + 10 years + terminal)
          const arrayField = (dcfData as any)[field];
          
          // Debug for cost of capital and pv_fcff
          if (field === 'cost_of_capital' || field === 'pv_fcff') {
            console.log(`Processing ${field} array:`, values);
            console.log('Array length:', values.length);
          }
          
          // Ensure we process all 12 positions even if some are null
          for (let i = 0; i < 12; i++) {
            if (i < values.length) {
              arrayField[i] = values[i]; // value can be number or null
            }
            // If values[i] is undefined, leave as null (already initialized)
          }
          
          // Debug after processing pv_fcff
          if (field === 'pv_fcff') {
            console.log('🔍 PV_FCFF after processing:', arrayField);
          }
        }
      }
    });

    // Additional specific field lookups (redundant with keywords above, but kept for backward compatibility)
    if (firstCell.includes('enterprise value') || firstCell.includes('firm value')) {
      const values = extractNumbersFromRow(row.slice(1));
      const firstValidValue = values.find(v => v !== null);
      if (firstValidValue !== undefined) dcfData.enterprise_value = firstValidValue;
    }
    
    if (firstCell.includes('price per share') || firstCell.includes('value per share')) {
      const values = extractNumbersFromRow(row.slice(1));
      const firstValidValue = values.find(v => v !== null);
      if (firstValidValue !== undefined) dcfData.price_per_share = firstValidValue;
    }
  });

  // Debug log the extracted valuation breakdown data
  console.log('=== FINAL EXTRACTED VALUES ===');
  console.log('terminal_cash_flow:', dcfData.terminal_cash_flow);
  console.log('terminal_value:', dcfData.terminal_value);
  console.log('pv_terminal_value:', dcfData.pv_terminal_value);
  console.log('equity_value:', dcfData.equity_value);
  console.log('value_of_equity_in_common_stock:', dcfData.value_of_equity_in_common_stock);
  console.log('estimated_value_per_share:', dcfData.estimated_value_per_share);
  console.log('current_price:', dcfData.current_price);
  console.log('price_as_percent_of_value:', dcfData.price_as_percent_of_value);
  console.log('=== END EXTRACTED VALUES ===');

  return dcfData;
}

function extractNumbersFromRow(row: any[]): (number | null)[] {
  return row.map((cell, index) => {
    // Handle empty cells
    if (cell === '' || cell === null || cell === undefined) {
      return null;
    }
    
    if (typeof cell === 'number') {
      return cell;
    }
    
    if (typeof cell === 'string') {
      // Debug for cost of capital
      if (cell.includes('7.32')) {
        console.log(`Processing cell [${index}]:`, cell);
      }
      
      // Check if it's a percentage
      const isPercentage = cell.includes('%');
      
      // Remove common formatting
      const cleaned = cell.replace(/[\$,\s%()]/g, '');
      if (cleaned === '') return null;
      
      let num = parseFloat(cleaned);
      if (isNaN(num)) return null;
      
      // Convert percentage to decimal
      if (isPercentage && num > 1) {
        num = num / 100;
        console.log(`Converted percentage ${cell} to decimal:`, num);
      }
      
      return num;
    }
    
    return null;
  });
} 