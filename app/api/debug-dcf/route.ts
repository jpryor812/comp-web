import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@supabase/supabase-js';

export async function GET(request: NextRequest) {
  try {
    const debugInfo: any = {
      timestamp: new Date().toISOString(),
      environment_variables: {},
      database_connection: {},
      table_existence: {}
    };

    // Check environment variables
    debugInfo.environment_variables = {
      NEXT_PUBLIC_SUPABASE_URL: !!process.env.NEXT_PUBLIC_SUPABASE_URL,
      NEXT_PUBLIC_SUPABASE_ANON_KEY: !!process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY,
      SUPABASE_SERVICE_ROLE_KEY: !!process.env.SUPABASE_SERVICE_ROLE_KEY,
      supabase_url_value: process.env.NEXT_PUBLIC_SUPABASE_URL ? 'Present' : 'Missing'
    };

    // Test database connection with service role
    if (process.env.NEXT_PUBLIC_SUPABASE_URL && process.env.SUPABASE_SERVICE_ROLE_KEY) {
      try {
        const serviceSupabase = createClient(
          process.env.NEXT_PUBLIC_SUPABASE_URL,
          process.env.SUPABASE_SERVICE_ROLE_KEY
        );

        // Test basic connection
        const { data: connectionTest, error: connectionError } = await serviceSupabase
          .from('profiles')
          .select('count')
          .limit(1);

        debugInfo.database_connection = {
          success: !connectionError,
          error: connectionError?.message || null,
          profiles_accessible: !!connectionTest
        };

        // Test dcf_summaries table existence
        const { data: tableTest, error: tableError } = await serviceSupabase
          .from('dcf_summaries')
          .select('count')
          .limit(1);

        debugInfo.table_existence.dcf_summaries = {
          exists: !tableError,
          error: tableError?.message || null,
          accessible: !!tableTest
        };

        // Test dcf_submissions table existence
        const { data: submissionsTest, error: submissionsError } = await serviceSupabase
          .from('dcf_submissions')
          .select('count')
          .limit(1);

        debugInfo.table_existence.dcf_submissions = {
          exists: !submissionsError,
          error: submissionsError?.message || null,
          accessible: !!submissionsTest
        };

      } catch (dbError: any) {
        debugInfo.database_connection = {
          success: false,
          error: dbError.message || 'Database connection failed'
        };
      }
    } else {
      debugInfo.database_connection = {
        success: false,
        error: 'Missing required environment variables for database connection'
      };
    }

    // Check auth header if provided
    const authHeader = request.headers.get('authorization');
    if (authHeader) {
      try {
        const token = authHeader.replace('Bearer ', '');
        const anonSupabase = createClient(
          process.env.NEXT_PUBLIC_SUPABASE_URL!,
          process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
        );

        const { data: { user }, error: authError } = await anonSupabase.auth.getUser(token);
        
        debugInfo.auth_test = {
          token_provided: !!token,
          user_authenticated: !!user,
          user_id: user?.id || null,
          auth_error: authError?.message || null
        };
      } catch (authTestError: any) {
        debugInfo.auth_test = {
          error: authTestError.message || 'Auth test failed'
        };
      }
    } else {
      debugInfo.auth_test = {
        token_provided: false,
        message: 'No authorization header provided'
      };
    }

    return NextResponse.json(debugInfo);

  } catch (error: any) {
    return NextResponse.json(
      { 
        error: 'Debug endpoint failed',
        message: error.message,
        timestamp: new Date().toISOString()
      },
      { status: 500 }
    );
  }
} 