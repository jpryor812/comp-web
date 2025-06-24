"use client";

import { useState } from 'react';
import { StockMarketOverview } from "@/components/StockMarketOverview";
import { StockData } from "@/lib/polygon";

export default function StocksPage() {
  const [selectedStock, setSelectedStock] = useState<StockData | undefined>();

  const handleStockSelect = (stock: StockData) => {
    setSelectedStock(stock);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-purple-50/20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        
        {/* Header */}
        <div className="text-center mb-8">
          <h1 className="text-4xl font-extrabold tracking-tight sm:text-3xl md:text-4xl bg-clip-text text-transparent bg-gradient-to-r from-purple-600 to-blue-500">
            Stock Market
          </h1>
          <p className="mt-2 max-w-md mx-auto text-base text-gray-500 sm:text-md md:text-lg md:max-w-3xl">
            Real-time stock data for your investment research and competitions
          </p>
        </div>

        {/* Stock Market Overview */}
        <div className="mb-8">
          <StockMarketOverview 
            onStockSelect={handleStockSelect}
            selectedStock={selectedStock}
          />
        </div>

        {/* Selected Stock Details */}
        {selectedStock && (
          <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
            <h3 className="text-xl font-bold text-gray-900 mb-4">
              {selectedStock.quote.symbol} - {selectedStock.company.name}
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
              <div>
                <p className="text-sm text-gray-500 uppercase tracking-wide">Current Price</p>
                <p className="text-2xl font-bold text-gray-900">
                  ${selectedStock.quote.price.toFixed(2)}
                </p>
              </div>
              <div>
                <p className="text-sm text-gray-500 uppercase tracking-wide">Change</p>
                <p className={`text-xl font-semibold ${
                  selectedStock.quote.change >= 0 ? 'text-green-600' : 'text-red-600'
                }`}>
                  {selectedStock.quote.change >= 0 ? '+' : ''}{selectedStock.quote.change.toFixed(2)} ({selectedStock.quote.changePercent.toFixed(2)}%)
                </p>
              </div>
              <div>
                <p className="text-sm text-gray-500 uppercase tracking-wide">Volume</p>
                <p className="text-xl font-semibold text-gray-900">
                  {selectedStock.quote.volume.toLocaleString()}
                </p>
              </div>
              <div>
                <p className="text-sm text-gray-500 uppercase tracking-wide">Sector</p>
                <p className="text-xl font-semibold text-gray-900">
                  {selectedStock.company.sector || 'N/A'}
                </p>
              </div>
            </div>
            
            {selectedStock.company.description && (
              <div className="mt-6 pt-6 border-t border-gray-100">
                <p className="text-sm text-gray-500 uppercase tracking-wide mb-2">Company Description</p>
                <p className="text-gray-700 leading-relaxed">
                  {selectedStock.company.description}
                </p>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
