import React, { useState, useEffect, useRef, useCallback, forwardRef, useImperativeHandle } from 'react';
import { supabase } from '@/utils/supabase';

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
  
  // Financial data for 12 columns: base year + 10 years + terminal year (matching user's Excel format)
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
  
  // Implied variables table (12 columns: base + 10 years + terminal)
  sales_to_capital_ratio: (number | null)[];
  invested_capital: (number | null)[];
  roic: (number | null)[];
  
  created_at?: string;
  updated_at?: string;
}

interface DCFSummaryTableProps {
  userId: string;
  submissionId?: string;
  companyName?: string;
  onSave?: (data: DCFSummaryData) => void;
}

interface DCFSummaryTableRef {
  importData: (importedData: any) => void;
}



const DCFSummaryTable = forwardRef<DCFSummaryTableRef, DCFSummaryTableProps>(({
  userId,
  submissionId,
  companyName = '',
  onSave
}, ref) => {
  const [data, setData] = useState<DCFSummaryData>({
    user_id: userId,
    submission_id: submissionId,
    company_name: companyName,
    revenue_assumptions: '',
    margin_assumptions: '',
    growth_assumptions: '',
    valuation_assumptions: '',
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
    net_debt: 0,
    equity_value: 0,
    shares_outstanding: 0,
    price_per_share: 0,
    
    // Additional valuation breakdown metrics (imported from Excel)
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
  });

  const [isLoading, setIsLoading] = useState(false);
  const [saveStatus, setSaveStatus] = useState<string>('');

  const years = ['Base Year', 'Year 1', 'Year 2', 'Year 3', 'Year 4', 'Year 5', 
                'Year 6', 'Year 7', 'Year 8', 'Year 9', 'Year 10', 'Terminal Year'];

  // Format cell values with commas and 2 decimal places
  const formatCellValue = (value: number, isPercentage: boolean) => {
    if (isPercentage) {
      return (value * 100).toLocaleString('en-US', {
        minimumFractionDigits: 2,
        maximumFractionDigits: 2
      });
    } else {
      return value.toLocaleString('en-US', {
        minimumFractionDigits: 2,
        maximumFractionDigits: 2
      });
    }
  };

  const dataRows = [
    { key: 'revenue_growth_rate', label: 'Revenue growth rate', color: 'bg-blue-50', isPercentage: true },
    { key: 'revenues', label: 'Revenues', color: 'bg-blue-50' },
    { key: 'ebit_operating_margin', label: 'EBIT (Operating) margin', color: 'bg-green-50', isPercentage: true },
    { key: 'ebit_operating_income', label: 'EBIT (Operating income)', color: 'bg-green-50' },
    { key: 'tax_rate', label: 'Tax rate', color: 'bg-yellow-50', isPercentage: true },
    { key: 'ebit_after_tax', label: 'EBIT(1-t)', color: 'bg-yellow-50' },
    { key: 'reinvestment', label: '- Reinvestment', color: 'bg-orange-50' },
    { key: 'fcff', label: 'FCFF', color: 'bg-purple-50' },
    { key: 'nol', label: 'NOL', color: 'bg-gray-50' },
    { key: 'cost_of_capital', label: 'Cost of capital', color: 'bg-red-50', isPercentage: true },
    { key: 'cumulated_discount_factor', label: 'Cumulated discount factor', color: 'bg-red-50' },
    { key: 'pv_fcff', label: 'PV(FCFF)', color: 'bg-purple-50' },
  ];

  useEffect(() => {
    if (submissionId) {
      loadExistingSummary();
    }
  }, [submissionId]);

  // Expose importData method via ref
  useImperativeHandle(ref, () => ({
    importData: (importedData: any) => {
      console.log('Importing data:', importedData); // Debug log
      setData(prev => ({
        ...prev,
        // Map old field names to new structure
        revenue_growth_rate: importedData.revenue_growth || importedData.revenue_growth_rate || prev.revenue_growth_rate,
        revenues: importedData.revenue || importedData.revenues || prev.revenues,
        ebit_operating_margin: importedData.ebitda_margin || importedData.ebit_operating_margin || prev.ebit_operating_margin,
        ebit_operating_income: importedData.ebit || importedData.ebit_operating_income || prev.ebit_operating_income,
        tax_rate: importedData.tax_rate || prev.tax_rate,
        ebit_after_tax: importedData.ebit_after_tax || prev.ebit_after_tax,
        reinvestment: importedData.capex || importedData.reinvestment || prev.reinvestment,
        fcff: importedData.free_cash_flow || importedData.fcff || prev.fcff,
        nol: importedData.nol || prev.nol,
        cost_of_capital: importedData.cost_of_capital || prev.cost_of_capital, // Fixed: Use array field, not single discount_rate
        cumulated_discount_factor: importedData.cumulated_discount_factor || prev.cumulated_discount_factor,
        pv_fcff: importedData.present_value_fcf || importedData.pv_fcff || prev.pv_fcff,
        discount_rate: importedData.discount_rate || importedData.wacc || prev.discount_rate,
        terminal_growth_rate: importedData.terminal_growth_rate || importedData.perpetual_growth_rate || prev.terminal_growth_rate,
        terminal_value: importedData.terminal_value || importedData['Terminal value'] || prev.terminal_value,
        enterprise_value: importedData.enterprise_value || importedData.ev || prev.enterprise_value,
        equity_value: importedData.equity_value || importedData['Value of equity'] || importedData.total_equity_value || prev.equity_value,
        price_per_share: importedData.price_per_share || importedData.share_price || prev.price_per_share,
        
        // Additional valuation breakdown metrics - mapping common Excel field names
        terminal_cash_flow: importedData.terminal_cash_flow || importedData['Terminal cash flow'] || importedData.terminal_fcf || prev.terminal_cash_flow,
        terminal_cost_of_capital: importedData.terminal_cost_of_capital || importedData['Terminal cost of capital'] || importedData.terminal_wacc || prev.terminal_cost_of_capital,
        pv_terminal_value: importedData.pv_terminal_value || importedData['PV(Terminal value)'] || importedData.present_value_terminal || importedData.terminal_pv || prev.pv_terminal_value,
        pv_cf_next_10_years: importedData.pv_cf_next_10_years || importedData['PV (CF over next 10 years)'] || importedData.pv_operating_cf || importedData.present_value_fcf || prev.pv_cf_next_10_years,
        sum_of_pv: importedData.sum_of_pv || importedData['Sum of PV'] || importedData.total_present_value || importedData.sum_present_value || prev.sum_of_pv,
        probability_of_failure: importedData.probability_of_failure || importedData['Probability of failure'] || importedData.failure_probability || prev.probability_of_failure,
        proceeds_if_firm_fails: importedData.proceeds_if_firm_fails || importedData['Proceeds if firm fails'] || importedData.liquidation_value || prev.proceeds_if_firm_fails,
        value_of_operating_assets: importedData.value_of_operating_assets || importedData['Value of operating assets'] || importedData.operating_asset_value || prev.value_of_operating_assets,
        debt: importedData.debt || importedData['Debt'] || importedData.total_debt || importedData.net_debt || prev.debt,
        minority_interests: importedData.minority_interests || importedData['Minority interests'] || importedData.minority_interest || prev.minority_interests,
        cash: importedData.cash || importedData['Cash'] || importedData.cash_equivalents || importedData.excess_cash || prev.cash,
        non_operating_assets: importedData.non_operating_assets || importedData['Non-operating assets'] || importedData.non_operating || prev.non_operating_assets,
        value_of_options: importedData.value_of_options || importedData['Value of options'] || importedData.option_value || importedData.employee_options || prev.value_of_options,
        value_of_equity_in_common_stock: importedData.value_of_equity_in_common_stock || importedData['Value of equity in common stock'] || importedData.equity_value || importedData.common_equity_value || prev.value_of_equity_in_common_stock,
        number_of_shares: importedData.number_of_shares || importedData['Number of shares'] || importedData.shares_outstanding || importedData.outstanding_shares || prev.number_of_shares,
        estimated_value_per_share: importedData.estimated_value_per_share || importedData['Estimated value /share'] || importedData.value_per_share || importedData.fair_value_per_share || prev.estimated_value_per_share,
        current_price: importedData.current_price || importedData['Price'] || importedData.stock_price || importedData.market_price || prev.current_price,
        price_as_percent_of_value: importedData.price_as_percent_of_value || importedData['Price as % of value'] || importedData.price_to_value_ratio || prev.price_as_percent_of_value,
        
        // Implied variables table
        sales_to_capital_ratio: importedData.sales_to_capital_ratio || importedData['Sales to capital ratio'] || importedData.sales_capital_ratio || prev.sales_to_capital_ratio,
        invested_capital: importedData.invested_capital || importedData['Invested capital'] || importedData.total_invested_capital || importedData.capital_invested || prev.invested_capital,
        roic: importedData.roic || importedData['ROIC'] || importedData.return_on_invested_capital || importedData.roic_percent || prev.roic,
      }));
    }
  }), []);

  const loadExistingSummary = async () => {
    try {
      const { data: { session } } = await supabase.auth.getSession();
      if (!session) return;

      const response = await fetch(`/api/dcf-summaries?submissionId=${submissionId}`, {
        headers: {
          'Authorization': `Bearer ${session.access_token}`,
        },
      });

      if (response.ok) {
        const result = await response.json();
        if (result.summary) {
          setData(result.summary);
        }
      }
    } catch (error) {
      console.error('Error loading summary:', error);
    }
  };



  const handleCellChange = (field: keyof DCFSummaryData, index: number | null, value: string) => {
    let finalValue: number | null;
    
    if (value === 'null' || value === '') {
      finalValue = null;
    } else {
      finalValue = parseFloat(value) || 0;
    }
    
    setData(prev => {
      const newData = { ...prev };
      
      if (index !== null && Array.isArray(newData[field])) {
        (newData[field] as (number | null)[])[index] = finalValue;
      } else {
        (newData[field] as number) = finalValue || 0;
      }
      
      return newData;
    });
  };

  const handleTextChange = (field: keyof DCFSummaryData, value: string) => {
    setData(prev => ({
      ...prev,
      [field]: value
    }));
  };

  const saveSummary = async () => {
    setIsLoading(true);
    setSaveStatus('Saving...');
    
    try {
      const { data: { session } } = await supabase.auth.getSession();
      if (!session) {
        setSaveStatus('Please log in to save');
        return;
      }

      const response = await fetch('/api/dcf-summaries', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${session.access_token}`,
        },
        body: JSON.stringify(data),
      });

      const result = await response.json();
      
      if (result.success) {
        setSaveStatus('Saved successfully!');
        setData(prev => ({ ...prev, id: result.summary.id }));
        onSave?.(result.summary);
      } else {
        setSaveStatus(result.error || 'Save failed');
      }
    } catch (error) {
      console.error('Error saving summary:', error);
      setSaveStatus('Error saving summary');
    } finally {
      setIsLoading(false);
    }
  };

  const exportToCSV = () => {
    const csvContent = [
      ['Metric', ...years],
      ...dataRows.map(row => [
        row.label,
        ...(data[row.key as keyof DCFSummaryData] as number[]).map(v => 
          row.isPercentage ? `${(v * 100).toFixed(1)}%` : v.toFixed(2)
        )
      ])
    ].map(row => row.join(',')).join('\n');

    const blob = new Blob([csvContent], { type: 'text/csv' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${data.company_name || 'DCF'}_Summary.csv`;
    a.click();
    window.URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-8 max-w-7xl mx-auto">
      {/* Header */}
      <div className="bg-white rounded-lg shadow-sm border p-6">
        <div className="flex justify-between items-start mb-4">
          <div>
            <h2 className="text-2xl font-bold text-gray-900">{data.company_name || 'DCF Analysis'}</h2>
            <p className="text-gray-600 mt-1">Financial Model Summary & Valuation</p>
          </div>
          <div className="flex space-x-3">
            <button
              onClick={exportToCSV}
              className="px-4 py-2 bg-gray-600 hover:bg-gray-700 text-white rounded-lg font-medium transition-colors"
            >
              Export CSV
            </button>
            <button
              onClick={saveSummary}
              disabled={isLoading}
              className="px-6 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg font-medium disabled:opacity-50 transition-colors"
            >
              {isLoading ? 'Saving...' : 'Save Analysis'}
            </button>
          </div>
        </div>

        {/* Company Name Input */}
        <div className="mb-4">
          <label className="block text-sm font-medium text-gray-700 mb-2">Company Name</label>
          <input
            type="text"
            value={data.company_name}
            onChange={(e) => handleTextChange('company_name', e.target.value)}
            placeholder="e.g., Coca Cola"
            className="w-full max-w-md px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
          />
        </div>
      </div>

      {/* Status */}
      {saveStatus && (
        <div className={`p-4 rounded-lg ${
          saveStatus.includes('success') || saveStatus.includes('Pasted') 
            ? 'bg-green-50 text-green-700 border border-green-200' 
            : saveStatus.includes('Error') || saveStatus.includes('failed')
            ? 'bg-red-50 text-red-700 border border-red-200'
            : 'bg-blue-50 text-blue-700 border border-blue-200'
        }`}>
          {saveStatus}
        </div>
      )}

      {/* Instructions */}
      <div className="bg-gradient-to-r from-blue-50 to-indigo-50 p-6 rounded-lg border border-blue-200">
        <h3 className="font-semibold text-blue-900 mb-3">📋 How to use this DCF Summary:</h3>
        <div className="grid md:grid-cols-2 gap-4 text-sm text-blue-800">
          <div>
            <p className="font-medium mb-2">Data Import:</p>
            <ul className="space-y-1">
              <li>• Upload your Excel DCF model using the import feature</li>
              <li>• Data automatically populates the table</li>
              <li>• Values are displayed with professional formatting</li>
            </ul>
          </div>
          <div>
            <p className="font-medium mb-2">Best Practices:</p>
            <ul className="space-y-1">
              <li>• Review imported data for accuracy</li>
              <li>• Use text areas to explain your assumptions</li>
              <li>• Save frequently to preserve your work</li>
            </ul>
          </div>
        </div>
      </div>

      {/* Financial Projections Table */}
      <div className="bg-white rounded-lg shadow-sm border overflow-hidden">
        <div className="bg-gray-50 px-6 py-4 border-b">
          <h3 className="text-md font-semibold text-gray-900">Financial Projections</h3>
          <p className="text-sm text-gray-600 mt-1">Imported data from your Excel DCF model</p>
        </div>
        
        <div className="overflow-x-auto">
          <table 
            className="w-full border-collapse"
          >
            <thead>
              <tr className="bg-gray-100">
                <th className="px-4 py-3 text-left font-semibold text-sm text-gray-900 border-r border-gray-300 min-w-[200px]">
                  Metric
                </th>
                {years.map((year, index) => (
                  <th key={year} className="px-3 py-3 text-center font-semibold text-sm text-gray-900 border-r border-gray-300 min-w-[100px]">
                    {year}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {dataRows.map((row, rowIndex) => (
                <tr key={row.key} className="hover:bg-gray-50">
                  <td className={`px-4 py-3 font-medium text-sm border-r border-b border-gray-300 ${row.color}`}>
                    {row.label}
                  </td>
                  {years.map((_, colIndex) => {
                    const value = (data[row.key as keyof DCFSummaryData] as number[])[colIndex] || 0;
                    
                    return (
                      <td 
                        key={colIndex} 
                        className="border-r border-b border-gray-300 p-0 text-sm hover:bg-gray-50"
                      >
                        <div className="w-full py-3 text-center text-sm">
                          {value === null || value === undefined ? (
                            <span className="text-gray-400">-</span>
                          ) : (
                            <span className="text-gray-900">
                              {(row.key === 'revenues' || row.key === 'ebit_operating_income' || row.key === 'ebit_after_tax' || 
                                row.key === 'reinvestment' || row.key === 'fcff' || row.key === 'nol' || row.key === 'pv_fcff') && 
                                '$'}
                              {formatCellValue(value, row.isPercentage || false)}
                              {row.isPercentage && '%'}
                            </span>
                          )}
                        </div>
                      </td>
                    );
                  })}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Valuation Breakdown and Assumptions Layout */}
      <div className="flex flex-col lg:flex-row gap-6">
        {/* Valuation Breakdown - Left Side */}
        <div className="lg:w-1/2">
          <div className="bg-white rounded-lg shadow-sm border overflow-hidden">
            <div className="bg-gray-50 px-6 py-4 border-b">
              <h3 className="text-lg font-semibold text-gray-900">Valuation Breakdown</h3>
              <p className="text-sm text-gray-600 mt-1">Detailed value calculation components</p>
            </div>
            
            <div className="overflow-x-auto">
              <table className="w-full border-collapse">
                <thead>
                  <tr className="bg-gray-100">
                    <th className="px-4 py-3 text-left font-semibold text-sm text-gray-900 border-r border-gray-300">
                      Metric
                    </th>
                    <th className="px-3 py-3 text-center font-semibold text-sm text-gray-900 border-r border-gray-300 w-32">
                      Value
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {[
                    { key: 'terminal_cash_flow', label: 'Terminal cash flow', isPercentage: false, isDollar: true, color: 'bg-blue-50' },
                    { key: 'terminal_cost_of_capital', label: 'Terminal cost of capital', isPercentage: true, isDollar: false, color: 'bg-blue-50' },
                    { key: 'terminal_value', label: 'Terminal value', isPercentage: false, isDollar: true, color: 'bg-blue-50' },
                    { key: 'pv_terminal_value', label: 'PV(Terminal value)', isPercentage: false, isDollar: true, color: 'bg-green-50' },
                    { key: 'pv_cf_next_10_years', label: 'PV (CF over next 10 years)', isPercentage: false, isDollar: true, color: 'bg-green-50' },
                    { key: 'sum_of_pv', label: 'Sum of PV', isPercentage: false, isDollar: true, color: 'bg-green-50' },
                    { key: 'probability_of_failure', label: 'Probability of failure', isPercentage: true, isDollar: false, color: 'bg-yellow-50' },
                    { key: 'proceeds_if_firm_fails', label: 'Proceeds if firm fails', isPercentage: false, isDollar: true, color: 'bg-yellow-50' },
                    { key: 'value_of_operating_assets', label: 'Value of operating assets', isPercentage: false, isDollar: true, color: 'bg-orange-50' },
                    { key: 'debt', label: '- Debt', isPercentage: false, isDollar: true, color: 'bg-red-50' },
                    { key: 'minority_interests', label: '- Minority interests', isPercentage: false, isDollar: true, color: 'bg-red-50' },
                    { key: 'cash', label: '+ Cash', isPercentage: false, isDollar: true, color: 'bg-emerald-50' },
                    { key: 'non_operating_assets', label: '+ Non-operating assets', isPercentage: false, isDollar: true, color: 'bg-emerald-50' },
                    { key: 'equity_value', label: 'Value of equity', isPercentage: false, isDollar: true, color: 'bg-purple-50' },
                    { key: 'value_of_options', label: '- Value of options', isPercentage: false, isDollar: true, color: 'bg-purple-50' },
                    { key: 'value_of_equity_in_common_stock', label: 'Value of equity in common stock', isPercentage: false, isDollar: true, color: 'bg-purple-50' },
                    { key: 'number_of_shares', label: 'Number of shares', isPercentage: false, isDollar: false, color: 'bg-indigo-50' },
                    { key: 'estimated_value_per_share', label: 'Estimated value /share', isPercentage: false, isDollar: true, color: 'bg-indigo-50' },
                    { key: 'current_price', label: 'Price', isPercentage: false, isDollar: true, color: 'bg-pink-50' },
                    { key: 'price_as_percent_of_value', label: 'Price as % of value', isPercentage: true, isDollar: false, color: 'bg-pink-50' }
                  ].map((item) => {
                    const value = data[item.key as keyof DCFSummaryData] as number;
                    
                    return (
                      <tr key={item.key} className="hover:bg-gray-50">
                        <td className={`px-4 py-3 font-medium text-sm border-r border-b border-gray-300 ${item.color}`}>
                          {item.label}
                        </td>
                        <td className="border-r border-b border-gray-300 p-0 text-sm hover:bg-gray-50">
                          <div className="w-full py-3 text-center text-sm">
                            {value === null || value === undefined ? (
                              <span className="text-gray-400">-</span>
                            ) : (
                              <span className="text-gray-900">
                                {item.isDollar && '$'}
                                {item.isPercentage ? 
                                  (value * 100).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 }) :
                                  value.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })
                                }
                                {item.isPercentage && '%'}
                              </span>
                            )}
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        </div>

        {/* Assumptions & Explanations - Right Side (Stacked) */}
        <div className="lg:w-1/2 space-y-6">
          <div className="bg-white rounded-lg shadow-sm border">
            <div className="bg-gray-50 px-6 py-4 border-b">
              <h3 className="text-lg font-semibold text-gray-900">Revenue Assumptions</h3>
            </div>
            <div className="p-6">
              <textarea
                value={data.revenue_assumptions}
                onChange={(e) => handleTextChange('revenue_assumptions', e.target.value)}
                placeholder="Explain your revenue growth assumptions, market trends, competitive position..."
                className="w-full h-32 px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 resize-none"
              />
            </div>
          </div>

          <div className="bg-white rounded-lg shadow-sm border">
            <div className="bg-gray-50 px-6 py-4 border-b">
              <h3 className="text-lg font-semibold text-gray-900">Margin Assumptions</h3>
            </div>
            <div className="p-6">
              <textarea
                value={data.margin_assumptions}
                onChange={(e) => handleTextChange('margin_assumptions', e.target.value)}
                placeholder="Describe expected margin trends, cost structure changes, operational efficiency..."
                className="w-full h-32 px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 resize-none"
              />
            </div>
          </div>

          <div className="bg-white rounded-lg shadow-sm border">
            <div className="bg-gray-50 px-6 py-4 border-b">
              <h3 className="text-lg font-semibold text-gray-900">Growth Assumptions</h3>
            </div>
            <div className="p-6">
              <textarea
                value={data.growth_assumptions}
                onChange={(e) => handleTextChange('growth_assumptions', e.target.value)}
                placeholder="Detail your growth drivers, market expansion, new products/services..."
                className="w-full h-32 px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 resize-none"
              />
            </div>
          </div>

          <div className="bg-white rounded-lg shadow-sm border">
            <div className="bg-gray-50 px-6 py-4 border-b">
              <h3 className="text-lg font-semibold text-gray-900">Valuation Assumptions</h3>
            </div>
            <div className="p-6">
              <textarea
                value={data.valuation_assumptions}
                onChange={(e) => handleTextChange('valuation_assumptions', e.target.value)}
                placeholder="Justify your discount rate, terminal growth rate, and other valuation parameters..."
                className="w-full h-32 px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 resize-none"
              />
            </div>
          </div>
        </div>
      </div>

      {/* Implied Variables Table */}
      <div className="bg-white rounded-lg shadow-sm border overflow-hidden">
        <div className="bg-gray-50 px-6 py-4 border-b">
          <h3 className="text-lg font-semibold text-gray-900">Implied Variables</h3>
          <p className="text-sm text-gray-600 mt-1">Key operational metrics across the forecast timeline</p>
        </div>
        
        <div className="overflow-x-auto">
          <table className="w-full border-collapse">
            <thead>
              <tr className="bg-gray-100">
                <th className="px-4 py-3 text-left font-semibold text-sm text-gray-900 border-r border-gray-300 min-w-[200px]">
                  Metric
                </th>
                {years.map((year, index) => (
                  <th key={index} className="px-3 py-3 text-center font-semibold text-sm text-gray-900 border-r border-gray-300 w-24">
                    {year}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {[
                { key: 'sales_to_capital_ratio', label: 'Sales to capital ratio', color: 'bg-blue-50', isPercentage: false },
                { key: 'invested_capital', label: 'Invested capital', color: 'bg-green-50', isPercentage: false, isDollar: true },
                { key: 'roic', label: 'ROIC', color: 'bg-purple-50', isPercentage: true }
              ].map((row) => (
                <tr key={row.key} className="hover:bg-gray-50">
                  <td className={`px-4 py-3 font-medium text-sm border-r border-b border-gray-300 ${row.color}`}>
                    {row.label}
                  </td>
                  {Array.from({ length: 12 }, (_, index) => {
                    const value = data[row.key as keyof DCFSummaryData] as (number | null)[];
                    const cellValue = value[index];
                    
                    return (
                      <td key={index} className="border-r border-b border-gray-300 p-0 text-sm hover:bg-gray-50">
                        <div className="w-full py-3 text-center text-sm">
                          {cellValue === null || cellValue === undefined ? (
                            <span className="text-gray-400">-</span>
                          ) : (
                            <span className="text-gray-900">
                              {row.isDollar && '$'}
                              {row.isPercentage ? 
                                (cellValue * 100).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 }) :
                                cellValue.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })
                              }
                              {row.isPercentage && '%'}
                            </span>
                          )}
                        </div>
                      </td>
                    );
                  })}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
});

DCFSummaryTable.displayName = 'DCFSummaryTable';

export default DCFSummaryTable; 