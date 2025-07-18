import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@supabase/supabase-js';

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.SUPABASE_SERVICE_ROLE_KEY!
);

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const date = searchParams.get('date') || new Date().toISOString().split('T')[0];
    const type = searchParams.get('type'); // 'morning' or 'evening'

    let query = supabase
      .from('market_summaries')
      .select('*')
      .eq('date', date)
      .order('created_at', { ascending: false });

    if (type) {
      query = query.eq('summary_type', type);
    }

    const { data, error } = await query;

    if (error) {
      console.error('Error fetching market summaries:', error);
      return NextResponse.json({ error: 'Failed to fetch market summaries' }, { status: 500 });
    }

    return NextResponse.json({ summaries: data || [] });
  } catch (error) {
    console.error('Unexpected error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
} 