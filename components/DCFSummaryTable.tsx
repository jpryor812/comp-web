import React, { useState, useEffect, useRef } from 'react';
import { supabase } from '@/utils/supabase';

interface DCFSummaryData {
  id?: string;
  user_id: string;
  submission_id?: string;
  company_name: string;
  
  // Financial data for 10 years + terminal
  revenue: number[];
  revenue_growth: number[];
  ebitda: number[];
  ebitda_margin: number[];
  ebit: number[];
  tax_rate: number[];
  free_cash_flow: number[];
  fcf_growth: number[];
  capex: number[];
  working_capital_change: number[];
  
  // Valuation metrics
  discount_rate: number;
  terminal_growth_rate: number;
  present_value_fcf: number[];
  terminal_value: number;
  enterprise_value: number;
  net_debt: number;
  equity_value: number;
  shares_outstanding: number;
  price_per_share: number;
  
  created_at?: string;
  updated_at?: string;
}

interface DCFSummaryTableProps {
  userId: string;
  submissionId?: string;
  companyName?: string;
  onSave?: (data: DCFSummaryData) => void;
}

const DCFSummaryTable: React.FC<DCFSummaryTableProps> = ({
  userId,
  submissionId,
  companyName = '',
  onSave
}) => {
  const [data, setData] = useState<DCFSummaryData>({
    user_id: userId,
    submission_id: submissionId,
    company_name: companyName,
    revenue: new Array(11).fill(0),
    revenue_growth: new Array(11).fill(0),
    ebitda: new Array(11).fill(0),
    ebitda_margin: new Array(11).fill(0),
    ebit: new Array(11).fill(0),
    tax_rate: new Array(11).fill(0.25),
    free_cash_flow: new Array(11).fill(0),
    fcf_growth: new Array(11).fill(0),
    capex: new Array(11).fill(0),
    working_capital_change: new Array(11).fill(0),
    discount_rate: 0.10,
    terminal_growth_rate: 0.025,
    present_value_fcf: new Array(11).fill(0),
    terminal_value: 0,
    enterprise_value: 0,
    net_debt: 0,
    equity_value: 0,
    shares_outstanding: 0,
    price_per_share: 0,
  });

  const [isLoading, setIsLoading] = useState(false);
  const [saveStatus, setSaveStatus] = useState<string>('');
  const tableRef = useRef<HTMLTableElement>(null);

  const years = ['Year 0', 'Year 1', 'Year 2', 'Year 3', 'Year 4', 'Year 5', 
                'Year 6', 'Year 7', 'Year 8', 'Year 9', 'Year 10'];

  useEffect(() => {
    if (submissionId) {
      loadExistingSummary();
    }
  }, [submissionId]);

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
    const numValue = parseFloat(value) || 0;
    
    setData(prev => {
      const newData = { ...prev };
      
      if (index !== null && Array.isArray(newData[field])) {
        (newData[field] as number[])[index] = numValue;
      } else {
        (newData[field] as number) = numValue;
      }
      
      return newData;
    });
  };

  const handlePaste = async (e: React.ClipboardEvent) => {
    e.preventDefault();
    
    try {
      const pastedText = e.clipboardData.getData('text');
      const rows = pastedText.split('\n').map(row => row.split('\t'));
      
      if (rows.length > 0) {
        // Try to auto-detect and map the pasted data
        // This is a simplified version - you might want more sophisticated parsing
        const newData = { ...data };
        
        rows.forEach((row, rowIndex) => {
          row.forEach((cell, colIndex) => {
            const numValue = parseFloat(cell) || 0;
            
            // Map based on row position (this is simplified)
            if (rowIndex === 0 && colIndex < 11) { // Revenue row
              newData.revenue[colIndex] = numValue;
            } else if (rowIndex === 1 && colIndex < 11) { // EBITDA row
              newData.ebitda[colIndex] = numValue;
            }
            // Add more mappings as needed
          });
        });
        
        setData(newData);
        setSaveStatus('Pasted data successfully! Remember to save.');
      }
    } catch (error) {
      console.error('Error parsing pasted data:', error);
      setSaveStatus('Error parsing pasted data');
    }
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
      ['Revenue', ...data.revenue],
      ['Revenue Growth %', ...data.revenue_growth.map(v => `${(v * 100).toFixed(1)}%`)],
      ['EBITDA', ...data.ebitda],
      ['EBITDA Margin %', ...data.ebitda_margin.map(v => `${(v * 100).toFixed(1)}%`)],
      ['Free Cash Flow', ...data.free_cash_flow],
      ['FCF Growth %', ...data.fcf_growth.map(v => `${(v * 100).toFixed(1)}%`)],
      ['CAPEX', ...data.capex],
      ['Working Capital Change', ...data.working_capital_change],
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
    <div className="space-y-6">
      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <h3 className="text-xl font-semibold">DCF Summary Table</h3>
          <p className="text-gray-600">Copy and paste from Excel or edit manually</p>
        </div>
        <div className="flex space-x-2">
          <button
            onClick={exportToCSV}
            className="px-4 py-2 bg-gray-600 hover:bg-gray-700 text-white rounded font-semibold"
          >
            Export CSV
          </button>
          <button
            onClick={saveSummary}
            disabled={isLoading}
            className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded font-semibold disabled:opacity-50"
          >
            {isLoading ? 'Saving...' : 'Save Summary'}
          </button>
        </div>
      </div>

      {/* Status */}
      {saveStatus && (
        <div className={`p-3 rounded-md ${
          saveStatus.includes('success') || saveStatus.includes('Pasted') 
            ? 'bg-green-100 text-green-700' 
            : saveStatus.includes('Error') || saveStatus.includes('failed')
            ? 'bg-red-100 text-red-700'
            : 'bg-blue-100 text-blue-700'
        }`}>
          {saveStatus}
        </div>
      )}

      {/* Instructions */}
      <div className="bg-yellow-50 p-4 rounded-lg">
        <h4 className="font-semibold text-yellow-800">💡 How to use:</h4>
        <ul className="mt-2 text-sm text-yellow-700 space-y-1">
          <li>• <strong>Copy from Excel:</strong> Select cells in Excel, copy (Ctrl+C), then paste here (Ctrl+V)</li>
          <li>• <strong>Edit manually:</strong> Click any cell to edit individual values</li>
          <li>• <strong>Auto-save:</strong> Changes are saved automatically when you click "Save Summary"</li>
        </ul>
      </div>

      {/* Main Table */}
      <div className="overflow-x-auto">
        <table 
          ref={tableRef}
          className="w-full border-collapse border border-gray-300"
          onPaste={handlePaste}
        >
          <thead>
            <tr className="bg-gray-100">
              <th className="border border-gray-300 px-3 py-2 text-left font-semibold">Metric</th>
              {years.map((year) => (
                <th key={year} className="border border-gray-300 px-3 py-2 text-center font-semibold min-w-[100px]">
                  {year}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {/* Revenue */}
            <tr>
              <td className="border border-gray-300 px-3 py-2 font-medium bg-blue-50">Revenue ($M)</td>
              {data.revenue.map((value, index) => (
                <td key={index} className="border border-gray-300 p-0">
                  <input
                    type="number"
                    value={value || ''}
                    onChange={(e) => handleCellChange('revenue', index, e.target.value)}
                    className="w-full px-3 py-2 border-none focus:ring-2 focus:ring-blue-500 text-center"
                    step="0.01"
                  />
                </td>
              ))}
            </tr>

            {/* Revenue Growth */}
            <tr>
              <td className="border border-gray-300 px-3 py-2 font-medium bg-blue-50">Revenue Growth (%)</td>
              {data.revenue_growth.map((value, index) => (
                <td key={index} className="border border-gray-300 p-0">
                  <input
                    type="number"
                    value={value ? (value * 100).toFixed(1) : ''}
                    onChange={(e) => handleCellChange('revenue_growth', index, (parseFloat(e.target.value) / 100).toString())}
                    className="w-full px-3 py-2 border-none focus:ring-2 focus:ring-blue-500 text-center"
                    step="0.1"
                  />
                </td>
              ))}
            </tr>

            {/* EBITDA */}
            <tr>
              <td className="border border-gray-300 px-3 py-2 font-medium bg-green-50">EBITDA ($M)</td>
              {data.ebitda.map((value, index) => (
                <td key={index} className="border border-gray-300 p-0">
                  <input
                    type="number"
                    value={value || ''}
                    onChange={(e) => handleCellChange('ebitda', index, e.target.value)}
                    className="w-full px-3 py-2 border-none focus:ring-2 focus:ring-blue-500 text-center"
                    step="0.01"
                  />
                </td>
              ))}
            </tr>

            {/* EBITDA Margin */}
            <tr>
              <td className="border border-gray-300 px-3 py-2 font-medium bg-green-50">EBITDA Margin (%)</td>
              {data.ebitda_margin.map((value, index) => (
                <td key={index} className="border border-gray-300 p-0">
                  <input
                    type="number"
                    value={value ? (value * 100).toFixed(1) : ''}
                    onChange={(e) => handleCellChange('ebitda_margin', index, (parseFloat(e.target.value) / 100).toString())}
                    className="w-full px-3 py-2 border-none focus:ring-2 focus:ring-blue-500 text-center"
                    step="0.1"
                  />
                </td>
              ))}
            </tr>

            {/* Free Cash Flow */}
            <tr>
              <td className="border border-gray-300 px-3 py-2 font-medium bg-purple-50">Free Cash Flow ($M)</td>
              {data.free_cash_flow.map((value, index) => (
                <td key={index} className="border border-gray-300 p-0">
                  <input
                    type="number"
                    value={value || ''}
                    onChange={(e) => handleCellChange('free_cash_flow', index, e.target.value)}
                    className="w-full px-3 py-2 border-none focus:ring-2 focus:ring-blue-500 text-center"
                    step="0.01"
                  />
                </td>
              ))}
            </tr>

            {/* FCF Growth */}
            <tr>
              <td className="border border-gray-300 px-3 py-2 font-medium bg-purple-50">FCF Growth (%)</td>
              {data.fcf_growth.map((value, index) => (
                <td key={index} className="border border-gray-300 p-0">
                  <input
                    type="number"
                    value={value ? (value * 100).toFixed(1) : ''}
                    onChange={(e) => handleCellChange('fcf_growth', index, (parseFloat(e.target.value) / 100).toString())}
                    className="w-full px-3 py-2 border-none focus:ring-2 focus:ring-blue-500 text-center"
                    step="0.1"
                  />
                </td>
              ))}
            </tr>

            {/* CAPEX */}
            <tr>
              <td className="border border-gray-300 px-3 py-2 font-medium bg-orange-50">CAPEX ($M)</td>
              {data.capex.map((value, index) => (
                <td key={index} className="border border-gray-300 p-0">
                  <input
                    type="number"
                    value={value || ''}
                    onChange={(e) => handleCellChange('capex', index, e.target.value)}
                    className="w-full px-3 py-2 border-none focus:ring-2 focus:ring-blue-500 text-center"
                    step="0.01"
                  />
                </td>
              ))}
            </tr>
          </tbody>
        </table>
      </div>

      {/* Valuation Summary */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mt-6">
        <div className="bg-gray-50 p-4 rounded-lg">
          <label className="block text-sm font-medium text-gray-700 mb-2">Discount Rate (WACC)</label>
          <input
            type="number"
            value={data.discount_rate ? (data.discount_rate * 100).toFixed(1) : ''}
            onChange={(e) => handleCellChange('discount_rate', null, (parseFloat(e.target.value) / 100).toString())}
            className="w-full px-3 py-2 border border-gray-300 rounded focus:ring-2 focus:ring-blue-500"
            step="0.1"
          />
          <span className="text-xs text-gray-500">%</span>
        </div>

        <div className="bg-gray-50 p-4 rounded-lg">
          <label className="block text-sm font-medium text-gray-700 mb-2">Terminal Growth Rate</label>
          <input
            type="number"
            value={data.terminal_growth_rate ? (data.terminal_growth_rate * 100).toFixed(1) : ''}
            onChange={(e) => handleCellChange('terminal_growth_rate', null, (parseFloat(e.target.value) / 100).toString())}
            className="w-full px-3 py-2 border border-gray-300 rounded focus:ring-2 focus:ring-blue-500"
            step="0.1"
          />
          <span className="text-xs text-gray-500">%</span>
        </div>

        <div className="bg-gray-50 p-4 rounded-lg">
          <label className="block text-sm font-medium text-gray-700 mb-2">Enterprise Value</label>
          <input
            type="number"
            value={data.enterprise_value || ''}
            onChange={(e) => handleCellChange('enterprise_value', null, e.target.value)}
            className="w-full px-3 py-2 border border-gray-300 rounded focus:ring-2 focus:ring-blue-500"
            step="0.01"
          />
          <span className="text-xs text-gray-500">$M</span>
        </div>

        <div className="bg-gray-50 p-4 rounded-lg">
          <label className="block text-sm font-medium text-gray-700 mb-2">Price per Share</label>
          <input
            type="number"
            value={data.price_per_share || ''}
            onChange={(e) => handleCellChange('price_per_share', null, e.target.value)}
            className="w-full px-3 py-2 border border-gray-300 rounded focus:ring-2 focus:ring-blue-500"
            step="0.01"
          />
          <span className="text-xs text-gray-500">$</span>
        </div>
      </div>
    </div>
  );
};

export default DCFSummaryTable; 