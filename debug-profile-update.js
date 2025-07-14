// Debug script to test profile update functionality
// Run this in browser console while logged in to test profile updates

async function debugProfileUpdate() {
  console.log('🔍 === DEBUG: Profile Update Test ===');
  
  try {
    // Get current user
    const { data: { user }, error: authError } = await supabase.auth.getUser();
    console.log('👤 Current user:', { 
      hasUser: !!user, 
      userId: user?.id, 
      email: user?.email 
    });
    
    if (!user) {
      console.error('❌ No authenticated user found');
      return;
    }
    
    // Try to fetch current profile
    console.log('📋 Fetching current profile...');
    const { data: currentProfile, error: fetchError } = await supabase
      .from('profiles')
      .select('*')
      .eq('user_id', user.id)
      .single();
    
    console.log('📋 Current profile fetch result:', {
      hasProfile: !!currentProfile,
      userType: currentProfile?.user_type,
      companyName: currentProfile?.company_name,
      firstName: currentProfile?.first_name,
      fetchError: fetchError?.message
    });
    
    if (fetchError) {
      console.error('❌ Error fetching profile:', fetchError);
      return;
    }
    
    // Test a simple update (just updating summary_text)
    console.log('✏️ Testing simple profile update...');
    const testUpdate = {
      summary_text: 'Test update from debug script - ' + new Date().toISOString()
    };
    
    const { data: updateResult, error: updateError } = await supabase
      .from('profiles')
      .update(testUpdate)
      .eq('user_id', user.id)
      .select()
      .single();
    
    console.log('✏️ Update result:', {
      success: !!updateResult,
      updateError: updateError,
      errorDetails: updateError ? {
        message: updateError.message,
        details: updateError.details,
        hint: updateError.hint,
        code: updateError.code
      } : null
    });
    
    if (updateError) {
      console.error('❌ Update failed:', updateError);
    } else {
      console.log('✅ Update successful:', updateResult);
    }
    
  } catch (error) {
    console.error('💥 Debug script error:', error);
  }
}

// Run the debug function
debugProfileUpdate(); 