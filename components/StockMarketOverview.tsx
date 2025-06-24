'use client';

import { useState, useEffect } from 'react';
import { Search, RefreshCw, TrendingUp, TrendingDown, Filter } from 'lucide-react';
import { StockCard } from './StockCard';
import { getMultipleStocks, COMPETITION_STOCKS, StockData } from '@/lib/polygon';

interface StockMarketOverviewProps {
  onStockSelect?: (stock: StockData) => void;
  selectedStock?: StockData;
  customStocks?: string[];
}

export function StockMarketOverview({ 
  onStockSelect, 
  selectedStock, 
  customStocks 
}: StockMarketOverviewProps) {
  const [stocks, setStocks] = useState<StockData[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [filter, setFilter] = useState<'all' | 'gainers' | 'losers'>('all');

  const stocksToFetch = customStocks || COMPETITION_STOCKS;

  const fetchStocks = async () => {
    setLoading(true);
    setError(null);
    try {
      const stockData = await getMultipleStocks(stocksToFetch);
      setStocks(stockData);
    } catch (err) {
      setError('Failed to fetch stock data. Please check your API key and try again.');
      console.error('Error fetching stocks:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchStocks();
    
    // Auto-refresh every 30 seconds
    const interval = setInterval(fetchStocks, 30000);
    return () => clearInterval(interval);
  }, [stocksToFetch]);

  const filteredStocks = stocks.filter(stock => {
    const matchesSearch = stock.quote.symbol.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         stock.company.name.toLowerCase().includes(searchTerm.toLowerCase());
    
    const matchesFilter = filter === 'all' ||
                         (filter === 'gainers' && stock.quote.change > 0) ||
                         (filter === 'losers' && stock.quote.change < 0);
    
    return matchesSearch && matchesFilter;
  });

  const marketSummary = {
    totalStocks: stocks.length,
    gainers: stocks.filter(s => s.quote.change > 0).length,
    losers: stocks.filter(s => s.quote.change < 0).length,
    unchanged: stocks.filter(s => s.quote.change === 0).length,
  };

  if (loading && stocks.length === 0) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-center">
          <RefreshCw className="h-8 w-8 animate-spin mx-auto text-purple-600 mb-4" />
          <p className="text-gray-600">Loading market data...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="text-center p-8">
        <div className="text-red-600 mb-4">
          <p className="font-semibold">Error loading stock data</p>
          <p className="text-sm">{error}</p>
        </div>
        <button
          onClick={fetchStocks}
          className="px-4 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700 transition-colors"
        >
          Try Again
        </button>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header with market summary */}
      <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-2xl font-bold text-gray-900">Market Overview</h2>
          <button
            onClick={fetchStocks}
            disabled={loading}
            className="flex items-center gap-2 px-4 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700 transition-colors disabled:opacity-50"
          >
            <RefreshCw className={`h-4 w-4 ${loading ? 'animate-spin' : ''}`} />
            Refresh
          </button>
        </div>
        
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <div className="text-center p-3 bg-gray-50 rounded-lg">
            <p className="text-sm text-gray-600">Total</p>
            <p className="text-xl font-bold text-gray-900">{marketSummary.totalStocks}</p>
          </div>
          <div className="text-center p-3 bg-green-50 rounded-lg">
            <p className="text-sm text-green-600">Gainers</p>
            <p className="text-xl font-bold text-green-700">{marketSummary.gainers}</p>
          </div>
          <div className="text-center p-3 bg-red-50 rounded-lg">
            <p className="text-sm text-red-600">Losers</p>
            <p className="text-xl font-bold text-red-700">{marketSummary.losers}</p>
          </div>
          <div className="text-center p-3 bg-gray-50 rounded-lg">
            <p className="text-sm text-gray-600">Unchanged</p>
            <p className="text-xl font-bold text-gray-900">{marketSummary.unchanged}</p>
          </div>
        </div>
      </div>

      {/* Search and filter bar */}
      <div className="bg-white rounded-2xl p-4 shadow-sm border border-gray-100">
        <div className="flex flex-col md:flex-row gap-4">
          <div className="relative flex-grow">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-gray-400" />
            <input
              type="text"
              placeholder="Search stocks by symbol or company name..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-10 pr-4 py-3 rounded-xl border-2 border-gray-100 focus:outline-none focus:ring-2 focus:ring-purple-400 focus:border-transparent transition-all"
            />
          </div>
          
          <div className="flex gap-2">
            {[
              { key: 'all', label: 'All', icon: null },
              { key: 'gainers', label: 'Gainers', icon: TrendingUp },
              { key: 'losers', label: 'Losers', icon: TrendingDown }
            ].map(({ key, label, icon: Icon }) => (
              <button
                key={key}
                onClick={() => setFilter(key as any)}
                className={`flex items-center gap-2 px-4 py-3 rounded-xl font-semibold text-sm transition-colors ${
                  filter === key
                    ? 'bg-purple-600 text-white'
                    : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                }`}
              >
                {Icon && <Icon className="h-4 w-4" />}
                {label}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Stocks grid */}
      {filteredStocks.length === 0 ? (
        <div className="text-center py-12">
          <p className="text-gray-500">No stocks found matching your criteria.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          {filteredStocks.map((stock) => (
            <StockCard
              key={stock.quote.symbol}
              stock={stock}
              onSelect={onStockSelect}
              selected={selectedStock?.quote.symbol === stock.quote.symbol}
            />
          ))}
        </div>
      )}

      {/* Loading indicator for refresh */}
      {loading && stocks.length > 0 && (
        <div className="flex items-center justify-center py-4">
          <RefreshCw className="h-6 w-6 animate-spin text-purple-600 mr-2" />
          <span className="text-gray-600">Updating...</span>
        </div>
      )}
    </div>
  );
} 