import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@supabase/supabase-js';

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.SUPABASE_SERVICE_ROLE_KEY!
);

export async function DELETE(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const date = searchParams.get('date');
    const type = searchParams.get('type');

    if (!date) {
      return NextResponse.json({ error: 'Date parameter required' }, { status: 400 });
    }

    let query = supabase
      .from('market_summaries')
      .delete()
      .eq('date', date);

    if (type) {
      query = query.eq('summary_type', type);
    }

    const { error } = await query;

    if (error) {
      console.error('Error deleting market summaries:', error);
      return NextResponse.json({ error: 'Failed to delete summaries' }, { status: 500 });
    }

    return NextResponse.json({ 
      message: `Successfully deleted summaries for ${date}${type ? ` (${type})` : ''}`
    });

  } catch (error) {
    console.error('Unexpected error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
} 