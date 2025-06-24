import { NextRequest, NextResponse } from 'next/server';

// Realistic hardcoded stock data
const stockData = {
  'AAPL': {
    quote: {
      symbol: 'AAPL',
      price: 175.43,
      change: 2.15,
      changePercent: 1.24,
      volume: 45678900,
      high: 176.20,
      low: 173.80,
      open: 174.10,
      previousClose: 173.28,
    },
    company: {
      name: 'Apple Inc.',
      description: 'Apple Inc. designs, manufactures, and markets smartphones, personal computers, tablets, wearables, and accessories worldwide. The company offers iPhone, Mac, iPad, and wearables, home, and accessories.',
      sector: 'Technology',
      industry: 'Consumer Electronics',
      employees: 164000,
      website: 'https://www.apple.com',
      logo: 'https://logo.clearbit.com/apple.com'
    }
  },
  'MSFT': {
    quote: {
      symbol: 'MSFT',
      price: 378.85,
      change: -1.25,
      changePercent: -0.33,
      volume: 23456700,
      high: 380.50,
      low: 377.20,
      open: 379.10,
      previousClose: 380.10,
    },
    company: {
      name: 'Microsoft Corporation',
      description: 'Microsoft Corporation develops, licenses, and supports software, services, devices, and solutions worldwide. The company operates through Productivity and Business Processes, Intelligent Cloud, and More Personal Computing segments.',
      sector: 'Technology',
      industry: 'Software',
      employees: 221000,
      website: 'https://www.microsoft.com',
      logo: 'https://logo.clearbit.com/microsoft.com'
    }
  },
  'GOOGL': {
    quote: {
      symbol: 'GOOGL',
      price: 142.56,
      change: 0.89,
      changePercent: 0.63,
      volume: 34567800,
      high: 143.20,
      low: 141.80,
      open: 142.10,
      previousClose: 141.67,
    },
    company: {
      name: 'Alphabet Inc.',
      description: 'Alphabet Inc. provides online advertising services in the United States, Europe, the Middle East, Africa, the Asia-Pacific, Canada, and Latin America. The company offers performance and brand advertising services.',
      sector: 'Technology',
      industry: 'Internet Content & Information',
      employees: 156500,
      website: 'https://www.google.com',
      logo: 'https://logo.clearbit.com/google.com'
    }
  },
  'AMZN': {
    quote: {
      symbol: 'AMZN',
      price: 145.24,
      change: 1.45,
      changePercent: 1.01,
      volume: 56789000,
      high: 146.10,
      low: 144.20,
      open: 144.80,
      previousClose: 143.79,
    },
    company: {
      name: 'Amazon.com Inc.',
      description: 'Amazon.com Inc. engages in the retail sale of consumer products and subscriptions in North America and internationally. The company operates through North America, International, and Amazon Web Services (AWS) segments.',
      sector: 'Consumer Cyclical',
      industry: 'Internet Retail',
      employees: 1608000,
      website: 'https://www.amazon.com',
      logo: 'https://logo.clearbit.com/amazon.com'
    }
  },
  'TSLA': {
    quote: {
      symbol: 'TSLA',
      price: 248.42,
      change: -3.20,
      changePercent: -1.27,
      volume: 78901200,
      high: 250.80,
      low: 247.10,
      open: 249.50,
      previousClose: 251.62,
    },
    company: {
      name: 'Tesla Inc.',
      description: 'Tesla Inc. designs, develops, manufactures, leases, and sells electric vehicles, and energy generation and storage systems. The company operates through Automotive and Energy Generation and Storage segments.',
      sector: 'Consumer Cyclical',
      industry: 'Auto Manufacturers',
      employees: 127855,
      website: 'https://www.tesla.com',
      logo: 'https://logo.clearbit.com/tesla.com'
    }
  },
  'META': {
    quote: {
      symbol: 'META',
      price: 334.92,
      change: 4.15,
      changePercent: 1.25,
      volume: 23456700,
      high: 335.80,
      low: 332.20,
      open: 333.10,
      previousClose: 330.77,
    },
    company: {
      name: 'Meta Platforms Inc.',
      description: 'Meta Platforms Inc. develops products that enable people to connect and share with friends and family through mobile devices, personal computers, virtual reality headsets, and wearables worldwide.',
      sector: 'Technology',
      industry: 'Internet Content & Information',
      employees: 86482,
      website: 'https://www.meta.com',
      logo: 'https://logo.clearbit.com/meta.com'
    }
  },
  'NVDA': {
    quote: {
      symbol: 'NVDA',
      price: 485.09,
      change: 8.45,
      changePercent: 1.77,
      volume: 45678900,
      high: 486.20,
      low: 482.80,
      open: 483.10,
      previousClose: 476.64,
    },
    company: {
      name: 'NVIDIA Corporation',
      description: 'NVIDIA Corporation operates as a visual computing company worldwide. The company operates through Graphics and Compute & Networking segments.',
      sector: 'Technology',
      industry: 'Semiconductors',
      employees: 26400,
      website: 'https://www.nvidia.com',
      logo: 'https://logo.clearbit.com/nvidia.com'
    }
  },
  'NFLX': {
    quote: {
      symbol: 'NFLX',
      price: 492.42,
      change: -2.15,
      changePercent: -0.43,
      volume: 12345600,
      high: 494.20,
      low: 491.80,
      open: 492.10,
      previousClose: 494.57,
    },
    company: {
      name: 'Netflix Inc.',
      description: 'Netflix Inc. provides entertainment services. The company engages in the internet delivery of TV shows and movies directly on TVs, computers, and mobile devices in the United States and internationally.',
      sector: 'Communication Services',
      industry: 'Entertainment',
      employees: 12800,
      website: 'https://www.netflix.com',
      logo: 'https://logo.clearbit.com/netflix.com'
    }
  }
};

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const symbols = searchParams.get('symbols');
    
    if (!symbols) {
      return NextResponse.json({ error: 'Symbols parameter is required' }, { status: 400 });
    }

    const symbolArray = symbols.split(',').map(s => s.trim().toUpperCase());
    
    // Return hardcoded data for requested symbols
    const results = symbolArray
      .map(symbol => stockData[symbol as keyof typeof stockData])
      .filter(data => data !== undefined);

    return NextResponse.json({
      success: true,
      data: results,
      count: results.length
    });

  } catch (error) {
    console.error('Error in stocks API:', error);
    return NextResponse.json(
      { error: 'Failed to fetch stock data' },
      { status: 500 }
    );
  }
} 