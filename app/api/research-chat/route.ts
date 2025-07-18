import { NextRequest, NextResponse } from 'next/server';

export async function POST(request: NextRequest) {
  try {
    const { messages, max_tokens = 1200 } = await request.json();

    if (!messages || !Array.isArray(messages)) {
      return NextResponse.json({ error: 'Messages array is required' }, { status: 400 });
    }

    const response = await fetch('https://api.perplexity.ai/chat/completions', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${process.env.PERPLEXITY_API_KEY}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        model: 'sonar-reasoning',
        messages: [
          {
            role: 'system',
            content: 'You are a knowledgeable financial research assistant. Provide concise, accurate analysis on companies, markets, and financial topics. Use real-time data when available and cite sources. Structure your responses clearly with key insights, data points, and risk factors. Keep your analysis focused and actionable.'
          },
          ...messages
        ],
        max_tokens,
        temperature: 0.3, // Lower temperature for more factual responses
      }),
    });

    if (!response.ok) {
      const errorBody = await response.text();
      console.error('Perplexity API error:', errorBody);
      return NextResponse.json({ 
        error: 'Failed to get response from AI',
        details: errorBody 
      }, { status: response.status });
    }

    const data = await response.json();
    
    // Extract the actual response content, filtering out thinking text
    let messageContent = data.choices[0].message.content || 'No response received';
    
    // Remove complete thinking tags and ALL content between them (case insensitive)
    messageContent = messageContent.replace(/<think>[\s\S]*?<\/think>/gi, '');
    
    // Handle cases where thinking tag is not closed (truncated response) 
    messageContent = messageContent.replace(/<think>[\s\S]*$/gi, '');
    
    // Also handle variations without closing tag
    messageContent = messageContent.replace(/^[\s\S]*?<\/think>/gi, '');
    
    // Remove any remaining think tags
    messageContent = messageContent.replace(/<\/?think>/gi, '');
    
    // Clean up any extra whitespace, newlines, and dashes at the beginning/end
    messageContent = messageContent.replace(/^[\s\-]+|[\s\-]+$/g, '').trim();
    
    // If the content is empty after filtering, provide a fallback
    if (!messageContent || messageContent.length < 10) {
      messageContent = 'I apologize, but I encountered an issue processing your request. Please try rephrasing your question or asking for a shorter response.';
    }
    
    return NextResponse.json({
      success: true,
      message: messageContent,
      usage: data.usage
    });

  } catch (error) {
    console.error('Research chat error:', error);
    return NextResponse.json({ 
      error: 'Internal server error',
      details: error instanceof Error ? error.message : 'Unknown error'
    }, { status: 500 });
  }
} 