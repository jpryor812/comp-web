import { NextRequest, NextResponse } from 'next/server';
import { restClient } from '@polygon.io/client-js';

const polygonClient = restClient(process.env.NEXT_PUBLIC_POLYGON_API_KEY || '');

export async function GET(request: NextRequest) {
  try {
    const results = [];
    
    // Test 1: Company details (should work on free tier)
    try {
      const companyResponse = await polygonClient.reference.tickerDetails('AAPL');
      results.push({
        test: 'Company Details',
        success: true,
        data: {
          name: companyResponse.results?.name,
          description: companyResponse.results?.description?.substring(0, 100) + '...',
          sector: (companyResponse.results as any)?.sector
        }
      });
    } catch (error) {
      results.push({
        test: 'Company Details',
        success: false,
        error: error instanceof Error ? error.message : 'Unknown error'
      });
    }

    // Test 2: Previous day's close (should work on free tier)
    try {
      const prevCloseResponse = await polygonClient.stocks.previousClose('AAPL');
      results.push({
        test: 'Previous Day Close',
        success: true,
        data: {
          close: prevCloseResponse.results?.[0]?.c,
          volume: prevCloseResponse.results?.[0]?.v,
          high: prevCloseResponse.results?.[0]?.h,
          low: prevCloseResponse.results?.[0]?.l
        }
      });
    } catch (error) {
      results.push({
        test: 'Previous Day Close',
        success: false,
        error: error instanceof Error ? error.message : 'Unknown error'
      });
    }

    // Test 3: Real-time quote (requires premium)
    try {
      const quoteResponse = await polygonClient.stocks.lastQuote('AAPL');
      results.push({
        test: 'Real-time Quote',
        success: true,
        data: {
          price: quoteResponse.results?.P,
          timestamp: quoteResponse.results?.t
        }
      });
    } catch (error) {
      results.push({
        test: 'Real-time Quote',
        success: false,
        error: error instanceof Error ? error.message : 'Unknown error'
      });
    }

    return NextResponse.json({
      success: true,
      apiKey: process.env.NEXT_PUBLIC_POLYGON_API_KEY ? 'Present' : 'Missing',
      results
    });

  } catch (error) {
    return NextResponse.json({
      success: false,
      error: error instanceof Error ? error.message : 'Unknown error'
    }, { status: 500 });
  }
} 