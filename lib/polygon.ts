import { restClient } from '@polygon.io/client-js';

// Initialize the Polygon client
const polygonClient = restClient(process.env.NEXT_PUBLIC_POLYGON_API_KEY || '');

export interface StockQuote {
  symbol: string;
  price: number;
  change: number;
  changePercent: number;
  volume: number;
  marketCap?: number;
  high: number;
  low: number;
  open: number;
  previousClose: number;
}

export interface CompanyInfo {
  name: string;
  description: string;
  sector: string;
  industry: string;
  employees: number;
  website: string;
  logo?: string;
}

export interface StockData {
  quote: StockQuote;
  company: CompanyInfo;
}

// Fetch real-time stock quote
export async function getStockQuote(symbol: string): Promise<StockQuote | null> {
  try {
    // Get the last trade for current price
    const lastTradeResponse = await polygonClient.stocks.lastTrade(symbol);
    
    // Get previous day's close
    const prevCloseResponse = await polygonClient.stocks.previousClose(symbol);
    
    if (lastTradeResponse.results && prevCloseResponse.results) {
      const lastTrade = lastTradeResponse.results;
      const prevClose = prevCloseResponse.results[0];
      
      const currentPrice = lastTrade.p || 0;
      const previousClose = prevClose.c || 0;
      const change = currentPrice - previousClose;
      const changePercent = previousClose > 0 ? (change / previousClose) * 100 : 0;
      
      return {
        symbol: symbol.toUpperCase(),
        price: currentPrice,
        change: change,
        changePercent: changePercent,
        volume: prevClose.v || 0,
        high: prevClose.h || 0,
        low: prevClose.l || 0,
        open: prevClose.o || 0,
        previousClose: previousClose,
      };
    }
    return null;
  } catch (error) {
    console.error(`Error fetching quote for ${symbol}:`, error);
    return null;
  }
}

// Fetch company information
export async function getCompanyInfo(symbol: string): Promise<CompanyInfo | null> {
  try {
    const response = await polygonClient.reference.tickerDetails(symbol);
    
    if (response.results) {
      const company = response.results;
      return {
        name: company.name || symbol,
        description: company.description || '',
        sector: (company as any).sector || '',
        industry: (company as any).industry || '',
        employees: (company as any).employees || 0,
        website: company.homepage_url || '',
        logo: company.branding?.logo_url,
      };
    }
    return null;
  } catch (error) {
    console.error(`Error fetching company info for ${symbol}:`, error);
    return null;
  }
}

// Fetch multiple stocks using our API route
export async function getMultipleStocks(symbols: string[]): Promise<StockData[]> {
  try {
    const symbolsParam = symbols.join(',');
    const response = await fetch(`/api/stocks?symbols=${encodeURIComponent(symbolsParam)}`);
    
    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }
    
    const result = await response.json();
    
    if (result.success) {
      return result.data;
    } else {
      throw new Error(result.error || 'Failed to fetch stock data');
    }
  } catch (error) {
    console.error('Error fetching multiple stocks:', error);
    return [];
  }
}

// Fetch single stock data
export async function getStockData(symbol: string): Promise<StockData | null> {
  try {
    const stocks = await getMultipleStocks([symbol]);
    return stocks.length > 0 ? stocks[0] : null;
  } catch (error) {
    console.error(`Error fetching stock data for ${symbol}:`, error);
    return null;
  }
}

// Get popular stocks for competitions
export const POPULAR_STOCKS = [
  'AAPL', 'MSFT', 'GOOGL', 'AMZN', 'TSLA', 'META', 'NVDA', 'NFLX',
  'JPM', 'JNJ', 'V', 'PG', 'UNH', 'HD', 'DIS', 'PYPL'
];

// Get competition-specific stocks (you can customize this)
export const COMPETITION_STOCKS = [
  'AAPL', 'MSFT', 'GOOGL', 'AMZN', 'TSLA', 'META', 'NVDA', 'NFLX'
]; 