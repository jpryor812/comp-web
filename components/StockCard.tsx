'use client';

import { TrendingUp, TrendingDown, Building, Globe, Users } from 'lucide-react';
import { StockData } from '@/lib/polygon';

interface StockCardProps {
  stock: StockData;
  onSelect?: (stock: StockData) => void;
  selected?: boolean;
}

export function StockCard({ stock, onSelect, selected = false }: StockCardProps) {
  const { quote, company } = stock;
  const isPositive = quote.change >= 0;
  const isNegative = quote.change < 0;

  return (
    <div
      className={`relative p-6 rounded-2xl border-2 transition-all duration-300 cursor-pointer group ${
        selected
          ? 'bg-purple-50 border-purple-400 shadow-xl scale-[1.02]'
          : 'bg-white border-gray-100 hover:border-purple-300 hover:shadow-lg hover:scale-[1.01]'
      }`}
      onClick={() => onSelect?.(stock)}
    >
      {/* Header with symbol and price */}
      <div className="flex items-center justify-between mb-4">
        <div>
          <h3 className="text-2xl font-bold text-gray-900">{quote.symbol}</h3>
          <p className="text-sm text-gray-600 truncate">{company.name}</p>
        </div>
        <div className="text-right">
          <div className="text-2xl font-bold text-gray-900">
            ${quote.price.toFixed(2)}
          </div>
          <div className={`flex items-center text-sm font-semibold ${
            isPositive ? 'text-green-600' : isNegative ? 'text-red-600' : 'text-gray-600'
          }`}>
            {isPositive ? (
              <TrendingUp className="h-4 w-4 mr-1" />
            ) : isNegative ? (
              <TrendingDown className="h-4 w-4 mr-1" />
            ) : null}
            {isPositive ? '+' : ''}{quote.change.toFixed(2)} ({quote.changePercent.toFixed(2)}%)
          </div>
        </div>
      </div>

      {/* Company info */}
      <div className="space-y-3 mb-4">
        <div className="flex items-center text-sm text-gray-600">
          <Building className="h-4 w-4 mr-2 text-gray-400" />
          <span className="truncate">{company.sector || 'N/A'}</span>
        </div>
        {company.website && (
          <div className="flex items-center text-sm text-gray-600">
            <Globe className="h-4 w-4 mr-2 text-gray-400" />
            <span className="truncate">{company.website}</span>
          </div>
        )}
        {company.employees > 0 && (
          <div className="flex items-center text-sm text-gray-600">
            <Users className="h-4 w-4 mr-2 text-gray-400" />
            <span>{company.employees.toLocaleString()} employees</span>
          </div>
        )}
      </div>

      {/* Trading stats */}
      <div className="grid grid-cols-2 gap-4 pt-4 border-t border-gray-100">
        <div>
          <p className="text-xs text-gray-500 uppercase tracking-wide">Volume</p>
          <p className="text-sm font-semibold text-gray-900">
            {quote.volume.toLocaleString()}
          </p>
        </div>
        <div>
          <p className="text-xs text-gray-500 uppercase tracking-wide">Range</p>
          <p className="text-sm font-semibold text-gray-900">
            ${quote.low.toFixed(2)} - ${quote.high.toFixed(2)}
          </p>
        </div>
      </div>

      {/* Description */}
      {company.description && (
        <div className="mt-4 pt-4 border-t border-gray-100">
          <p className="text-sm text-gray-600 line-clamp-2">
            {company.description}
          </p>
        </div>
      )}

      {/* Selection indicator */}
      {selected && (
        <div className="absolute top-4 right-4 w-3 h-3 bg-purple-500 rounded-full"></div>
      )}
    </div>
  );
} 