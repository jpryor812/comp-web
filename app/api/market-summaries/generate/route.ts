import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@supabase/supabase-js';

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.SUPABASE_SERVICE_ROLE_KEY!
);

async function generateMarketSummary(summaryType: 'morning' | 'evening'): Promise<string> {
  const prompts = {
    morning: `You are a financial market analyst providing an 8:00 AM EST pre-market briefing. Search for and analyze the latest overnight financial news, pre-market futures movements, and key events scheduled for today before the 9:30 AM market open. Create a comprehensive market summary that includes:

1. **Pre-Market Headlines**: The biggest overnight and early morning news stories that could impact markets today
2. **What to Watch Today**: Key events, earnings releases, economic data, and market catalysts scheduled for today  
3. **Pre-Market Sentiment**: Overall tone and investor sentiment based on futures activity and overnight news

Format this as a professional, engaging pre-market briefing for finance students. Keep it informative yet accessible. Focus on what's happening before the market opens and what to expect during the trading day.`,
    
    evening: `You are a financial market analyst providing a 4:30 PM EST post-market wrap-up. Search for and analyze today's market performance, closing prices, after-hours activity, and the day's major financial news. Create a comprehensive market summary that includes:

1. **Market Recap**: What happened in the markets today, key price movements, and closing performance
2. **Major Headlines**: The biggest news stories that drove market action throughout the trading day
3. **Tomorrow's Outlook**: What to watch for in tomorrow's pre-market and trading session, including any after-hours developments

Format this as a professional, engaging end-of-day wrap-up for finance students. Keep it informative yet accessible. Focus on today's actual market performance and set expectations for tomorrow.`
  };

  const response = await fetch('https://api.perplexity.ai/chat/completions', {
    method: 'POST',
    headers: {
      'Authorization': `Bearer ${process.env.PERPLEXITY_API_KEY}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      model: 'sonar',
      messages: [
        {
          role: 'system',
          content: 'You are an expert financial market analyst who creates engaging, educational market summaries for finance students using real-time information.'
        },
        {
          role: 'user',
          content: prompts[summaryType]
        }
      ],
      max_tokens: 1500,
      temperature: 0.7,
    }),
  });

  if (!response.ok) {
    const errorBody = await response.text();
    console.error('Perplexity API error:', errorBody);
    throw new Error(`Perplexity API error: ${response.status} - ${errorBody}`);
  }

  const data = await response.json();
  return data.choices[0].message.content || '';
}

export async function POST(request: NextRequest) {
  try {
    const { type } = await request.json();
    
    if (!type || !['morning', 'evening'].includes(type)) {
      return NextResponse.json({ error: 'Invalid summary type' }, { status: 400 });
    }

    const today = new Date().toISOString().split('T')[0];

    // Check if summary already exists for today
    const { data: existing } = await supabase
      .from('market_summaries')
      .select('*')
      .eq('date', today)
      .eq('summary_type', type)
      .single();

    if (existing) {
      return NextResponse.json({ 
        message: 'Summary already exists for today',
        summary: existing 
      });
    }

    // Generate AI summary using Perplexity's real-time search capabilities
    const summary = await generateMarketSummary(type as 'morning' | 'evening');

    // Store in database
    const { data, error } = await supabase
      .from('market_summaries')
      .insert({
        date: today,
        summary_type: type,
        content: summary
      })
      .select()
      .single();

    if (error) {
      console.error('Error storing summary:', error);
      return NextResponse.json({ error: 'Failed to store summary' }, { status: 500 });
    }

    return NextResponse.json({ 
      message: 'Summary generated successfully',
      summary: data 
    });

  } catch (error) {
    console.error('Error generating market summary:', error);
    return NextResponse.json({ 
      error: 'Failed to generate market summary',
      details: error instanceof Error ? error.message : 'Unknown error'
    }, { status: 500 });
  }
} 