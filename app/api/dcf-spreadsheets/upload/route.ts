import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@supabase/supabase-js';
import * as XLSX from 'xlsx';

export async function POST(request: NextRequest) {
  console.log('📤 DCF Upload started');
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

    // Verify user is authenticated by calling getUser with the token
    const { data: { user }, error: authError } = await anonSupabase.auth.getUser(token);
    if (authError || !user) {
      console.error('Auth error:', authError);
      return NextResponse.json(
        { error: 'Invalid authentication' },
        { status: 401 }
      );
    }

    // Create service role client for database/storage operations (bypasses RLS)
    const serviceSupabase = createClient(
      process.env.NEXT_PUBLIC_SUPABASE_URL!,
      process.env.SUPABASE_SERVICE_ROLE_KEY!
    );

    const formData = await request.formData();
    const file = formData.get('file') as File;
    const companyName = formData.get('companyName') as string;
    console.log(`📁 File received: ${file?.name}, Size: ${file?.size} bytes`);

    if (!file) {
      return NextResponse.json(
        { error: 'File is required' },
        { status: 400 }
      );
    }

    // Validate file type
    if (!file.name.endsWith('.xlsx') && !file.name.endsWith('.xls')) {
      return NextResponse.json(
        { error: 'Only Excel files (.xlsx, .xls) are allowed' },
        { status: 400 }
      );
    }

    console.log('🔍 Starting Excel file processing...');
    // Read and validate the Excel file
    const arrayBuffer = await file.arrayBuffer();
    console.log('📊 Excel file read successfully, parsing...');
    const workbook = XLSX.read(arrayBuffer);
    
    // Check if it has the basic DCF structure
    const firstSheetName = workbook.SheetNames[0];
    const worksheet = workbook.Sheets[firstSheetName];
    const jsonData = XLSX.utils.sheet_to_json(worksheet, { header: 1 });
    
    // Basic validation - check for key DCF terms
    const flatData = jsonData.flat().join(' ').toLowerCase();
    const dcfKeywords = ['revenue', 'cash flow', 'valuation', 'discount'];
    const hasValidContent = dcfKeywords.some(keyword => flatData.includes(keyword));
    
    if (!hasValidContent) {
      return NextResponse.json(
        { error: 'File does not appear to be a valid DCF model' },
        { status: 400 }
      );
    }

    // Generate unique filename
    const timestamp = Date.now();
    const filename = `dcf_${user.id}_${timestamp}_${file.name}`;
    console.log(`💾 Uploading to storage as: ${filename}`);

    // Upload to Supabase Storage
    const { data: uploadData, error: uploadError } = await serviceSupabase.storage
      .from('dcf-spreadsheets')
      .upload(filename, arrayBuffer, {
        contentType: file.type,
        upsert: false
      });

    if (uploadError) {
      console.error('❌ Storage upload error:', uploadError);
      return NextResponse.json(
        { error: 'Failed to upload file' },
        { status: 500 }
      );
    }

    console.log('✅ File uploaded to storage successfully');
    console.log('💾 Saving metadata to database...');

    // Save metadata to database
    const { data: dbData, error: dbError } = await serviceSupabase
      .from('dcf_submissions')
      .insert({
        user_id: user.id,
        filename: filename,
        original_filename: file.name,
        company_name: companyName || 'Unknown Company',
        file_size: file.size,
        storage_path: uploadData.path,
        created_at: new Date().toISOString()
      })
      .select()
      .single();

    if (dbError) {
      console.error('❌ Database save error:', dbError);
      // Clean up uploaded file if database save fails
      await serviceSupabase.storage.from('dcf-spreadsheets').remove([filename]);
      return NextResponse.json(
        { error: 'Failed to save submission record' },
        { status: 500 }
      );
    }

    console.log('🎉 Upload completed successfully!');
    return NextResponse.json({
      success: true,
      submission: dbData
    });

  } catch (error) {
    console.error('💥 Upload error:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
} 