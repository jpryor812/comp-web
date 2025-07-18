import { NextRequest, NextResponse } from 'next/server';

export async function GET(request: NextRequest) {
  try {
    // Verify the request is coming from a cron job service
    const authHeader = request.headers.get('authorization');
    if (authHeader !== `Bearer ${process.env.CRON_SECRET}`) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const now = new Date();
    const hour = now.getHours();
    const minute = now.getMinutes();

    // Determine which summary to generate based on time (EST)
    let summaryType: 'morning' | 'evening';
    
    if (hour === 8 && minute === 0) {
      summaryType = 'morning';
    } else if (hour === 16 && minute === 30) {
      summaryType = 'evening';
    } else {
      return NextResponse.json({ 
        message: 'Not the right time for summary generation',
        currentTime: now.toISOString()
      });
    }

    // Call the generate API
    const generateResponse = await fetch(
      `${process.env.NEXTAUTH_URL || 'http://localhost:3000'}/api/market-summaries/generate`,
      {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ type: summaryType }),
      }
    );

    const result = await generateResponse.json();

    if (!generateResponse.ok) {
      console.error('Failed to generate market summary:', result);
      return NextResponse.json({ 
        error: 'Failed to generate summary',
        details: result 
      }, { status: 500 });
    }

    return NextResponse.json({ 
      success: true,
      summaryType,
      timestamp: now.toISOString(),
      result 
    });

  } catch (error) {
    console.error('Cron job error:', error);
    return NextResponse.json({ 
      error: 'Cron job failed',
      details: error instanceof Error ? error.message : 'Unknown error'
    }, { status: 500 });
  }
}

// Allow manual triggering for testing (remove in production)
export async function POST(request: NextRequest) {
  try {
    const { type, force } = await request.json();
    
    if (!force) {
      return NextResponse.json({ error: 'Manual triggering requires force=true' }, { status: 400 });
    }

    if (!type || !['morning', 'evening'].includes(type)) {
      return NextResponse.json({ error: 'Invalid or missing summary type' }, { status: 400 });
    }

    // Call the generate API
    const generateResponse = await fetch(
      `${process.env.NEXTAUTH_URL || 'http://localhost:3000'}/api/market-summaries/generate`,
      {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ type }),
      }
    );

    const result = await generateResponse.json();

    return NextResponse.json({
      success: true,
      type,
      manually_triggered: true,
      result
    });

  } catch (error) {
    console.error('Manual trigger error:', error);
    return NextResponse.json({ 
      error: 'Manual trigger failed',
      details: error instanceof Error ? error.message : 'Unknown error'
    }, { status: 500 });
  }
} 