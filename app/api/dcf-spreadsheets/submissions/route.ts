import { NextRequest, NextResponse } from 'next/server';
import { supabase } from '@/utils/supabase';

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const userId = searchParams.get('userId');

    if (!userId) {
      return NextResponse.json(
        { error: 'User ID is required' },
        { status: 400 }
      );
    }

    // Fetch user's DCF submissions
    const { data: submissions, error } = await supabase
      .from('dcf_submissions')
      .select('*')
      .eq('user_id', userId)
      .order('created_at', { ascending: false });

    if (error) {
      console.error('Database error:', error);
      return NextResponse.json(
        { error: 'Failed to fetch submissions' },
        { status: 500 }
      );
    }

    // Generate signed URLs for each submission
    const submissionsWithUrls = await Promise.all(
      submissions.map(async (submission) => {
        const { data: urlData } = await supabase.storage
          .from('dcf-spreadsheets')
          .createSignedUrl(submission.filename, 3600); // 1 hour expiry

        return {
          ...submission,
          downloadUrl: urlData?.signedUrl || null
        };
      })
    );

    return NextResponse.json({
      submissions: submissionsWithUrls
    });

  } catch (error) {
    console.error('Error fetching submissions:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
} 