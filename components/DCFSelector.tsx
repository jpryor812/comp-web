import React, { useState, useEffect } from 'react';
import { supabase, getValidSession, handleAuthError, debugAuthState } from '@/utils/supabase';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Button } from "@/components/ui/button";
import { Calculator, ExternalLink, RefreshCw } from "lucide-react";

interface DCFSummaryListItem {
  id: string;
  company_name: string;
  estimated_value_per_share: number | null;
  current_price: number | null;
  price_as_percent_of_value: number | null;
  upside_potential: number | null;
  created_at: string;
  updated_at: string;
}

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

interface DCFSelectorProps {
  onDCFSelected: (dcfData: DCFSummaryData) => void;
  onClearSelection: () => void;
  selectedDCFId?: string;
  className?: string;
}

export const DCFSelector: React.FC<DCFSelectorProps> = ({
  onDCFSelected,
  onClearSelection,
  selectedDCFId,
  className = ""
}) => {
  const [dcfSummaries, setDcfSummaries] = useState<DCFSummaryListItem[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [isLoadingDetails, setIsLoadingDetails] = useState(false);
  const [error, setError] = useState<string>('');

  useEffect(() => {
    fetchDCFSummaries();
  }, []);

  const fetchDCFSummaries = async () => {
    setIsLoading(true);
    setError('');
    
    console.log('🔍 DCFSelector: Starting fetchDCFSummaries...');
    
    try {
      console.log('🔑 DCFSelector: Checking session...');
      const { session, error: sessionError } = await getValidSession();
      
      console.log('📋 DCFSelector: Session check result:', {
        hasSession: !!session,
        sessionError,
        willMakeAPICall: !!(session && !sessionError)
      });
      
      if (sessionError || !session) {
        console.log('❌ DCFSelector: No valid session - API call BLOCKED');
        // Don't show error for missing session - user just needs to log in
        if (sessionError === 'No session found') {
          setError('Please log in to view your DCF models.');
        } else {
          setError('Your session has expired. Please log in again.');
          await handleAuthError(sessionError);
        }
        return;
      }

      console.log('✅ DCFSelector: Session valid - making API call to /api/dcf-summaries/list');
      const response = await fetch('/api/dcf-summaries/list', {
        headers: {
          'Authorization': `Bearer ${session.access_token}`,
        },
      });

      console.log('📡 DCFSelector: API response:', {
        status: response.status,
        ok: response.ok
      });

      const result = await response.json();
      
      if (response.ok) {
        console.log('🎉 DCFSelector: Successfully loaded DCF summaries:', result.summaries?.length || 0);
        setDcfSummaries(result.summaries || []);
      } else if (response.status === 401) {
        console.log('🔐 DCFSelector: 401 Authentication failed');
        setError('Authentication failed. Please log in again.');
        await handleAuthError('Authentication failed');
      } else {
        console.log('❌ DCFSelector: API error:', result.error);
        setError(result.error || 'Failed to fetch DCF summaries');
      }
    } catch (error) {
      console.error('💥 DCFSelector: Catch block error:', error);
      setError('Error loading DCF summaries');
    } finally {
      setIsLoading(false);
    }
  };

  const handleDCFSelection = async (summaryId: string) => {
    if (!summaryId) return;
    
    setIsLoadingDetails(true);
    setError('');
    
    try {
      const { session, error: sessionError } = await getValidSession();
      
      if (sessionError || !session) {
        setError('Please log in to access DCF details');
        await handleAuthError(sessionError);
        return;
      }

      const response = await fetch(`/api/dcf-summaries?summaryId=${summaryId}`, {
        headers: {
          'Authorization': `Bearer ${session.access_token}`,
        },
      });

      const result = await response.json();
      
      if (response.ok && result.summary) {
        onDCFSelected(result.summary);
      } else if (response.status === 401) {
        setError('Authentication failed. Please log in again.');
        await handleAuthError('Authentication failed');
      } else {
        setError(result.error || 'Failed to fetch DCF details');
      }
    } catch (error) {
      console.error('Error fetching DCF details:', error);
      setError('Error loading DCF details');
    } finally {
      setIsLoadingDetails(false);
    }
  };

  const formatCurrency = (value: number | null) => {
    if (value === null || value === undefined) return '-';
    return `$${value.toFixed(2)}`;
  };

  const formatPercentage = (value: number | null) => {
    if (value === null || value === undefined) return '-';
    return `${value.toFixed(1)}%`;
  };

  if (isLoading) {
    return (
      <div className={`flex items-center justify-center p-8 ${className}`}>
        <RefreshCw className="w-6 h-6 animate-spin text-blue-600 mr-2" />
        <span className="text-gray-600">Loading DCF summaries...</span>
      </div>
    );
  }

  if (error) {
    return (
      <div className={`p-4 bg-red-50 border border-red-200 rounded-lg ${className}`}>
        <p className="text-red-700 mb-2">{error}</p>
        <div className="space-x-2">
          <Button 
            onClick={fetchDCFSummaries} 
            variant="outline" 
            size="sm"
            className="text-red-600 border-red-300 hover:bg-red-50"
          >
            <RefreshCw className="w-4 h-4 mr-2" />
            Retry
          </Button>
          <Button 
            onClick={async () => {
              console.log('🔄 Manual session debug triggered');
              const result = await debugAuthState();
              console.log('🧪 Manual debug result:', result);
            }}
            variant="outline" 
            size="sm"
            className="text-blue-600 border-blue-300 hover:bg-blue-50"
          >
            Debug Auth
          </Button>
        </div>
      </div>
    );
  }

  if (dcfSummaries.length === 0) {
    return (
      <div className={`p-6 bg-gray-50 border border-gray-200 rounded-lg text-center ${className}`}>
        <Calculator className="w-12 h-12 text-gray-400 mx-auto mb-3" />
        <h3 className="text-lg font-semibold text-gray-700 mb-2">No DCF Models Found</h3>
        <p className="text-gray-600 mb-4">
          You haven't created any DCF models yet. Build one first to link it to your investment thesis.
        </p>
        <Button 
          onClick={() => window.open('/dcf-builder', '_blank')}
          className="bg-blue-600 hover:bg-blue-700"
        >
          <Calculator className="w-4 h-4 mr-2" />
          Create DCF Model
          <ExternalLink className="w-4 h-4 ml-2" />
        </Button>
      </div>
    );
  }

  return (
    <div className={`space-y-4 ${className}`}>
      <div className="flex items-center justify-between">
        <h3 className="text-lg font-semibold text-gray-900">Select DCF Analysis</h3>
        <Button 
          onClick={fetchDCFSummaries} 
          variant="outline" 
          size="sm"
          disabled={isLoading}
        >
          <RefreshCw className={`w-4 h-4 mr-2 ${isLoading ? 'animate-spin' : ''}`} />
          Refresh
        </Button>
      </div>

      <Select value={selectedDCFId || ""} onValueChange={handleDCFSelection}>
        <SelectTrigger className="w-full">
          <SelectValue placeholder="Choose a DCF model to include..." />
        </SelectTrigger>
        <SelectContent>
          {dcfSummaries.map((summary) => (
            <SelectItem key={summary.id} value={summary.id}>
              <div className="flex items-center justify-between w-full">
                <div className="flex flex-col items-start">
                  <span className="font-medium">{summary.company_name}</span>
                  <div className="text-xs text-gray-500 mt-1">
                    Target: {formatCurrency(summary.estimated_value_per_share)} | 
                    Current: {formatCurrency(summary.current_price)} | 
                    Upside: {formatPercentage(summary.upside_potential)}
                  </div>
                </div>
                <div className="text-xs text-gray-400 ml-4">
                  {new Date(summary.updated_at).toLocaleDateString()}
                </div>
              </div>
            </SelectItem>
          ))}
        </SelectContent>
      </Select>

      {selectedDCFId && (
        <div className="flex space-x-2">
          <Button 
            onClick={onClearSelection}
            variant="outline"
            size="sm"
          >
            Clear Selection
          </Button>
          <Button 
            onClick={() => window.open('/dcf-builder', '_blank')}
            variant="outline"
            size="sm"
          >
            <ExternalLink className="w-4 h-4 mr-2" />
            View Full Model
          </Button>
        </div>
      )}

      {isLoadingDetails && (
        <div className="flex items-center justify-center p-4 bg-blue-50 rounded-lg">
          <RefreshCw className="w-5 h-5 animate-spin text-blue-600 mr-2" />
          <span className="text-blue-700">Loading DCF details...</span>
        </div>
      )}
    </div>
  );
};

export default DCFSelector; 