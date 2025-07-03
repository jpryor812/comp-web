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
    // Use the workbook-based approach to also check for dedicated sensitivity sheets
    const dcfData = extractDCFDataFromWorkbook(workbook, worksheetName);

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
    roic: new Array(12).fill(null),
    
    // Sensitivity analysis
    sensitivity_analysis: null as {
      revenue_percentages: number[];
      margin_percentages: number[];
      matrix_values: number[][];
      row_percentages?: number[];
      revenue_labels?: string[];
      margin_labels?: string[];
      underlying_revenue_values?: number[];
      current_market_value?: number;
    } | null
  };

  // Keywords to identify rows (matching user's Excel format)
  // NOTE: Order matters! Most specific keywords first to prevent fuzzy matching issues
  const keywords = {
    // Exact matches first - most specific terms
    pv_fcff: ['pv(fcff)', 'pv fcff', 'present value fcff', 'present value of fcff'],
    fcff: ['fcff', 'free cash flow to firm', 'free cash flow (fcff)'],
    terminal_cost_of_capital: ['terminal cost of capital', 'terminal wacc', 'terminal discount rate'],
    cost_of_capital: ['cost of capital', 'wacc', 'cost of equity', 'discount rate'],
    pv_terminal_value: ['pv(terminal value)', 'pv terminal value', 'present value terminal value', 'present value of terminal value'],
    terminal_value: ['terminal value', 'continuing value', 'residual value'],
    terminal_cash_flow: ['terminal cash flow', 'terminal fcf'],
    pv_cf_next_10_years: ['pv (cf over next 10 years)', 'pv of fcf', 'present value of cash flows', 'pv cf next 10 years'],
    
    // Revenue and growth
    revenue_growth_rate: ['revenue growth rate'],
    revenues: ['revenues'],
    
    // EBIT metrics
    ebit_operating_margin: ['ebit (operating) margin'],
    ebit_operating_income: ['ebit (operating income)'],
    ebit_after_tax: ['ebit(1-t)'],
    
    // Other DCF metrics
    tax_rate: ['tax rate'],
    reinvestment: ['reinvestment'],
    nol: ['net operating loss'],
    cumulated_discount_factor: ['cumulated discount factor'],
    discount_rate: ['wacc'],
    terminal_growth: ['terminal growth', 'perpetual growth', 'long-term growth'],
    
    // Valuation breakdown keywords
    sum_of_pv: ['sum of pv', 'total pv', 'sum of present value'],
    probability_of_failure: ['probability of failure'],
    proceeds_if_firm_fails: ['proceeds if firm fails'],
    value_of_operating_assets: ['value of operating assets', 'operating asset value'],
    debt: ['debt', '- debt', 'total debt', 'net debt'],
    minority_interests: ['minority interests', '- minority interests'],
    cash: ['cash', '+ cash', 'cash and equivalents'],
    non_operating_assets: ['non-operating assets', '+ non-operating assets'],
    equity_value: ['value of equity', 'equity value', 'total equity value'],
    value_of_options: ['value of options', '- value of options'],
    value_of_equity_in_common_stock: ['value of equity in common stock', 'common equity value'],
    number_of_shares: ['number of shares', 'shares outstanding'],
    estimated_value_per_share: ['estimated value /share', 'estimated value per share', 'value per share', 'fair value per share'],
    
    // Price fields - be very specific to avoid conflicts
    price_as_percent_of_value: ['price as % of value', 'price as percent of value', 'price/value ratio', 'market price as % of value'],
    current_price: ['price', 'current price', 'market price', 'stock price', 'share price'],
    
    // Implied variables keywords
    sales_to_capital_ratio: ['sales to capital ratio'],
    invested_capital: ['invested capital'],
    roic: ['roic', 'return on invested capital']
  };

  console.log('=== STARTING DCF DATA EXTRACTION ===');
  console.log('Total rows:', jsonData.length);

  // Let's see what labels we actually have in the Excel file first
  console.log('📋 ALL ROW LABELS IN EXCEL FILE:');
  for (let i = 0; i < Math.min(jsonData.length, 50); i++) {
    const row = jsonData[i];
    if (!row || row.length === 0) continue;
    const label = String(row[0] || '').trim();
    if (label) {
      console.log(`Row ${i}: "${label}"`);
    }
  }

  // Process each row to find metrics
  for (let i = 0; i < jsonData.length; i++) {
    const row = jsonData[i];
    if (!row || row.length === 0) continue;

    const label = String(row[0] || '').trim().toLowerCase();
    
    // Skip empty labels
    if (!label) continue;

    const numbers = extractNumbersFromRow(row.slice(1, 13)); // Extract 12 numbers (base + 10 years + terminal)

    // Debug specific problematic fields
    const problematicKeywords = [
      'cost of capital', 'fcff', 'pv(fcff)', 
      'terminal cost of capital', 'terminal value', 'pv(terminal value)',
      'price', 'current price', 'market price',
      'price as % of value', 'price as percent of value'
    ];
    
    if (problematicKeywords.some(keyword => label.includes(keyword.toLowerCase()))) {
      console.log(`🔍 PROBLEMATIC FIELD FOUND - Row ${i}:`);
      console.log(`  Label: "${label}"`);
      console.log(`  Numbers found: ${numbers.filter(n => n !== null).length} out of 12`);
      console.log(`  First few numbers:`, numbers.slice(0, 5));
    }

    // Check for each keyword match
    for (const [key, keywordList] of Object.entries(keywords)) {
      // First try exact matches
      const exactMatch = keywordList.some(keyword => {
        const keywordLower = keyword.toLowerCase();
        return label === keywordLower;
      });
      
      // If no exact match, try contains matches but be more careful
      const containsMatch = !exactMatch && keywordList.some(keyword => {
        const keywordLower = keyword.toLowerCase();
        // For very specific terms like "fcff", "pv(fcff)", be more restrictive
        if (keywordLower === 'fcff' && label.includes('pv')) {
          return false; // Don't match "fcff" keyword with "pv(fcff)" labels
        }
        if (keywordLower === 'cost of capital' && label.includes('terminal')) {
          return false; // Don't match "cost of capital" keyword with "terminal cost of capital" labels
        }
        if (keywordLower === 'terminal value' && label.includes('pv')) {
          return false; // Don't match "terminal value" keyword with "pv(terminal value)" labels
        }
        if (keywordLower === 'price' && (label.includes('percent') || label.includes('%'))) {
          return false; // Don't match "price" with "price as % of value"
        }
        
        return label.includes(keywordLower);
      });
      
      const matchesKeyword = exactMatch || containsMatch;
      
      // Extra debugging for problematic fields
      if (problematicKeywords.some(keyword => label.includes(keyword.toLowerCase()))) {
        console.log(`🔍 Checking "${label}" vs key "${key}": exact=${exactMatch}, contains=${containsMatch}, final=${matchesKeyword}`);
      }

      if (matchesKeyword) {
        console.log(`✅ MATCHED ${key} with label: "${label}" (exact: ${exactMatch})`);
        console.log(`🔢 Numbers extracted for ${key}:`, numbers);
        
        if (key === 'discount_rate' || key === 'terminal_growth') {
          // Single values
          const singleValue = numbers.find(n => n !== null);
          console.log(`🎯 Single value for ${key}:`, singleValue);
          if (singleValue !== undefined) {
            if (key === 'discount_rate') {
              dcfData.discount_rate = singleValue;
              console.log(`✅ ASSIGNED discount_rate:`, singleValue);
            } else if (key === 'terminal_growth') {
              dcfData.terminal_growth_rate = singleValue;
              console.log(`✅ ASSIGNED terminal_growth_rate:`, singleValue);
            }
          } else {
            console.log(`❌ No valid single value found for ${key}`);
          }
        } else if (Array.isArray(dcfData[key as keyof typeof dcfData])) {
          // Array values
          (dcfData[key as keyof typeof dcfData] as (number | null)[]) = numbers;
          console.log(`✅ ASSIGNED ARRAY ${key}:`, numbers.slice(0, 3), '...');
        } else {
          // Single numeric values for valuation metrics
          const singleValue = numbers.find(n => n !== null);
          console.log(`🎯 Single value for ${key}:`, singleValue);
          if (singleValue !== undefined) {
            (dcfData[key as keyof typeof dcfData] as number) = singleValue;
            console.log(`✅ ASSIGNED SINGLE VALUE ${key}:`, singleValue);
          } else {
            console.log(`❌ No valid single value found for ${key}`);
          }
        }
        break; // Found match, move to next row
      }
    }
  }

  // Try to extract sensitivity analysis from the current worksheet data
  console.log('🔧 ATTEMPTING TO EXTRACT SENSITIVITY ANALYSIS FROM CURRENT SHEET...');
  const sensitivityFromCurrentSheet = extractSensitivityAnalysis(jsonData);
  if (sensitivityFromCurrentSheet) {
    dcfData.sensitivity_analysis = sensitivityFromCurrentSheet;
    console.log('✅ EXTRACTED SENSITIVITY ANALYSIS FROM CURRENT SHEET');
  } else {
    console.log('❌ NO SENSITIVITY ANALYSIS FOUND IN CURRENT SHEET');
  }

  console.log('=== EXTRACTED VALUES ===');
  console.log('discount_rate:', dcfData.discount_rate);
  console.log('terminal_growth_rate:', dcfData.terminal_growth_rate);
  console.log('terminal_value:', dcfData.terminal_value);
  console.log('equity_value:', dcfData.equity_value);
  console.log('estimated_value_per_share:', dcfData.estimated_value_per_share);
  console.log('current_price:', dcfData.current_price);
  console.log('price_as_percent_of_value:', dcfData.price_as_percent_of_value);
  console.log('sensitivity_analysis:', dcfData.sensitivity_analysis);
  console.log('=== END EXTRACTED VALUES ===');

  return dcfData;
}

// New function to extract DCF data with sensitivity analysis from workbook
function extractDCFDataFromWorkbook(workbook: any, worksheetName: string) {
  console.log('🔧 EXTRACTING DCF DATA FROM WORKBOOK');
  console.log('Available sheets:', workbook.SheetNames);
  
  // First, extract the main DCF data from the specified worksheet
  const mainSheet = workbook.Sheets[worksheetName];
  const mainJsonData = XLSX.utils.sheet_to_json(mainSheet, { 
    header: 1,
    defval: '',
    raw: false 
  }) as any[][];
  
  const dcfData = extractDCFData(mainJsonData);
  
  // Now try to find a dedicated sensitivity analysis sheet
  console.log('🔍 LOOKING FOR DEDICATED SENSITIVITY ANALYSIS SHEET...');
  const sensitivitySheetNames = [
    'sensitivity analysis',  // Exact match for user's sheet name (prioritized)
    'sensitivity',
    'sa',
    'sens analysis',
    'sens',
    'scenario analysis',
    'scenarios'
  ];
  
  let sensitivitySheetName = null;
  for (const sheetName of workbook.SheetNames) {
    const lowerSheetName = sheetName.toLowerCase().trim();
    if (sensitivitySheetNames.includes(lowerSheetName)) {
      sensitivitySheetName = sheetName;
      console.log(`✅ FOUND SENSITIVITY SHEET: "${sheetName}"`);
      break;
    }
  }
  
  if (sensitivitySheetName) {
    console.log(`🔧 PARSING DEDICATED SENSITIVITY SHEET: "${sensitivitySheetName}"`);
    const sensitivitySheet = workbook.Sheets[sensitivitySheetName];
    const sensitivityJsonData = XLSX.utils.sheet_to_json(sensitivitySheet, { 
      header: 1,
      defval: '',
      raw: false 
    }) as any[][];
    
    const sensitivityAnalysis = extractSensitivityFromDedicatedSheet(sensitivityJsonData);
    if (sensitivityAnalysis) {
      dcfData.sensitivity_analysis = sensitivityAnalysis;
      console.log('✅ SUCCESSFULLY EXTRACTED SENSITIVITY ANALYSIS FROM DEDICATED SHEET');
    }
  } else {
    console.log('❌ NO DEDICATED SENSITIVITY SHEET FOUND, USING CURRENT SHEET RESULT');
  }
  
  return dcfData;
}

// New function to extract sensitivity analysis from a dedicated sheet
function extractSensitivityFromDedicatedSheet(jsonData: any[][]): {
  revenue_percentages: number[];
  margin_percentages: number[];
  matrix_values: number[][];
  row_percentages?: number[];
  revenue_labels?: string[];
  margin_labels?: string[];
  underlying_revenue_values?: number[];
  current_market_value?: number;
} | null {
  console.log('🔧 PARSING DEDICATED SENSITIVITY ANALYSIS SHEET');
  console.log('Sheet has', jsonData.length, 'rows');
  
  // First, let's see what raw data we have
  console.log('📋 RAW DATA PREVIEW (first 10 rows):');
  for (let i = 0; i < Math.min(10, jsonData.length); i++) {
    const row = jsonData[i];
    if (row && row.length > 0) {
      console.log(`Row ${i}:`, row.slice(0, 10).map(cell => `"${String(cell || '').trim()}"`));
    }
  }
  
  // Look for "Current Market Value" in the sheet
  let currentMarketValue: number | undefined = undefined;
  console.log('🔍 SEARCHING FOR CURRENT MARKET VALUE...');
  
  for (let i = 0; i < Math.min(jsonData.length, 30); i++) {
    const row = jsonData[i];
    if (!row) continue;
    
    for (let j = 0; j < Math.min(row.length, 10); j++) {
      const cellStr = String(row[j] || '').trim().toLowerCase();
      if (cellStr.includes('current market value')) {
        console.log(`✅ FOUND "Current Market Value" at [${i},${j}]: "${row[j]}"`);
        
        // Look for a number in the next few cells in the same row
        for (let k = j + 1; k < Math.min(row.length, j + 5); k++) {
          const nextCellStr = String(row[k] || '').trim();
          const cleanedValue = nextCellStr.replace(/[\$,\s]/g, '');
          const value = parseFloat(cleanedValue);
          
          if (!isNaN(value) && value > 0) {
            currentMarketValue = value;
            console.log(`✅ EXTRACTED CURRENT MARKET VALUE: $${value.toLocaleString()}`);
            break;
          }
        }
        break;
      }
    }
    if (currentMarketValue !== undefined) break;
  }
  
  try {
    // Find all non-empty cells and their positions
    const nonEmptyCells: Array<{row: number, col: number, value: string}> = [];
    
    for (let i = 0; i < Math.min(jsonData.length, 20); i++) { // Limit to first 20 rows
      const row = jsonData[i];
      if (!row) continue;
      
      for (let j = 0; j < Math.min(row.length, 15); j++) { // Limit to first 15 columns
        const cell = row[j];
        if (cell !== null && cell !== undefined && String(cell).trim() !== '') {
          nonEmptyCells.push({
            row: i,
            col: j,
            value: String(cell).trim()
          });
        }
      }
    }
    
    console.log('📊 Found', nonEmptyCells.length, 'non-empty cells');
    console.log('🔍 ALL NON-EMPTY CELLS:');
    nonEmptyCells.forEach((cell, index) => {
      if (index < 20) { // Show first 20 cells
        console.log(`  [${cell.row},${cell.col}]: "${cell.value}"`);
      }
    });
    
    // Strategy: Look for the characteristic pattern of a sensitivity table
    // 1. Find a row with multiple scenarios (text labels or percentages)
    // 2. Find column with scenarios (text labels or percentages)
    // 3. Find the matrix of values
    
    let revenueHeaderRow = -1;
    let revenueLabels: string[] = [];
    let revenuePercentages: number[] = [];
    let underlyingRevenueValues: number[] = [];
    
    // Look for a row with multiple scenario values (text or percentages)
    console.log('🔍 SEARCHING FOR REVENUE SCENARIOS...');
    for (let i = 0; i < Math.min(jsonData.length, 15); i++) {
      const row = jsonData[i];
      if (!row) continue;
      
      console.log(`\n📊 Analyzing row ${i} for scenarios:`, row.slice(0, 8).map(cell => `"${String(cell || '').trim()}"`));
      
      const scenariosInRow: string[] = [];
      const percentagesInRow: number[] = [];
      const valuesInRow: number[] = [];
      
      for (let j = 0; j < row.length; j++) {
        const cellStr = String(row[j] || '').trim();
        console.log(`  Cell [${i},${j}]: "${cellStr}"`);
        
        // Check for scenario text labels
        const scenarioKeywords = ['very bearish', 'bearish', 'base', 'bullish', 'very bullish'];
        const matchedKeyword = scenarioKeywords.find(keyword => cellStr.toLowerCase().includes(keyword));
        if (matchedKeyword) {
          scenariosInRow.push(cellStr);
          console.log(`    🎯 MATCHED SCENARIO KEYWORD "${matchedKeyword}": "${cellStr}"`);
        }
        
        // Check for percentage values (backward compatibility)
        let percent: number | null = null;
        if (cellStr.includes('%')) {
          const num = parseFloat(cellStr.replace('%', ''));
          if (!isNaN(num) && num >= 50 && num <= 200) {
            percent = num;
            console.log(`    📊 Found percentage: ${percent}%`);
          }
        } else {
          const num = parseFloat(cellStr);
          if (!isNaN(num) && num >= 50 && num <= 200) {
            percent = num;
            console.log(`    📊 Found numeric percentage: ${percent}`);
          }
        }
        
        if (percent !== null) {
          percentagesInRow.push(percent);
        }
        
        // Check for underlying dollar values (like $63,913)
        const cleanedValue = cellStr.replace(/[\$,\s]/g, '');
        const dollarValue = parseFloat(cleanedValue);
        if (!isNaN(dollarValue) && dollarValue > 10000 && dollarValue < 1000000) { // Reasonable range for values
          valuesInRow.push(dollarValue);
          console.log(`    💰 Found dollar value: $${dollarValue.toLocaleString()}`);
        }
      }
      
      console.log(`Row ${i} summary: ${scenariosInRow.length} scenarios, ${percentagesInRow.length} percentages, ${valuesInRow.length} dollar values`);
      console.log(`  Scenarios found:`, scenariosInRow);
      console.log(`  Percentages found:`, percentagesInRow);
      
      // If we found 3+ scenarios (text or percentages), this is likely our revenue header
      if (scenariosInRow.length >= 3) {
        revenueHeaderRow = i;
        revenueLabels = scenariosInRow;
        console.log(`✅ FOUND REVENUE SCENARIO LABELS at row ${i}:`, revenueLabels);
        
        // Look for underlying values in the next row
        if (i + 1 < jsonData.length) {
          const nextRow = jsonData[i + 1];
          console.log(`🔍 Checking next row ${i + 1} for underlying values:`, nextRow?.slice(0, 8));
          const nextRowValues = nextRow?.map((cell: any) => {
            const cellStr = String(cell || '').replace(/[\$,\s]/g, '');
            const val = parseFloat(cellStr);
            return !isNaN(val) && val > 10000 ? val : null;
          }).filter((v: any) => v !== null) as number[] || [];
          
          if (nextRowValues.length >= 3) {
            underlyingRevenueValues = nextRowValues;
            console.log(`✅ FOUND UNDERLYING VALUES:`, underlyingRevenueValues);
          }
        }
        break;
      } else if (percentagesInRow.length >= 3) {
        revenueHeaderRow = i;
        revenuePercentages = percentagesInRow;
        console.log(`✅ FOUND REVENUE PERCENTAGES at row ${i}:`, revenuePercentages);
        break;
      }
    }
    
    if (revenueHeaderRow === -1) {
      console.log('❌ Could not find revenue scenarios row');
      console.log('💡 DEBUGGING TIP: Make sure your scenarios contain words like "bearish", "bullish", "base" etc.');
      return null;
    }
    
    console.log(`\n🎯 FOUND REVENUE HEADER at row ${revenueHeaderRow}`);
    console.log('Revenue labels:', revenueLabels);
    console.log('Revenue percentages:', revenuePercentages);
    console.log('Underlying values:', underlyingRevenueValues);
    
    // Now look for data rows after the header
    const marginLabels: string[] = [];
    const marginPercentages: number[] = [];
    const matrixValues: number[][] = [];
    const rowPercentages: number[] = [];
    
    // Start searching from after the revenue header (skip underlying values row if present)
    const searchStartRow = revenueHeaderRow + (underlyingRevenueValues.length > 0 ? 2 : 1);
    console.log(`\n🔍 SEARCHING FOR MARGIN SCENARIOS starting from row ${searchStartRow}...`);
    
    for (let i = searchStartRow; i < Math.min(searchStartRow + 10, jsonData.length); i++) {
      const row = jsonData[i];
      if (!row || row.length === 0) continue;
      
      console.log(`\n📊 Analyzing data row ${i}:`, row.slice(0, 8).map(cell => `"${String(cell || '').trim()}"`));
      
      // Find margin scenario (text label or percentage in the first few columns)
      let marginLabel: string | null = null;
      let marginPercent: number | null = null;
      let marginCol = -1;
      
      for (let j = 0; j < Math.min(3, row.length); j++) {
        const cellStr = String(row[j] || '').trim();
        console.log(`  Checking cell [${i},${j}]: "${cellStr}"`);
        
        // Check for scenario text labels
        const scenarioKeywords = ['very bearish', 'bearish', 'base', 'bullish', 'very bullish'];
        const matchedKeyword = scenarioKeywords.find(keyword => cellStr.toLowerCase().includes(keyword));
        if (matchedKeyword) {
          marginLabel = cellStr;
          marginCol = j;
          console.log(`    🎯 FOUND MARGIN SCENARIO "${matchedKeyword}": "${marginLabel}" at column ${j}`);
          break;
        }
        
        // Fallback to percentage detection
        let percent: number | null = null;
        if (cellStr.includes('%')) {
          percent = parseFloat(cellStr.replace('%', ''));
        } else {
          const num = parseFloat(cellStr);
          if (!isNaN(num) && num >= 50 && num <= 200) {
            percent = num;
          }
        }
        
        if (percent !== null && percent >= 50 && percent <= 200) {
          marginPercent = percent;
          marginCol = j;
          console.log(`    📊 Found margin percentage: ${marginPercent}% at column ${marginCol}`);
          break;
        }
      }
      
      if (marginLabel === null && marginPercent === null) {
        console.log(`  ❌ No margin scenario found in row ${i}`);
        continue;
      }
      
      console.log(`  ✅ Found margin identifier: "${marginLabel || marginPercent}" at column ${marginCol}`);
      
      // Look for additional percentage (row percentage like 23%, 26%, etc.)
      let valueStartCol = marginCol + 1;
      
      // Check if there's another percentage column
      if (valueStartCol < row.length) {
        const nextCellStr = String(row[valueStartCol] || '').trim();
        if (nextCellStr.includes('%')) {
          const rowPercent = parseFloat(nextCellStr.replace('%', ''));
          if (!isNaN(rowPercent) && rowPercent >= 10 && rowPercent <= 50) {
            rowPercentages.push(rowPercent);
            valueStartCol++; // Skip this column
            console.log(`    📊 Found row percentage: ${rowPercent}%`);
          }
        }
      }
      
      // Extract dollar values (look for numbers that could be currency)
      const dollarValues: number[] = [];
      
      const expectedValueCount = revenueLabels.length > 0 ? revenueLabels.length : revenuePercentages.length;
      console.log(`  🔍 Looking for ${expectedValueCount} dollar values starting from column ${valueStartCol}`);
      
      for (let j = valueStartCol; j < Math.min(valueStartCol + expectedValueCount + 2, row.length); j++) {
        const cellStr = String(row[j] || '').trim();
        
        // Try to parse as currency/number
        const cleanedStr = cellStr.replace(/[\$,\s]/g, '');
        const num = parseFloat(cleanedStr);
        
        if (!isNaN(num) && num > 0) {
          dollarValues.push(num);
          console.log(`    💰 Found dollar value at column ${j}: $${num.toLocaleString()}`);
        }
      }
      
      console.log(`  📊 Row ${i}: margin="${marginLabel || marginPercent}", found ${dollarValues.length} dollar values`);
      
      // If we have scenario/percentage and sufficient dollar values
      if ((marginLabel || marginPercent) && dollarValues.length >= Math.min(3, expectedValueCount)) {
        if (marginLabel) {
          marginLabels.push(marginLabel);
        }
        if (marginPercent) {
          marginPercentages.push(marginPercent);
        }
        // Trim dollar values to match revenue scenarios length
        matrixValues.push(dollarValues.slice(0, expectedValueCount));
        console.log(`  ✅ Added data row: margin="${marginLabel || marginPercent}", values=[${dollarValues.slice(0, 3).join(', ')}...]`);
      } else {
        console.log(`  ❌ Insufficient data: need margin + ${Math.min(3, expectedValueCount)} values, got ${dollarValues.length} values`);
      }
    }
    
    // Validate we have a proper matrix
    const hasLabels = revenueLabels.length >= 3 && marginLabels.length >= 3;
    const hasPercentages = revenuePercentages.length >= 3 && marginPercentages.length >= 3;
    
    console.log('\n📋 FINAL VALIDATION:');
    console.log(`Revenue labels: ${revenueLabels.length} (${revenueLabels.join(', ')})`);
    console.log(`Revenue percentages: ${revenuePercentages.length} (${revenuePercentages.join(', ')})`);
    console.log(`Margin labels: ${marginLabels.length} (${marginLabels.join(', ')})`);
    console.log(`Margin percentages: ${marginPercentages.length} (${marginPercentages.join(', ')})`);
    console.log(`Matrix rows: ${matrixValues.length}`);
    console.log(`Has labels: ${hasLabels}, Has percentages: ${hasPercentages}`);
    
    if ((hasLabels || hasPercentages) && matrixValues.length >= 3) {
      const result: {
        revenue_percentages: number[];
        margin_percentages: number[];
        matrix_values: number[][];
        row_percentages?: number[];
        revenue_labels?: string[];
        margin_labels?: string[];
        underlying_revenue_values?: number[];
        current_market_value?: number;
      } = {
        revenue_percentages: revenuePercentages.length > 0 ? revenuePercentages : [],
        margin_percentages: marginPercentages.length > 0 ? marginPercentages : [],
        matrix_values: matrixValues
      };
      
      if (revenueLabels.length > 0) {
        result.revenue_labels = revenueLabels;
      }
      
      if (marginLabels.length > 0) {
        result.margin_labels = marginLabels;
      }
      
      if (underlyingRevenueValues.length > 0) {
        result.underlying_revenue_values = underlyingRevenueValues;
      }
      
      if (rowPercentages.length === matrixValues.length) {
        result.row_percentages = rowPercentages;
      }
      
      if (currentMarketValue !== undefined) {
        result.current_market_value = currentMarketValue;
      }
      
      console.log('🎉 DEDICATED SHEET PARSING SUCCESSFUL!');
      console.log('📊 Final result:', result);
      return result;
    } else {
      console.log(`❌ Invalid matrix from dedicated sheet:`);
      console.log(`  - Need: (labels OR percentages) AND 3+ matrix rows`);
      console.log(`  - Got: ${marginLabels.length || marginPercentages.length} margin rows, ${matrixValues.length} value rows, ${revenueLabels.length || revenuePercentages.length} revenue columns`);
      return null;
    }
    
  } catch (error) {
    console.error('❌ Error parsing dedicated sensitivity sheet:', error);
    return null;
  }
}

function extractSensitivityAnalysis(jsonData: any[][]): {
  revenue_percentages: number[];
  margin_percentages: number[];
  matrix_values: number[][];
  row_percentages?: number[];
  revenue_labels?: string[];
  margin_labels?: string[];
  underlying_revenue_values?: number[];
  current_market_value?: number;
} | null {
  console.log('🔍 SEARCHING FOR SENSITIVITY ANALYSIS TABLE...');
  
  // First, scan the entire sheet for the exact header text
  let revenueHeaderRow = -1;
  let dataStartRow = -1;
  
  for (let i = 0; i < jsonData.length; i++) {
    const row = jsonData[i];
    if (!row) continue;
    
    // Check each cell in the row for "Revenues at Terminal Value"
    for (let j = 0; j < row.length; j++) {
      const cellText = String(row[j] || '').trim().toLowerCase();
      if (cellText.includes('revenues') && cellText.includes('terminal') && cellText.includes('value')) {
        console.log(`🎯 FOUND "Revenues at Terminal Value" at row ${i}, col ${j}: "${row[j]}"`);
        revenueHeaderRow = i;
        
        // Look for the percentage header row (should be next row or couple rows down)
        for (let k = i; k <= i + 3 && k < jsonData.length; k++) {
          const headerRow = jsonData[k];
          if (!headerRow) continue;
          
          const percentages = headerRow.slice(1, 7).map(cell => {
            const cellStr = String(cell || '').trim();
            if (cellStr.includes('%')) {
              const num = parseFloat(cellStr.replace('%', ''));
              return !isNaN(num) && num >= 70 && num <= 130 ? num : null; // More specific range for terminal value %
            }
            const num = parseFloat(cellStr);
            return !isNaN(num) && num >= 70 && num <= 130 ? num : null;
          }).filter(n => n !== null);
          
          if (percentages.length >= 4) { // Need at least 4 revenue percentages
            console.log(`✅ FOUND REVENUE PERCENTAGES at row ${k}:`, percentages);
            dataStartRow = k + 1; // Data starts after percentage header
            break;
          }
        }
        break;
      }
    }
    
    if (revenueHeaderRow !== -1 && dataStartRow !== -1) break;
  }
  
  if (revenueHeaderRow === -1 || dataStartRow === -1) {
    console.log('❌ Could not find "Revenues at Terminal Value" header or percentage row');
    console.log('🔍 Trying alternative search for sensitivity table...');
    
    // Fallback: look for rows with "Operating Margin" text AND percentage values
    for (let i = 0; i < jsonData.length - 3; i++) {
      const row = jsonData[i];
      if (!row) continue;
      
      // Check if any cell contains "operating" and "margin"
      const hasOperatingMargin = row.some(cell => {
        const cellText = String(cell || '').toLowerCase();
        return cellText.includes('operating') && cellText.includes('margin');
      });
      
      if (hasOperatingMargin) {
        console.log(`🎯 FOUND "Operating Margin" text at row ${i}`);
        console.log('🔍 Full row:', row);
        
        // Look for percentage headers in nearby rows
        for (let k = Math.max(0, i - 2); k <= i + 2 && k < jsonData.length; k++) {
          const result = parseSensitivityMatrix(jsonData, k);
          if (result) {
            console.log('✅ SUCCESSFULLY PARSED SENSITIVITY MATRIX:', result);
            return result;
          }
        }
      }
    }
    
    console.log('❌ NO SENSITIVITY ANALYSIS TABLE FOUND');
    return null;
  }
  
  console.log(`✅ Starting matrix parsing from data row ${dataStartRow}`);
  const result = parseSensitivityMatrix(jsonData, dataStartRow - 1); // Pass header row
  
  if (result) {
    console.log('✅ SUCCESSFULLY PARSED SENSITIVITY MATRIX:', result);
    return result;
  }
  
  console.log('❌ NO SENSITIVITY ANALYSIS TABLE FOUND');
  return null;
}

function parseSensitivityMatrix(jsonData: any[][], startRow: number): {
  revenue_percentages: number[];
  margin_percentages: number[];
  matrix_values: number[][];
  row_percentages?: number[];
  revenue_labels?: string[];
  margin_labels?: string[];
  underlying_revenue_values?: number[];
  current_market_value?: number;
} | null {
  console.log(`🔧 PARSING SENSITIVITY MATRIX starting at row ${startRow}`);
  
  try {
    // Look for the revenue percentages header row (could be current row or next few rows)
    let headerRow = -1;
    let revenuePercentages: number[] = [];
    
    for (let offset = 0; offset <= 3; offset++) {
      const rowIndex = startRow + offset;
      if (rowIndex >= jsonData.length) break;
      
      const row = jsonData[rowIndex];
      if (!row) continue;
      
      // Extract percentages from this row (skip first column which might be a label)
      const percentages = row.slice(1, 7).map(cell => {
        const cellStr = String(cell || '').trim();
        if (cellStr.includes('%')) {
          const num = parseFloat(cellStr.replace('%', ''));
          return !isNaN(num) && num > 0 && num <= 200 ? num : null;
        }
        // Also try parsing raw numbers that might be percentages (like 80, 90, 100, 110, 120)
        const num = parseFloat(cellStr);
        return !isNaN(num) && num >= 50 && num <= 200 ? num : null;
      }).filter(n => n !== null) as number[];
      
      console.log(`Row ${rowIndex} percentages:`, percentages);
      
      if (percentages.length >= 3) {
        headerRow = rowIndex;
        revenuePercentages = percentages;
        console.log(`✅ FOUND REVENUE PERCENTAGES at row ${rowIndex}:`, revenuePercentages);
        break;
      }
    }
    
    if (headerRow === -1 || revenuePercentages.length === 0) {
      console.log('❌ Could not find revenue percentages header');
      return null;
    }
    
    // Now look for the data rows with margin percentages and values
    const marginPercentages: number[] = [];
    const matrixValues: number[][] = [];
    const rowPercentages: number[] = [];
    
    // Look for data rows starting after the header
    for (let i = headerRow + 1; i < Math.min(headerRow + 10, jsonData.length); i++) {
      const row = jsonData[i];
      if (!row || row.length === 0) continue;
      
      console.log(`🔍 Analyzing row ${i}:`, row.slice(0, 8)); // Show first 8 cells for debugging
      
      // Look for margin percentage in the first few columns
      let marginPercent: number | null = null;
      let marginColumnIndex = -1;
      
      // Check first 3 columns for a percentage that looks like a margin percentage (70-130%)
      for (let col = 0; col <= 2; col++) {
        const cellStr = String(row[col] || '').trim();
        let percent: number | null = null;
        
        if (cellStr.includes('%')) {
          percent = parseFloat(cellStr.replace('%', ''));
        } else {
          const num = parseFloat(cellStr);
          if (!isNaN(num) && num >= 70 && num <= 130) {
            percent = num;
          }
        }
        
        if (percent !== null && percent >= 70 && percent <= 130) {
          marginPercent = percent;
          marginColumnIndex = col;
          console.log(`🎯 Found margin percentage ${percent}% in column ${col}`);
          break;
        }
      }
      
      // If no margin percentage found, skip this row
      if (marginPercent === null) {
        console.log(`❌ No margin percentage found in row ${i}`);
        continue;
      }
      
      // Extract dollar values starting from after the margin percentage column
      // Look for the values that correspond to our revenue percentages
      let valueStartCol = marginColumnIndex + 1;
      
      // Skip any additional percentage columns (like the 23%, 26%, etc.)
      while (valueStartCol < row.length) {
        const cellStr = String(row[valueStartCol] || '').trim();
        if (cellStr.includes('%') && !cellStr.includes('$')) {
          // This might be the row percentage column (23%, 26%, etc.)
          const rowPercent = parseFloat(cellStr.replace('%', ''));
          if (!isNaN(rowPercent) && rowPercent >= 10 && rowPercent <= 50) {
            rowPercentages.push(rowPercent);
            console.log(`📊 Found row percentage: ${rowPercent}%`);
          }
          valueStartCol++; // Skip this percentage column
        } else {
          break; // Start looking for dollar values here
        }
      }
      
      // Extract dollar values
      const dollarValues = row.slice(valueStartCol, valueStartCol + revenuePercentages.length).map(cell => {
        const cellStr = String(cell || '').replace(/[\$,\s]/g, '');
        const num = parseFloat(cellStr);
        return !isNaN(num) && num > 0 ? num : null;
      }).filter(n => n !== null) as number[];
      
      console.log(`Row ${i}: marginPercent=${marginPercent}%, dollarValues=${dollarValues.length} values, startCol=${valueStartCol}`);
      
      // If we have both a margin percentage and dollar values, this is a data row
      if (marginPercent && dollarValues.length >= 3) {
        marginPercentages.push(marginPercent);
        matrixValues.push(dollarValues);
        
        console.log(`✅ Added data row: margin=${marginPercent}%, values=[${dollarValues.slice(0,3).join(', ')}...]`);
      } else {
        console.log(`❌ Insufficient data for row ${i}: margin=${marginPercent}, values=${dollarValues.length}`);
      }
    }
    
    // Validate we have a proper matrix
    if (marginPercentages.length >= 3 && matrixValues.length >= 3 && 
        matrixValues.every(row => row.length >= 3)) {
      
      const result: {
        revenue_percentages: number[];
        margin_percentages: number[];
        matrix_values: number[][];
        row_percentages?: number[];
        revenue_labels?: string[];
        margin_labels?: string[];
        underlying_revenue_values?: number[];
        current_market_value?: number;
      } = {
        revenue_percentages: revenuePercentages,
        margin_percentages: marginPercentages,
        matrix_values: matrixValues
      };
      
      if (rowPercentages.length > 0) {
        result.row_percentages = rowPercentages;
      }
      
      console.log('🎉 SENSITIVITY MATRIX PARSING SUCCESSFUL:', result);
      return result;
    } else {
      console.log(`❌ Invalid matrix dimensions: ${marginPercentages.length}x${matrixValues[0]?.length || 0}`);
      return null;
    }
    
  } catch (error) {
    console.error('Error parsing sensitivity matrix:', error);
    return null;
  }
}

function extractNumbersFromRow(row: any[]): (number | null)[] {
  console.log('🔢 EXTRACTING NUMBERS FROM ROW:', row);
  
  return row.map((cell, index) => {
    console.log(`  Cell [${index}]: "${cell}" (type: ${typeof cell})`);
    
    // Handle empty cells
    if (cell === '' || cell === null || cell === undefined) {
      console.log(`    → null (empty)`);
      return null;
    }
    
    if (typeof cell === 'number') {
      console.log(`    → ${cell} (number)`);
      return cell;
    }
    
    if (typeof cell === 'string') {
      // Debug for cost of capital
      if (cell.includes('7.32')) {
        console.log(`    🎯 Processing cost of capital cell [${index}]:`, cell);
      }
      
      // Check if it's a percentage
      const isPercentage = cell.includes('%');
      
      // Remove common formatting
      const cleaned = cell.replace(/[\$,\s%()]/g, '');
      console.log(`    Cleaned: "${cleaned}"`);
      
      if (cleaned === '') {
        console.log(`    → null (empty after cleaning)`);
        return null;
      }
      
      let num = parseFloat(cleaned);
      if (isNaN(num)) {
        console.log(`    → null (NaN after parsing)`);
        return null;
      }
      
      // Convert percentage to decimal
      if (isPercentage && num > 1) {
        num = num / 100;
        console.log(`    → ${num} (converted percentage ${cell} to decimal)`);
      } else {
        console.log(`    → ${num} (parsed number)`);
      }
      
      return num;
    }
    
    console.log(`    → null (unknown type)`);
    return null;
  });
} 