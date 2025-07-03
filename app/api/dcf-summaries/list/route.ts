import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@supabase/supabase-js';

export async function GET(request: NextRequest) {
  try {
    // Get the authorization header
    const authHeader = request.headers.get('authorization');
    if (!authHeader) {
      return NextResponse.json(
        { error: 'Authentication required' },
        { status: 401 }
      );
    }

    // Create client for user verification (anon key)
    const token = authHeader.replace('Bearer ', '');
    const anonSupabase = createClient(
      process.env.NEXT_PUBLIC_SUPABASE_URL!,
      process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
    );

    // Verify user is authenticated
    const { data: { user }, error: authError } = await anonSupabase.auth.getUser(token);
    if (authError || !user) {
      console.error('Auth error:', authError);
      return NextResponse.json(
        { error: 'Invalid authentication' },
        { status: 401 }
      );
    }

    // Create service role client for database operations
    const serviceSupabase = createClient(
      process.env.NEXT_PUBLIC_SUPABASE_URL!,
      process.env.SUPABASE_SERVICE_ROLE_KEY!
    );

    // Get basic summary info for listing
    const { data: summaries, error } = await serviceSupabase
      .from('dcf_summaries')
      .select(`
        id,
        company_name,
        estimated_value_per_share,
        current_price,
        price_as_percent_of_value,
        created_at,
        updated_at
      `)
      .eq('user_id', user.id)
      .order('updated_at', { ascending: false });

    if (error) {
      console.error('Database error:', error);
      return NextResponse.json(
        { error: 'Failed to fetch summaries' },
        { status: 500 }
      );
    }

    // Format the summaries for easy consumption
    const formattedSummaries = summaries.map(summary => ({
      id: summary.id,
      company_name: summary.company_name,
      estimated_value_per_share: summary.estimated_value_per_share,
      current_price: summary.current_price,
      price_as_percent_of_value: summary.price_as_percent_of_value,
      upside_potential: summary.estimated_value_per_share && summary.current_price 
        ? ((summary.estimated_value_per_share - summary.current_price) / summary.current_price * 100)
        : null,
      created_at: summary.created_at,
      updated_at: summary.updated_at
    }));

    return NextResponse.json({
      summaries: formattedSummaries,
      count: formattedSummaries.length
    });

  } catch (error) {
    console.error('Error fetching summaries list:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
} 