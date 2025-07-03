import React from 'react';

interface DCFSummaryData {
  id?: string;
  user_id: string;
  submission_id?: string;
  company_name: string;
  
  // Assumptions and explanations
  revenue_assumptions: string;
  margin_assumptions: string;
  growth_assumptions: string;
  valuation_assumptions: string;
  
  // Financial data for 12 columns: base year + 10 years + terminal year
  revenue_growth_rate: (number | null)[];
  revenues: (number | null)[];
  ebit_operating_margin: (number | null)[];
  ebit_operating_income: (number | null)[];
  tax_rate: (number | null)[];
  ebit_after_tax: (number | null)[];
  reinvestment: (number | null)[];
  fcff: (number | null)[];
  nol: (number | null)[];
  cost_of_capital: (number | null)[];
  cumulated_discount_factor: (number | null)[];
  pv_fcff: (number | null)[];
  
  // Valuation metrics
  discount_rate: number;
  terminal_growth_rate: number;
  terminal_value: number;
  enterprise_value: number;
  net_debt: number;
  equity_value: number;
  shares_outstanding: number;
  price_per_share: number;
  
  // Additional valuation breakdown metrics
  terminal_cash_flow: number;
  terminal_cost_of_capital: number;
  pv_terminal_value: number;
  pv_cf_next_10_years: number;
  sum_of_pv: number;
  probability_of_failure: number;
  proceeds_if_firm_fails: number;
  value_of_operating_assets: number;
  debt: number;
  minority_interests: number;
  cash: number;
  non_operating_assets: number;
  value_of_options: number;
  value_of_equity_in_common_stock: number;
  number_of_shares: number;
  estimated_value_per_share: number;
  current_price: number;
  price_as_percent_of_value: number;
  
  // Implied variables table
  sales_to_capital_ratio: (number | null)[];
  invested_capital: (number | null)[];
  roic: (number | null)[];
  
  // Sensitivity analysis table
  sensitivity_analysis?: {
    revenue_percentages: number[];      // [80, 90, 100, 110, 120] - backward compatibility
    margin_percentages: number[];       // [80, 90, 100, 110, 120] - backward compatibility
    matrix_values: number[][];          // 5x5 matrix of dollar values
    row_percentages?: number[];         // [23, 26, 29, 32, 35] - left side %
    // New fields for text-based scenarios
    revenue_labels?: string[];          // ["Very Bearish", "Bearish", "Base", "Bullish", "Very Bullish"]
    margin_labels?: string[];           // ["Very Bearish", "Bearish", "Base", "Bullish", "Very Bullish"]
    underlying_revenue_values?: number[]; // [$63,913, $71,902, $79,891, $87,880, $95,869]
    current_market_value?: number;      // Current market value from Excel
    // Text descriptions for scenarios
    revenue_descriptions?: string[];    // Text descriptions for each revenue scenario
    margin_descriptions?: string[];     // Text descriptions for each margin scenario
  } | null;
  
  created_at?: string;
  updated_at?: string;
}

interface DCFDisplayForThesisProps {
  dcfData: DCFSummaryData;
  className?: string;
}

export const DCFDisplayForThesis: React.FC<DCFDisplayForThesisProps> = ({ 
  dcfData, 
  className = "" 
}) => {
  const years = ['Base Year', 'Year 1', 'Year 2', 'Year 3', 'Year 4', 'Year 5', 
                'Year 6', 'Year 7', 'Year 8', 'Year 9', 'Year 10', 'Terminal Year'];

  // Format cell values with compact formatting for smaller columns
  const formatCellValue = (value: number | null, isPercentage: boolean = false) => {
    if (value === null || value === undefined) return '-';
    
    if (isPercentage) {
      return (value * 100).toFixed(2);
    } else {
      // Keep the same scaling logic but use "B" suffix for all
      if (Math.abs(value) >= 1000000000) {
        return (value / 1000000000).toFixed(2) + 'B';
      } else if (Math.abs(value) >= 1000000) {
        return (value / 1000000).toFixed(2) + 'B';
      } else if (Math.abs(value) >= 1000) {
        return (value / 1000).toFixed(2) + 'B';
      } else {
        return value.toFixed(2) + 'B';
      }
    }
  };

  const formatDollarValue = (value: number | null) => {
    if (value === null || value === undefined) return '-';
    return '$' + value.toLocaleString('en-US', {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2
    });
  };

  const dataRows = [
    { key: 'revenue_growth_rate', label: 'Revenue growth rate', color: 'bg-blue-50', isPercentage: true },
    { key: 'revenues', label: 'Revenues', color: 'bg-blue-50', isDollar: true },
    { key: 'ebit_operating_margin', label: 'EBIT (Operating) margin', color: 'bg-green-50', isPercentage: true },
    { key: 'ebit_operating_income', label: 'EBIT (Operating income)', color: 'bg-green-50', isDollar: true },
    { key: 'tax_rate', label: 'Tax rate', color: 'bg-yellow-50', isPercentage: true },
    { key: 'ebit_after_tax', label: 'EBIT(1-t)', color: 'bg-yellow-50', isDollar: true },
    { key: 'reinvestment', label: '- Reinvestment', color: 'bg-orange-50', isDollar: true },
    { key: 'fcff', label: 'FCFF', color: 'bg-purple-50', isDollar: true },
    { key: 'nol', label: 'NOL', color: 'bg-gray-50', isDollar: true },
    { key: 'cost_of_capital', label: 'Cost of capital', color: 'bg-red-50', isPercentage: true },
    { key: 'cumulated_discount_factor', label: 'Cumulated discount factor', color: 'bg-red-50' },
    { key: 'pv_fcff', label: 'PV(FCFF)', color: 'bg-purple-50', isDollar: true },
  ];

  const valuationBreakdownRows = [
    { key: 'pv_cf_next_10_years', label: 'PV (CF over next 10 years)', color: 'bg-green-50' },
    { key: 'pv_terminal_value', label: 'PV(Terminal value)', color: 'bg-green-50' },
    { key: 'sum_of_pv', label: 'Sum of PV', color: 'bg-green-50' },
    { key: 'value_of_operating_assets', label: 'Value of operating assets', color: 'bg-orange-50' },
    { key: 'debt', label: '- Debt', color: 'bg-red-50' },
    { key: 'cash', label: '+ Cash', color: 'bg-emerald-50' },
    { key: 'equity_value', label: 'Value of equity', color: 'bg-purple-50' },
    { key: 'estimated_value_per_share', label: 'Estimated value /share', color: 'bg-indigo-50' },
    { key: 'current_price', label: 'Current price', color: 'bg-pink-50' },
    { key: 'price_as_percent_of_value', label: 'Price as % of value', color: 'bg-pink-50', isPercentage: true },
  ];

  return (
    <div className={`space-y-6 ${className}`}>
      {/* DCF Header */}
      <div className="bg-gradient-to-r from-blue-50 to-indigo-50 p-4 rounded-lg border border-blue-200">
        <div className="flex justify-between items-center">
          <div>
            <h3 className="text-lg font-bold text-blue-900">{dcfData.company_name} - DCF Analysis</h3>
            <p className="text-sm text-blue-700 mt-1">
              Target Price: {formatDollarValue(dcfData.estimated_value_per_share)} | 
              Current Price: {formatDollarValue(dcfData.current_price)} | 
              Upside: {dcfData.estimated_value_per_share && dcfData.current_price ? 
                ((dcfData.estimated_value_per_share - dcfData.current_price) / dcfData.current_price * 100).toFixed(1) + '%' : 
                'N/A'
              }
            </p>
          </div>
          <div className="text-right">
            <p className="text-xs text-gray-500">Updated: {dcfData.updated_at ? new Date(dcfData.updated_at).toLocaleDateString() : 'N/A'}</p>
          </div>
        </div>
      </div>

           {/* Financial Projections - Condensed Version */}
           <div className="bg-white rounded-lg shadow-sm border overflow-hidden">
        <div className="bg-gray-50 px-4 py-3 border-b">
          <h4 className="text-md font-semibold text-gray-900">Financial Projections</h4>
          <p className="text-sm text-gray-600 mt-1">Complete financial metrics from your DCF model</p>
        </div>
        
        <div className="overflow-x-auto">
          <table className="w-full border-collapse text-xs">
            <thead>
              <tr className="bg-gray-100">
                <th className="px-2 py-2 text-left font-semibold text-xs text-gray-900 border-r border-gray-300">
                  Metric
                </th>
                <th className="px-1 py-2 text-center font-semibold text-xs text-gray-900 border-r border-gray-300 ">
                  Base
                </th>
                <th className="px-1 py-2 text-center font-semibold text-xs text-gray-900 border-r border-gray-300 ">
                  Y1
                </th>
                <th className="px-1 py-2 text-center font-semibold text-xs text-gray-900 border-r border-gray-300 ">
                  Y3
                </th>
                <th className="px-1 py-2 text-center font-semibold text-xs text-gray-900 border-r border-gray-300 ">
                  Y5
                </th>
                <th className="px-1 py-2 text-center font-semibold text-xs text-gray-900 border-r border-gray-300 ">
                  Y6
                </th>
                <th className="px-1 py-2 text-center font-semibold text-xs text-gray-900 border-r border-gray-300 ">
                  Y7
                </th>
                <th className="px-1 py-2 text-center font-semibold text-xs text-gray-900 border-r border-gray-300 ">
                  Y8
                </th>
                <th className="px-1 py-2 text-center font-semibold text-xs text-gray-900 border-r border-gray-300 ">
                  Y9
                </th>
                <th className="px-1 py-2 text-center font-semibold text-xs text-gray-900 border-r border-gray-300 ">
                  Y10
                </th>
                <th className="px-1 py-2 text-center font-semibold text-xs text-gray-900 border-r border-gray-300 ">
                  Term
                </th>
              </tr>
            </thead>
            <tbody>
              {dataRows.map((row) => { // Show all financial projection metrics
                const values = dcfData[row.key as keyof DCFSummaryData] as (number | null)[];
                const selectedYears = [0, 1, 3, 5, 6, 7, 8, 9, 10, 11]; // Base, Y1, Y3, Y5, Y6, Y7, Y8, Y9, Y10, Terminal
                
                                  return (
                    <tr key={row.key} className="hover:bg-gray-50">
                      <td className={`px-2 py-1 font-medium text-xs border-r border-b border-gray-300 ${row.color}`}>
                        {row.label}
                      </td>
                      {selectedYears.map((yearIndex) => {
                        const value = values[yearIndex];
                        
                        return (
                          <td key={yearIndex} className="border-r border-b border-gray-300 p-0 text-xs hover:bg-gray-50">
                            <div className="w-full py-1 px-1 text-center text-xs">
                              {value === null || value === undefined ? (
                                <span className="text-gray-400">-</span>
                              ) : (
                                <span className="text-gray-900">
                                  {row.isDollar && '$'}
                                  {formatCellValue(value, row.isPercentage || false).replace('%', '')}
                                  {row.isPercentage && '%'}
                                </span>
                              )}
                            </div>
                          </td>
                        );
                      })}
                    </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* Implied Variables Table */}
      <div className="bg-white rounded-lg shadow-sm border overflow-hidden">
        <div className="bg-gray-50 px-4 py-3 border-b">
          <h4 className="text-md font-semibold text-gray-900">Implied Variables</h4>
          <p className="text-sm text-gray-600 mt-1">Key operational metrics derived from your projections</p>
        </div>
        
        <div className="overflow-x-auto">
          <table className="w-full border-collapse text-xs">
            <thead>
              <tr className="bg-gray-100">
                <th className="px-2 py-2 text-left font-semibold text-xs text-gray-900 border-r border-gray-300 min-w-[120px]">
                  Metric
                </th>
                <th className="px-1 py-2 text-center font-semibold text-xs text-gray-900 border-r border-gray-300 w-12">
                  Base
                </th>
                <th className="px-1 py-2 text-center font-semibold text-xs text-gray-900 border-r border-gray-300 w-12">
                  Y1
                </th>
                <th className="px-1 py-2 text-center font-semibold text-xs text-gray-900 border-r border-gray-300 w-12">
                  Y3
                </th>
                <th className="px-1 py-2 text-center font-semibold text-xs text-gray-900 border-r border-gray-300 w-12">
                  Y5
                </th>
                <th className="px-1 py-2 text-center font-semibold text-xs text-gray-900 border-r border-gray-300 w-12">
                  Y6
                </th>
                <th className="px-1 py-2 text-center font-semibold text-xs text-gray-900 border-r border-gray-300 w-12">
                  Y7
                </th>
                <th className="px-1 py-2 text-center font-semibold text-xs text-gray-900 border-r border-gray-300 w-12">
                  Y8
                </th>
                <th className="px-1 py-2 text-center font-semibold text-xs text-gray-900 border-r border-gray-300 w-12">
                  Y9
                </th>
                <th className="px-1 py-2 text-center font-semibold text-xs text-gray-900 border-r border-gray-300 w-12">
                  Y10
                </th>
                <th className="px-1 py-2 text-center font-semibold text-xs text-gray-900 border-r border-gray-300 w-14">
                  Term
                </th>
              </tr>
            </thead>
            <tbody>
              {[
                { key: 'sales_to_capital_ratio', label: 'Sales to capital ratio', color: 'bg-blue-50' },
                { key: 'invested_capital', label: 'Invested capital', color: 'bg-green-50', isDollar: true },
                { key: 'roic', label: 'ROIC', color: 'bg-purple-50', isPercentage: true }
              ].map((row) => {
                const values = dcfData[row.key as keyof DCFSummaryData] as (number | null)[];
                const selectedYears = [0, 1, 3, 5, 6, 7, 8, 9, 10, 11]; // Base, Y1, Y3, Y5, Y6, Y7, Y8, Y9, Y10, Terminal
                
                return (
                  <tr key={row.key} className="hover:bg-gray-50">
                    <td className={`px-2 py-1 font-medium text-xs border-r border-b border-gray-300 ${row.color}`}>
                      {row.label}
                    </td>
                    {selectedYears.map((yearIndex) => {
                      const value = values[yearIndex];
                      
                      return (
                        <td key={yearIndex} className="border-r border-b border-gray-300 p-0 text-xs hover:bg-gray-50">
                          <div className="w-full py-1 px-1 text-center text-xs">
                            {value === null || value === undefined ? (
                              <span className="text-gray-400">-</span>
                            ) : (
                              <span className="text-gray-900">
                                {row.isDollar && '$'}
                                {formatCellValue(value, row.isPercentage || false)}
                                {row.isPercentage && '%'}
                              </span>
                            )}
                          </div>
                        </td>
                      );
                    })}
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* Key Valuation Results and Assumptions - Side by Side */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Key Valuation Metrics - Left Side */}
        <div className="bg-white rounded-lg shadow-sm border overflow-hidden">
          <div className="bg-gray-50 px-4 py-3 border-b">
            <h4 className="text-md font-semibold text-gray-900">Key Valuation Results</h4>
          </div>
          
          <div className="overflow-x-auto">
            <table className="w-full border-collapse">
              <thead>
                <tr className="bg-gray-100">
                  <th className="px-4 py-2 text-left font-semibold text-sm text-gray-900 border-r border-gray-300 min-w-[200px]">
                    Metric
                  </th>
                  <th className="px-3 py-2 text-center font-semibold text-sm text-gray-900 border-r border-gray-300 w-32">
                    Value
                  </th>
                </tr>
              </thead>
              <tbody>
                {valuationBreakdownRows.map((row) => {
                  const value = dcfData[row.key as keyof DCFSummaryData] as number;
                  
                  return (
                    <tr key={row.key} className="hover:bg-gray-50">
                      <td className={`px-4 py-2 font-medium text-sm border-r border-b border-gray-300 ${row.color}`}>
                        {row.label}
                      </td>
                      <td className="border-r border-b border-gray-300 p-0 text-sm hover:bg-gray-50">
                        <div className="w-full py-2 text-center text-sm">
                          <span className="text-gray-900">
                            {row.isPercentage ? 
                              formatCellValue(value, true) : 
                              formatDollarValue(value)
                            }
                          </span>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>

        {/* Key Assumptions - Right Side (Stacked) */}
        <div className="space-y-4">
          <div className="bg-white rounded-lg shadow-sm border p-4">
            <h4 className="text-md font-semibold text-gray-900 mb-3">Revenue Assumptions</h4>
            <p className="text-sm text-gray-700 whitespace-pre-line">
              {dcfData.revenue_assumptions || 'No revenue assumptions provided.'}
            </p>
          </div>
          
          <div className="bg-white rounded-lg shadow-sm border p-4">
            <h4 className="text-md font-semibold text-gray-900 mb-3">Margin Assumptions</h4>
            <p className="text-sm text-gray-700 whitespace-pre-line">
              {dcfData.margin_assumptions || 'No margin assumptions provided.'}
            </p>
          </div>

          <div className="bg-white rounded-lg shadow-sm border p-4">
            <h4 className="text-md font-semibold text-gray-900 mb-3">Growth Assumptions</h4>
            <p className="text-sm text-gray-700 whitespace-pre-line">
              {dcfData.growth_assumptions || 'No growth assumptions provided.'}
            </p>
          </div>
          
          <div className="bg-white rounded-lg shadow-sm border p-4">
            <h4 className="text-md font-semibold text-gray-900 mb-3">Valuation Assumptions</h4>
            <p className="text-sm text-gray-700 whitespace-pre-line">
              {dcfData.valuation_assumptions || 'No valuation assumptions provided.'}
            </p>
          </div>
        </div>
      </div>

      {/* Sensitivity Analysis Table */}
      {dcfData.sensitivity_analysis && (
        <div className="bg-white rounded-lg shadow-sm border overflow-hidden">
          <div className="bg-gray-50 px-6 py-4 border-b flex justify-between items-center">
            <div>
              <h3 className="text-lg font-semibold text-gray-900">Sensitivity Analysis</h3>
              <p className="text-sm text-gray-600 mt-1">
                Valuation sensitivity to changes in terminal revenues and operating margins
              </p>
            </div>
            {dcfData.sensitivity_analysis?.current_market_value && (
              <div className="text-right">
                <p className="text-sm font-semibold text-gray-900">
                  Current Market Value at Valuation: ${dcfData.sensitivity_analysis.current_market_value.toLocaleString('en-US', {
                    minimumFractionDigits: 2,
                    maximumFractionDigits: 2
                  })}
                </p>
              </div>
            )}
          </div>
          
          <div className="overflow-x-auto">
            <table className="w-full border-collapse">
              <thead>
                {/* Row 1: Main headers */}
                <tr className="bg-gray-100">
                  <th className="px-1 py-3 text-center font-semibold text-sm text-gray-900 border-r border-gray-300 w-12">
                    
                  </th>
                  <th className="px-2 py-3 text-center font-semibold text-sm text-gray-900 border-r border-gray-300 w-32">
                    
                  </th>
                  <th className="px-1 py-3 text-center font-semibold text-sm text-gray-900 border-r border-gray-300 w-12">
                    
                  </th>
                  <th colSpan={(dcfData.sensitivity_analysis?.revenue_labels || dcfData.sensitivity_analysis?.revenue_percentages || []).length} 
                      className="px-4 py-2 text-center font-semibold text-sm text-gray-900 border-r border-gray-300 bg-blue-100">
                    Revenues at Terminal Value
                  </th>
                </tr>
                
                {/* Row 2: Scenario labels with embedded text boxes */}
                <tr className="bg-gray-50">
                  <th className="px-1 py-3 text-center font-semibold text-xs text-gray-700 border-r border-gray-300 w-12">
                    
                  </th>
                  <th className="px-2 py-3 text-center font-semibold text-xs text-gray-700 border-r border-gray-300 w-32">
                    
                  </th>
                  <th className="px-1 py-3 text-center font-semibold text-xs text-gray-700 border-r border-gray-300 w-12">
                    
                  </th>
                  {(dcfData.sensitivity_analysis?.revenue_labels || dcfData.sensitivity_analysis?.revenue_percentages || []).map((label, index) => (
                    <th key={index} className="px-1 py-3 text-center font-semibold text-sm bg-blue-50 text-gray-700 border-r border-gray-300 w-32">
                      <div className="mb-1">{dcfData.sensitivity_analysis?.revenue_labels ? label : `${label}%`}</div>
                    </th>
                  ))}
                </tr>
                
                {/* Row 3: Revenue dollar amounts */}
                <tr className="bg-gray-25">
                  <th className="px-1 py-2 text-center font-semibold text-xs text-gray-700 border-r border-gray-300 w-12">
                    &nbsp;
                  </th>
                  <th className="px-2 py-2 text-center font-semibold text-xs text-gray-700 border-r border-gray-300 w-32">
                    &nbsp;
                  </th>
                  <th className="px-1 py-2 text-center font-semibold text-xs text-gray-700 border-r border-gray-300 w-12">
                    &nbsp;
                  </th>
                  {(dcfData.sensitivity_analysis?.underlying_revenue_values || []).map((value, index) => (
                    <th key={index} className="px-1 py-2 text-center font-semibold text-xs text-gray-600 border-r border-gray-300 w-32">
                      ${value?.toLocaleString() || 'N/A'}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {(dcfData.sensitivity_analysis?.margin_labels || dcfData.sensitivity_analysis?.margin_percentages || []).map((marginLabel, rowIndex) => (
                  <tr key={rowIndex} className="hover:bg-gray-50">
                    {rowIndex === 0 && (
                      <td 
                        rowSpan={(dcfData.sensitivity_analysis?.margin_labels || dcfData.sensitivity_analysis?.margin_percentages || []).length}
                        className="px-1 py-1 font-semibold text-xs text-center border-r border-b border-gray-300 bg-orange-100 align-middle w-12"
                        style={{ writingMode: 'vertical-rl', textOrientation: 'mixed' }}
                      >
                        <div className="transform rotate-180">
                          Operating Margin at Terminal Value
                        </div>
                      </td>
                    )}
                    <td className="px-2 py-3 font-semibold text-sm text-center border-r border-b border-gray-300 bg-orange-50 w-32">
                      <div className="mb-1">{dcfData.sensitivity_analysis?.margin_labels ? marginLabel : `${marginLabel}%`}</div>
                    </td>
                    <td className="px-1 py-3 font-semibold text-sm text-center border-r border-b border-gray-300 bg-orange-25 w-12">
                      {dcfData.sensitivity_analysis?.row_percentages?.[rowIndex] && (
                        <div className="text-xs text-gray-600">
                          {dcfData.sensitivity_analysis.row_percentages[rowIndex]}%
                        </div>
                      )}
                    </td>
                    {dcfData.sensitivity_analysis?.matrix_values[rowIndex]?.map((value, colIndex) => {
                      // Determine cell background color based on comparison to current market value
                      const currentMarketValue = dcfData.sensitivity_analysis?.current_market_value;
                      const matrixSize = dcfData.sensitivity_analysis?.matrix_values.length || 0;
                      const middleIndex = Math.floor(matrixSize / 2);
                      
                      let cellColor = 'bg-white';
                      
                      // Special highlighting for base/base case (middle cell)
                      if (rowIndex === middleIndex && colIndex === middleIndex) {
                        cellColor = 'bg-blue-50'; // Base/base case - light blue
                      } else if (currentMarketValue !== undefined) {
                        if (value < currentMarketValue) {
                          cellColor = 'bg-red-50'; // Below current market value - soft red
                        } else {
                          cellColor = 'bg-green-100'; // Above current market value - soft green
                        }
                      }
                     
                     return (
                       <td key={colIndex} className={`border-r border-b border-gray-300 p-0 text-sm hover:bg-gray-50 ${cellColor} w-32`}>
                         <div className="w-full py-3 px-2 text-center text-sm">
                           <span className="text-gray-900 font-medium">
                             ${value.toLocaleString('en-US', {
                               minimumFractionDigits: 2,
                               maximumFractionDigits: 2
                             })}
                           </span>
                         </div>
                       </td>
                     );
                   }) || []}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Scenario Descriptions Table */}
      {dcfData.sensitivity_analysis && (dcfData.sensitivity_analysis.revenue_descriptions?.some(desc => desc) || dcfData.sensitivity_analysis.margin_descriptions?.some(desc => desc)) && (
        <div className="bg-white rounded-lg shadow-sm border overflow-hidden">
          <div className="bg-gray-50 px-6 py-4 border-b">
            <h3 className="text-lg font-semibold text-gray-900">Scenario Descriptions</h3>
            <p className="text-sm text-gray-600 mt-1">
              Detailed explanations for each revenue and margin scenario
            </p>
          </div>
          
          <div className="overflow-x-auto">
            <table className="w-full border-collapse">
              <thead>
                <tr className="bg-gray-100">
                  <th className="px-4 py-3 text-left font-semibold text-sm text-gray-900 border-r border-gray-300 w-40">
                    Scenario Type
                  </th>
                  {(dcfData.sensitivity_analysis?.revenue_labels || ['Very Bearish', 'Bearish', 'Base', 'Bullish', 'Very Bullish']).map((label, index) => (
                    <th key={index} className="px-4 py-3 text-center font-semibold text-sm text-gray-900 border-r border-gray-300">
                      {label}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {/* Revenue Row */}
                <tr className="hover:bg-gray-50">
                  <td className="px-4 py-4 font-semibold text-sm border-r border-b border-gray-300 bg-blue-50">
                    Revenue Scenarios
                  </td>
                  {(dcfData.sensitivity_analysis?.revenue_descriptions || []).map((description, index) => (
                    <td key={index} className="px-4 py-4 text-sm border-r border-b border-gray-300 align-top">
                      <div className="min-h-[40px] text-gray-700">
                        {description || <span className="text-gray-400 italic">No description</span>}
                      </div>
                    </td>
                  ))}
                  {/* Fill in empty cells if descriptions array is shorter than labels */}
                  {Array.from({ 
                    length: Math.max(0, (dcfData.sensitivity_analysis?.revenue_labels?.length || 5) - (dcfData.sensitivity_analysis?.revenue_descriptions?.length || 0))
                  }).map((_, index) => (
                    <td key={`empty-revenue-${index}`} className="px-4 py-4 text-sm border-r border-b border-gray-300 align-top">
                      <div className="min-h-[40px] text-gray-400 italic">No description</div>
                    </td>
                  ))}
                </tr>
                
                {/* Operating Margin Row */}
                <tr className="hover:bg-gray-50">
                  <td className="px-4 py-4 font-semibold text-sm border-r border-b border-gray-300 bg-orange-50">
                    Operating Margin Scenarios
                  </td>
                  {(dcfData.sensitivity_analysis?.margin_descriptions || []).map((description, index) => (
                    <td key={index} className="px-4 py-4 text-sm border-r border-b border-gray-300 align-top">
                      <div className="min-h-[40px] text-gray-700">
                        {description || <span className="text-gray-400 italic">No description</span>}
                      </div>
                    </td>
                  ))}
                  {/* Fill in empty cells if descriptions array is shorter than labels */}
                  {Array.from({ 
                    length: Math.max(0, (dcfData.sensitivity_analysis?.margin_labels?.length || 5) - (dcfData.sensitivity_analysis?.margin_descriptions?.length || 0))
                  }).map((_, index) => (
                    <td key={`empty-margin-${index}`} className="px-4 py-4 text-sm border-r border-b border-gray-300 align-top">
                      <div className="min-h-[40px] text-gray-400 italic">No description</div>
                    </td>
                  ))}
                </tr>
              </tbody>
            </table>
          </div>
        </div>
      )}

    </div>
  );
};

export default DCFDisplayForThesis; 