'use client';

import React, { useState } from 'react';
import MiniLineChart from '@/components/ui/MiniLineChart';

// --- Types ---
type StockSymbol = 'AAPL' | 'TSLA' | 'GOOGL';
interface StockInfo {
  price: number;
  change: number;
  changePercent: number;
  name: string;
  logo: string;
}
interface Holding {
  symbol: StockSymbol;
  shares: number;
}

type Period = '1D' | '1W' | '1M' | 'YTD' | '1Y';

// --- Helpers for fake data ---
function generateFakeData(points: number, start: number, volatility: number): number[] {
  let arr = [start];
  for (let i = 1; i < points; i++) {
    const last = arr[i - 1];
    // Random walk with volatility
    arr.push(last * (1 + (Math.random() - 0.5) * volatility));
  }
  return arr;
}

function normalizeToPercent(data: number[]): number[] {
  const start = data[0];
  return data.map(v => ((v - start) / start) * 100);
}

// --- Mock user portfolio holdings (per competition) ---
const userPortfolio: {
  competition: string;
  holdings: Holding[];
} = {
  competition: 'Spring Stock Challenge',
  holdings: [
    { symbol: 'AAPL', shares: 5 },
    { symbol: 'TSLA', shares: 2 },
    { symbol: 'GOOGL', shares: 3 },
  ],
};

// --- Hardcoded stock data (copy from API route for static use) ---
const stockData: Record<StockSymbol, StockInfo> = {
  AAPL: {
    price: 175.43,
    change: 2.15,
    changePercent: 1.24,
    name: 'Apple Inc.',
    logo: 'https://logo.clearbit.com/apple.com',
  },
  TSLA: {
    price: 248.42,
    change: -3.20,
    changePercent: -1.27,
    name: 'Tesla Inc.',
    logo: 'https://logo.clearbit.com/tesla.com',
  },
  GOOGL: {
    price: 142.56,
    change: 0.89,
    changePercent: 0.63,
    name: 'Alphabet Inc.',
    logo: 'https://logo.clearbit.com/google.com',
  },
};

// --- Generate fake portfolio data for each period ---
const baseValue = 1000;
const fakePortfolioData: Record<Period, number[]> = {
  '1D': generateFakeData(12, baseValue, 0.004), // 12 points for 1D (e.g., every 30 min)
  '1W': generateFakeData(7, baseValue, 0.012),  // 7 days
  '1M': generateFakeData(30, baseValue, 0.025), // 30 days
  'YTD': generateFakeData(26, baseValue, 0.03), // 26 weeks
  '1Y': generateFakeData(12, baseValue, 0.04),  // 12 months
};

// --- Generate fake stock data for each period ---
const fakeStockData: Record<StockSymbol, Record<Period, number[]>> = {
  AAPL: {
    '1D': generateFakeData(12, 175, 0.004),
    '1W': generateFakeData(7, 175, 0.012),
    '1M': generateFakeData(30, 175, 0.025),
    'YTD': generateFakeData(26, 175, 0.03),
    '1Y': generateFakeData(12, 175, 0.04),
  },
  TSLA: {
    '1D': generateFakeData(12, 248, 0.004),
    '1W': generateFakeData(7, 248, 0.012),
    '1M': generateFakeData(30, 248, 0.025),
    'YTD': generateFakeData(26, 248, 0.03),
    '1Y': generateFakeData(12, 248, 0.04),
  },
  GOOGL: {
    '1D': generateFakeData(12, 142, 0.004),
    '1W': generateFakeData(7, 142, 0.012),
    '1M': generateFakeData(30, 142, 0.025),
    'YTD': generateFakeData(26, 142, 0.03),
    '1Y': generateFakeData(12, 142, 0.04),
  },
};

const periodLabels: Record<Period, string> = {
  '1D': '1D',
  '1W': '1W',
  '1M': '1M',
  'YTD': 'YTD',
  '1Y': '1Y',
};

const periodOrder: Period[] = ['1D', '1W', '1M', 'YTD', '1Y'];
const periodDisplay: Record<Period, string> = {
  '1D': 'Today',
  '1W': 'This Week',
  '1M': 'This Month',
  'YTD': 'Year to Date',
  '1Y': 'This Year',
};

// --- Calculate portfolio value and daily change ---
const portfolioStats = userPortfolio.holdings.reduce(
  (acc, { symbol, shares }) => {
    const stock = stockData[symbol];
    if (!stock) return acc;
    const value = stock.price * shares;
    const change = stock.change * shares;
    const prevValue = (stock.price - stock.change) * shares;
    acc.totalValue += value;
    acc.totalChange += change;
    acc.prevValue += prevValue;
    return acc;
  },
  { totalValue: 0, totalChange: 0, prevValue: 0 }
);
const totalChangePercent =
  portfolioStats.prevValue > 0
    ? (portfolioStats.totalChange / portfolioStats.prevValue) * 100
    : 0;

export default function PortfolioPage() {
  // Independent state for portfolio and stock list
  const [portfolioPeriod, setPortfolioPeriod] = useState<Period>('1D');
  const [stockPeriod, setStockPeriod] = useState<Period>('1D');

  // Portfolio chart data
  const rawData = fakePortfolioData[portfolioPeriod];
  const chartData = normalizeToPercent(rawData);
  // Portfolio period gain/loss
  const periodStart = rawData[0];
  const periodEnd = rawData[rawData.length - 1];
  const periodChange = periodEnd - periodStart;
  const periodChangePercent = periodStart !== 0 ? (periodChange / periodStart) * 100 : 0;
  const isUp = periodChange >= 0;
  const baseline = isUp ? 0.4 : 0.6;

  return (
    <div className="min-h-screen bg-gradient-to-b from-white to-blue-50 py-10 px-4">
      {/* Portfolio Value Card */}
      <div className="max-w-xl mx-auto mb-8">
        <div className="rounded-2xl shadow-lg bg-white p-8 flex flex-col items-center text-center">
          <div className="text-gray-500 text-lg mb-2">Your Portfolio</div>
          <div className="text-4xl font-bold mb-1">
            ${portfolioStats.totalValue.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })} <span className="text-lg font-medium text-gray-400">USD</span>
          </div>
          <div className={`text-lg font-semibold ${isUp ? 'text-green-600' : 'text-red-600'}`}> 
            {isUp ? '+' : ''}
            {periodChange.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
            &nbsp;({isUp ? '+' : ''}{periodChangePercent.toFixed(2)}%) {periodDisplay[portfolioPeriod]}
          </div>
          {/* Chart */}
          <div className="w-full mt-6 flex flex-col items-center">
            <MiniLineChart data={chartData} width={320} height={90} positiveColor="#10B981" negativeColor="#EF4444" baseline={baseline} />
            <div className="flex justify-center gap-3 mt-2">
              {periodOrder.map(period => (
                <button
                  key={period}
                  className={`text-xs px-2 py-1 rounded font-medium transition-colors ${portfolioPeriod === period ? 'bg-green-100 text-green-700 border border-green-300' : 'text-gray-400 hover:bg-gray-100'}`}
                  onClick={() => setPortfolioPeriod(period)}
                >
                  {periodLabels[period]}
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Stock List Period Selector */}
      <div className="max-w-2xl mx-auto mb-2 flex justify-end">
        <div className="flex gap-2">
          {periodOrder.map(period => (
            <button
              key={period}
              className={`text-xs px-2 py-1 rounded font-medium transition-colors ${stockPeriod === period ? 'bg-green-100 text-green-700 border border-green-300' : 'text-gray-400 hover:bg-gray-100'}`}
              onClick={() => setStockPeriod(period)}
            >
              {periodLabels[period]}
            </button>
          ))}
        </div>
      </div>

      {/* Holdings List */}
      <div className="max-w-2xl mx-auto space-y-4">
        {userPortfolio.holdings.map(({ symbol, shares }) => {
          const stock = stockData[symbol];
          if (!stock) return null;
          const holdingValue = stock.price * shares;
          // Stock chart data for selected period
          const stockRawData = fakeStockData[symbol][stockPeriod];
          const stockChartData = normalizeToPercent(stockRawData);
          const stockChange = stockRawData[stockRawData.length - 1] - stockRawData[0];
          const stockIsUp = stockChange >= 0;
          const stockBaseline = stockIsUp ? 0.4 : 0.6;
          return (
            <div key={symbol} className="flex items-center justify-between bg-white rounded-xl shadow p-5 hover:shadow-lg transition-all">
              <div className="flex items-center gap-4">
                <img src={stock.logo} alt={symbol} className="w-10 h-10 rounded-full bg-gray-100" />
                <div>
                  <div className="font-bold text-lg">{symbol}</div>
                  <div className="text-gray-500 text-sm">{stock.name}</div>
                </div>
              </div>
              {/* Mini chart for stock */}
              <div className="mx-4">
                <MiniLineChart data={stockChartData} width={80} height={32} positiveColor="#10B981" negativeColor="#EF4444" baseline={stockBaseline} />
              </div>
              <div className="flex flex-col items-end min-w-[120px]">
                <div className="font-bold text-xl">${stock.price.toFixed(2)}</div>
                <div className={
                  stock.change >= 0 ? 'text-green-600 font-semibold text-sm' : 'text-red-600 font-semibold text-sm'
                }>
                  {stock.change >= 0 ? '+' : ''}{stock.change.toFixed(2)}
                  &nbsp;({stock.changePercent >= 0 ? '+' : ''}{stock.changePercent.toFixed(2)}%)
                </div>
              </div>
              <div className="flex flex-col items-end min-w-[90px]">
                <div className="text-gray-700 font-medium">{shares} shares</div>
                <div className="text-gray-500 text-sm">${holdingValue.toFixed(2)}</div>
              </div>
              <div className="ml-4">
                <span className="text-yellow-400 text-2xl">★</span>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
