import { useState, useEffect } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Calculator, ArrowRight, TrendingUp, DollarSign } from 'lucide-react';
import { createClient } from '@supabase/supabase-js';

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
);

interface DCFSummary {
  id: string;
  company_name: string;
  estimated_value_per_share: number;
  current_price: number;
  price_as_percent_of_value: number;
  upside_potential: number | null;
  created_at: string;
  updated_at: string;
}

interface DCFImportModalProps {
  onImport: (dcfData: any) => void;
  trigger?: React.ReactNode;
}

export function DCFImportModal({ onImport, trigger }: DCFImportModalProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [summaries, setSummaries] = useState<DCFSummary[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [selectedSummary, setSelectedSummary] = useState<string | null>(null);

  const loadSummaries = async () => {
    setIsLoading(true);
    try {
      // Try to get a fresh session - this will attempt to refresh if needed
      let { data: { session }, error: sessionError } = await supabase.auth.getSession();
      
      // If session is null or has error, try to refresh it
      if (!session || sessionError) {
        console.log('🔄 Session invalid or missing, attempting refresh...');
        const { data: refreshData, error: refreshError } = await supabase.auth.refreshSession();
        
        if (refreshError || !refreshData.session) {
          console.error('❌ Session refresh failed:', refreshError);
          console.error('Your session has expired. Please log in again.');
          return;
        }
        
        session = refreshData.session;
        console.log('✅ Session refreshed successfully');
      }

      const response = await fetch('/api/dcf-summaries/list', {
        headers: {
          'Authorization': `Bearer ${session.access_token}`,
        },
      });

      if (response.ok) {
        const result = await response.json();
        setSummaries(result.summaries || []);
      } else if (response.status === 401) {
        console.error('Authentication failed. Please log in again.');
        await supabase.auth.signOut();
        setTimeout(() => {
          window.location.href = '/login';
        }, 2000);
      } else {
        console.error('Failed to load summaries');
      }
    } catch (error) {
      console.error('Error loading summaries:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleImport = async (summaryId: string) => {
    try {
      // Try to get a fresh session - this will attempt to refresh if needed
      let { data: { session }, error: sessionError } = await supabase.auth.getSession();
      
      // If session is null or has error, try to refresh it
      if (!session || sessionError) {
        console.log('🔄 Session invalid or missing, attempting refresh...');
        const { data: refreshData, error: refreshError } = await supabase.auth.refreshSession();
        
        if (refreshError || !refreshData.session) {
          console.error('❌ Session refresh failed:', refreshError);
          alert('Your session has expired. Please log in again.');
          await supabase.auth.signOut();
          window.location.href = '/login';
          return;
        }
        
        session = refreshData.session;
        console.log('✅ Session refreshed successfully');
      }

      // Fetch the full DCF summary data
      const response = await fetch(`/api/dcf-summaries?summaryId=${summaryId}`, {
        headers: {
          'Authorization': `Bearer ${session.access_token}`,
        },
      });

      if (response.ok) {
        const result = await response.json();
        const dcfData = result.summary;
        
        // Map DCF data to investment thesis form fields
        const mappedData = {
          // Company information
          ticker: {
            symbol: '', // User will need to fill this
            name: dcfData.company_name || '',
          },
          
          // Valuation targets from DCF
          baseCaseTarget: dcfData.estimated_value_per_share || undefined,
          baseCaseSummary: `DCF-derived fair value based on ${dcfData.company_name} financial projections. ` +
                          `Current price: $${dcfData.current_price?.toFixed(2) || 'N/A'}.`,
          
          // Price information
          purchasePrice: dcfData.current_price || 0,
          
          // Additional context from DCF assumptions
          bullCaseSummary: dcfData.growth_assumptions ? 
            `Growth assumptions: ${dcfData.growth_assumptions.substring(0, 300)}...` : '',
          
          // DCF source reference
          dcfSourceId: dcfData.id,
          dcfImportDate: new Date().toISOString(),
        };
        
        onImport(mappedData);
        setIsOpen(false);
      } else if (response.status === 401) {
        alert('Authentication failed. Please log in again.');
        await supabase.auth.signOut();
        window.location.href = '/login';
      }
    } catch (error) {
      console.error('Error importing DCF data:', error);
    }
  };

  useEffect(() => {
    if (isOpen) {
      loadSummaries();
    }
  }, [isOpen]);

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    });
  };

  const formatCurrency = (value: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      minimumFractionDigits: 2,
      maximumFractionDigits: 2
    }).format(value);
  };

  const formatPercentage = (value: number) => {
    return `${value.toFixed(1)}%`;
  };

  return (
    <Dialog open={isOpen} onOpenChange={setIsOpen}>
      <DialogTrigger asChild>
        {trigger || (
          <Button variant="outline" className="flex items-center gap-2">
            <Calculator className="h-4 w-4" />
            Import from DCF
          </Button>
        )}
      </DialogTrigger>
      <DialogContent className="max-w-4xl max-h-[80vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Calculator className="h-5 w-5" />
            Import DCF Analysis
          </DialogTitle>
        </DialogHeader>
        
        <div className="space-y-4">
          <p className="text-sm text-gray-600">
            Select a saved DCF analysis to import valuation data into your investment thesis.
          </p>
          
          {isLoading ? (
            <div className="flex justify-center py-8">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
            </div>
          ) : summaries.length === 0 ? (
            <div className="text-center py-8">
              <Calculator className="h-12 w-12 text-gray-400 mx-auto mb-4" />
              <h3 className="text-lg font-semibold text-gray-900 mb-2">No DCF Analyses Found</h3>
              <p className="text-gray-600 mb-4">
                You haven't created any DCF summaries yet. 
              </p>
              <Button 
                onClick={() => window.open('/dcf-builder', '_blank')}
                className="flex items-center gap-2"
              >
                <Calculator className="h-4 w-4" />
                Create DCF Analysis
              </Button>
            </div>
          ) : (
            <div className="space-y-3">
              {summaries.map((summary) => (
                <div
                  key={summary.id}
                  className={`border rounded-lg p-4 cursor-pointer transition-all hover:shadow-md ${
                    selectedSummary === summary.id 
                      ? 'border-blue-500 bg-blue-50' 
                      : 'border-gray-200 hover:border-gray-300'
                  }`}
                  onClick={() => setSelectedSummary(summary.id)}
                >
                  <div className="flex items-center justify-between">
                    <div className="flex-1">
                      <div className="flex items-center gap-3 mb-2">
                        <h3 className="font-semibold text-lg">{summary.company_name}</h3>
                        <span className="text-sm text-gray-500">
                          Updated {formatDate(summary.updated_at)}
                        </span>
                      </div>
                      
                      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
                        <div className="flex items-center gap-2">
                          <DollarSign className="h-4 w-4 text-green-600" />
                          <div>
                            <div className="text-gray-600">Fair Value</div>
                            <div className="font-semibold">
                              {formatCurrency(summary.estimated_value_per_share)}
                            </div>
                          </div>
                        </div>
                        
                        <div className="flex items-center gap-2">
                          <DollarSign className="h-4 w-4 text-blue-600" />
                          <div>
                            <div className="text-gray-600">Current Price</div>
                            <div className="font-semibold">
                              {formatCurrency(summary.current_price)}
                            </div>
                          </div>
                        </div>
                        
                        <div className="flex items-center gap-2">
                          <TrendingUp className={`h-4 w-4 ${
                            (summary.upside_potential || 0) > 0 ? 'text-green-600' : 'text-red-600'
                          }`} />
                          <div>
                            <div className="text-gray-600">Upside</div>
                            <div className={`font-semibold ${
                              (summary.upside_potential || 0) > 0 ? 'text-green-600' : 'text-red-600'
                            }`}>
                              {summary.upside_potential 
                                ? formatPercentage(summary.upside_potential)
                                : 'N/A'}
                            </div>
                          </div>
                        </div>
                        
                        <div className="flex items-center gap-2">
                          <div className="w-4 h-4 bg-purple-600 rounded"></div>
                          <div>
                            <div className="text-gray-600">Price vs Value</div>
                            <div className="font-semibold">
                              {formatPercentage(summary.price_as_percent_of_value * 100)}
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>
                    
                    {selectedSummary === summary.id && (
                      <div className="ml-4">
                        <Button
                          onClick={() => handleImport(summary.id)}
                          className="flex items-center gap-2"
                        >
                          Import
                          <ArrowRight className="h-4 w-4" />
                        </Button>
                      </div>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
} 