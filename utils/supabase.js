import { createClient } from '@supabase/supabase-js'

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY

export const supabase = createClient(supabaseUrl, supabaseAnonKey)

// Helper function to determine user type based on email domain
export function getUserTypeFromEmail(email) {
  const domain = email.split('@')[1]?.toLowerCase();
  if (!domain) return undefined;
  
  // Common educational domains
  const eduDomains = [
    '.edu', '.ac.uk', '.edu.au', '.edu.cn', '.ac.in', '.edu.sg',
    'harvard.edu', 'mit.edu', 'stanford.edu', 'berkeley.edu', 'yale.edu',
    'princeton.edu', 'columbia.edu', 'upenn.edu', 'dartmouth.edu', 'brown.edu',
    'cornell.edu', 'duke.edu', 'northwestern.edu', 'vanderbilt.edu',
    'georgetown.edu', 'emory.edu', 'usc.edu', 'ucla.edu', 'ucberkeley.edu',
    'nyu.edu', 'bu.edu', 'tufts.edu', 'brandeis.edu', 'wesleyan.edu',
    'amherst.edu', 'williams.edu', 'swarthmore.edu', 'pomona.edu', 'claremont.edu'
  ];
  
  // Check if it's an educational domain
  const isEdu = eduDomains.some(eduDomain => 
    domain === eduDomain || (typeof domain === 'string' && domain.endsWith(eduDomain))
  );
  
  return isEdu ? 'student' : 'recruiter';
}

// Get current user with profile and role information
export async function getCurrentUser() {
  const { data: { user }, error } = await supabase.auth.getUser();
  
  if (error || !user) {
    return { user: null, profile: null, error };
  }
  
  // Get user profile
  const { data: profile, error: profileError } = await supabase
    .from('profiles')
    .select('*')
    .eq('user_id', user.id)
    .single();
  
  if (profileError) {
    console.error('Error fetching profile:', profileError);
    return { user, profile: null, error: profileError };
  }
  
  return { user, profile, error: null };
}

// Check if user has access to a specific route
export function hasRouteAccess(userType, route) {
  const studentRoutes = [
    '/', '/dashboard', '/portfolio', '/invest', '/stocks', '/challenges', '/education', 
    '/lesson', '/compete', '/leaderboard', '/profile', '/dcf-builder', '/investment-thesis-preview', '/careers', '/messages', '/wealth-calculator', '/journal'
  ];
  
  const recruiterRoutes = [
    '/recruit', '/recruit/post-job', '/recruit/job-preview', '/applicants', '/users', '/company-about-us', '/explore', '/compete', '/profile', '/messages'
  ];
  
  const publicRoutes = ['/login', '/signup', '/reset-password'];
  
  // Public routes are accessible to everyone
  if (publicRoutes.includes(route)) {
    return true;
  }
  
  // Check based on user type
  if (userType === 'student') {
    return studentRoutes.some(studentRoute => route.startsWith(studentRoute));
  } else if (userType === 'recruiter') {
    return recruiterRoutes.some(recruiterRoute => route.startsWith(recruiterRoute));
  }
  
  return false;
}

export async function fetchChallengeOptions() {
    console.log('fetchChallengeOptions called');
  
    const { data, error } = await supabase
      .from('challenges')
      .select('id, title, category, difficulty')
      .order('category', { ascending: true })
      .order('difficulty', { ascending: true });
  
    console.log('Supabase data:', data, 'error:', error);
  
    if (error) {
      console.error(error);
      return [];
    }
  
    return data.map((challenge) => ({
      id: challenge.id,
      label: `${challenge.title}`,
    }));
  }

  export async function fetchEducationModules() {
    console.log('fetchEducationModules called');
    
    const { data, error } = await supabase
      .from('education_chapters')
      .select('id, title, order_index')
      .order('order_index', { ascending: true });
    
    console.log('Supabase education data:', data, 'error:', error);
    
    if (error) {
      console.error(error);
      return [];
    }
    
    return data.map((chapter) => ({
      id: chapter.id,
      label: `Chapter #${chapter.order_index}: ${chapter.title}`
    }));
  }

  export async function fetchCompetitionOptions() {
    console.log('fetchCompetitionOptions called');
    const { data, error } = await supabase
      .from('competitions')
      .select('id, title')
      .order('date_start', { ascending: true });
    console.log('Supabase competitions data:', data, 'error:', error);
    if (error) {
      console.error(error);
      return [];
    }
    return data.map((row) => ({
      id: row.id,
      label: row.title,
    }));
  }

  export async function saveJobDescription(jobDescription) {
    const { data, error } = await supabase
      .from('job_postings')
      .insert([{ description: jobDescription, created_at: new Date().toISOString() }])
      .select();
    
    if (error) {
      console.error('Error saving job description:', error);
      return null;
    }
    
    return data[0];
  }

  // Post a complete job posting
  export async function postCompleteJob(jobData) {
    try {
      // Get current session
      const { session, error: sessionError } = await getValidSession();
      if (sessionError || !session) {
        throw new Error('Authentication required');
      }

      // Prepare the job posting data
      const jobPostingData = {
        jobTitle: jobData.jobTitle,
        companyName: jobData.companyName,
        jobType: jobData.jobType,
        location: jobData.location,
        workFormat: jobData.workFormat,
        aboutCompany: jobData.aboutCompany,
        jobDescription: jobData.jobDescription,
        tasks: jobData.tasks,
        minQualifications: jobData.minQualifications,
        niceToHaves: jobData.niceToHaves,
        salaryBenefits: jobData.salaryBenefits,
        additionalInfo: jobData.additionalInfo,
        resumeRequirement: jobData.resumeRequirement,
        coverLetterRequirement: jobData.coverLetterRequirement,
        portfolioRequirement: jobData.portfolioRequirement,
        otherRequirement: jobData.otherRequirement,
        otherText: jobData.otherText,
        selectedEducationModules: jobData.selectedEducationModules,
        selectedChallenges: jobData.selectedChallenges,
        selectedCompetitions: jobData.selectedCompetitions,
        selectedCompetitionRanking: jobData.selectedCompetitionRanking,
        investmentThesisRequired: jobData.investmentThesisRequired,
        eligibleUsersCount: jobData.eligibleUsersCount
      };

      // Make authenticated request to the API
      const response = await makeAuthenticatedRequest('/api/job-postings', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(jobPostingData),
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || 'Failed to post job');
      }

      const result = await response.json();
      return result;

    } catch (error) {
      console.error('Error posting job:', error);
      throw error;
    }
  }

  // Fetch all job postings for the careers page
  export async function fetchJobPostings(filters = {}) {
    try {
      const queryParams = new URLSearchParams();
      
      if (filters.type) queryParams.append('type', filters.type);
      if (filters.location) queryParams.append('location', filters.location);
      if (filters.search) queryParams.append('search', filters.search);

      const url = `/api/job-postings${queryParams.toString() ? '?' + queryParams.toString() : ''}`;
      
      const response = await fetch(url, {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
        },
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || 'Failed to fetch job postings');
      }

      const result = await response.json();
      return result.jobs || [];

    } catch (error) {
      console.error('Error fetching job postings:', error);
      return [];
    }
  }

  export async function fetchEducationModulesWithDescriptions() {
    const { data, error } = await supabase
      .from('education_chapters')
      .select('id, title, order_index, ai_description')
      .order('order_index', { ascending: true });
    
    if (error) {
      console.error(error);
      return [];
    }
    
    return data;
  }

  export async function fetchChallengesWithDescriptions() {
    const { data, error } = await supabase
      .from('challenges')
      .select('id, title, description, category, difficulty, points, time_estimate_minutes')
      .order('category', { ascending: true })
      .order('difficulty', { ascending: true });
    
    if (error) {
      console.error(error);
      return [];
    }
    
    return data;
  }

  export async function fetchEducationLessons() {
    const { data, error } = await supabase
      .from('education_lessons')
      .select('id, chapter_id, title, content, order_index, reward')
      .order('order_index', { ascending: true });

    if (error) {
      console.error(error);
      return [];
    }
    return data;
  }

  export async function fetchEducationParagraphs(lessonId) {
    const { data, error } = await supabase
      .from('education_paragraphs')
      .select('id, lesson_id, content, order_index, main_idea')
      .eq('lesson_id', lessonId)
      .order('order_index', { ascending: true });

    if (error) {
      console.error('❌ Error in fetchEducationParagraphs:', error);
      return [];
    }
    
    return data;
  }


  // Fetch questions for a quiz
  export async function fetchQuizQuestions(lessonId) {
    const { data: questions, error } = await supabase
      .from('education_quiz_questions')
      .select('*, education_quizzes!inner(lesson_id)')
      .eq('education_quizzes.lesson_id', lessonId);
    if (error) {
      console.error(error);
      return [];
    }
    return questions;
  }

  // Fetch options for a set of question IDs
  export async function fetchQuizOptions(questionIds) {
    if (!questionIds.length) return [];
    const { data, error } = await supabase
      .from('education_quiz_options')
      .select('*')
      .in('question_id', questionIds);
    if (error) {
      console.error(error);
      return [];
    }
    return data;
  }

  // Record challenge completion for a user
  export async function recordChallengeCompletion(challengeCategory, difficulty, userId, correctAnswers, totalQuestions, completionTimeMs) {
    try {
      console.log('🎯 recordChallengeCompletion called with:', {
        challengeCategory,
        difficulty,
        userId,
        correctAnswers,
        totalQuestions,
        completionTimeMs
      });

      const scorePercentage = Math.round((correctAnswers / totalQuestions) * 100);
      const completionTimeMinutes = Math.floor(completionTimeMs / 60000);
      const completionTimeSeconds = Math.floor((completionTimeMs % 60000) / 1000);

      // Check current user authentication
      const { data: { user }, error: authError } = await supabase.auth.getUser();
      if (authError || !user) {
        console.error('❌ Auth error in recordChallengeCompletion:', authError);
        return { success: false, error: 'User not authenticated' };
      }
      
      console.log('✅ User authenticated:', user.id);

      // Look up the challenge UUID for this category + difficulty
      console.log('🔍 Looking up challenge UUID...');
      const { data: challenge, error: lookupError } = await supabase
        .from('challenges')
        .select('id, title, slug')
        .eq('category', challengeCategory)
        .eq('difficulty', difficulty)
        .single();

      if (lookupError || !challenge) {
        console.error('❌ Error looking up challenge:', lookupError);
        console.error('❌ Could not find challenge for:', { challengeCategory, difficulty });
        return { success: false, error: `Challenge not found for ${challengeCategory} ${difficulty}` };
      }

      const challengeId = challenge.id;
      console.log('✅ Found challenge UUID:', challengeId, 'for', challenge.title);

      // Check if challenge is already completed
      console.log('🔍 Checking for existing challenge...');
      const { data: existingResult, error: selectError } = await supabase
        .from('challenge_results')
        .select('id, score_percentage')
        .eq('user_id', userId)
        .eq('challenge_id', challengeId)
        .eq('completed', true)
        .single();

      if (selectError && selectError.code !== 'PGRST116') {
        console.error('❌ Error checking existing result:', selectError);
        console.error('❌ Detailed select error info:', {
          message: selectError.message,
          details: selectError.details,
          hint: selectError.hint,
          code: selectError.code,
          statusCode: selectError.statusCode
        });
        return { success: false, error: selectError };
      }

      console.log('📋 Existing result check:', existingResult);

      // If already completed with a better score, don't overwrite
      if (existingResult && existingResult.score_percentage >= scorePercentage) {
        console.log('⚠️ Previous score was better, not updating');
        return { success: true, alreadyCompleted: true, betterScore: true };
      }

      // Insert or update challenge result
      const challengeData = {
        user_id: userId,
        challenge_id: challengeId,
        completion_time_minutes: completionTimeMinutes,
        completion_time_seconds: completionTimeSeconds,
        correct_answers: correctAnswers,
        total_questions: totalQuestions,
        score_percentage: scorePercentage,
        completed: true,
        started_at: new Date().toISOString(),
        completed_at: new Date().toISOString()
      };

      console.log('📝 Challenge data to save:', challengeData);

      let insertError;
      let result;
      
      if (existingResult) {
        // Update existing record
        console.log('🔄 Updating existing record...');
        const { data, error } = await supabase
          .from('challenge_results')
          .update(challengeData)
          .eq('id', existingResult.id)
          .select();
        insertError = error;
        result = data;
      } else {
        // Insert new record
        console.log('📥 Inserting new record...');
        const { data, error } = await supabase
          .from('challenge_results')
          .insert(challengeData)
          .select();
        insertError = error;
        result = data;
      }

      if (insertError) {
        console.error('❌ Error recording challenge completion:', insertError);
        console.error('❌ Detailed error info:', {
          message: insertError.message,
          details: insertError.details,
          hint: insertError.hint,
          code: insertError.code
        });
        return { success: false, error: insertError };
      }

      console.log('✅ Challenge result saved successfully:', result);

      // Update user's total challenge count in profile (only if new completion or better score)
      if (!existingResult || existingResult.score_percentage < scorePercentage) {
        console.log('📊 Updating profile stats...');
        const { data: currentProfile, error: profileFetchError } = await supabase
          .from('profiles')
          .select('total_challenges_completed')
          .eq('user_id', userId)
          .single();

        if (profileFetchError) {
          console.error('❌ Error fetching current profile:', profileFetchError);
        } else {
          const newCount = existingResult 
            ? currentProfile?.total_challenges_completed || 0  // Don't increment for updates
            : (currentProfile?.total_challenges_completed || 0) + 1; // Increment for new completions
          
          console.log('📈 Updating challenge count:', {
            oldCount: currentProfile?.total_challenges_completed || 0,
            newCount,
            isUpdate: !!existingResult
          });
          
          const { error: updateError } = await supabase
            .from('profiles')
            .update({ 
              total_challenges_completed: newCount,
              updated_at: new Date().toISOString()
            })
            .eq('user_id', userId);

          if (updateError) {
            console.error('❌ Error updating profile stats:', updateError);
            // Don't return false here - challenge completion was recorded successfully
          } else {
            console.log('✅ Profile stats updated successfully');
          }
        }
      }

      console.log('🎉 Challenge completion process finished successfully');
      return { 
        success: true, 
        alreadyCompleted: !!existingResult,
        betterScore: false,
        scorePercentage,
        isNewRecord: !existingResult || existingResult.score_percentage < scorePercentage
      };
    } catch (error) {
      console.error('💥 Unexpected error in recordChallengeCompletion:', error);
      return { success: false, error };
    }
  }

  // Record lesson completion for a user
  export async function recordLessonCompletion(lessonId, userId) {
    try {
      // Check if lesson is already completed
      const { data: existingProgress } = await supabase
        .from('education_user_progress')
        .select('id')
        .eq('user_id', userId)
        .eq('lesson_id', lessonId)
        .eq('completed', true)
        .single();

      if (existingProgress) {
        return { success: true, alreadyCompleted: true };
      }

      // Record lesson completion
      const { error: insertError } = await supabase
        .from('education_user_progress')
        .insert({
          user_id: userId,
          lesson_id: lessonId,
          completed: true,
          created_at: new Date().toISOString(),
          updated_at: new Date().toISOString()
        });

      if (insertError) {
        console.error('Error recording lesson completion:', insertError);
        return { success: false, error: insertError };
      }

      // Update user's total lesson count in profile
      const { data: currentProfile } = await supabase
        .from('profiles')
        .select('total_lessons_completed')
        .eq('user_id', userId)
        .single();

      const newCount = (currentProfile?.total_lessons_completed || 0) + 1;
      
      const { error: updateError } = await supabase
        .from('profiles')
        .update({ 
          total_lessons_completed: newCount,
          updated_at: new Date().toISOString()
        })
        .eq('user_id', userId);

      if (updateError) {
        console.error('Error updating profile stats:', updateError);
        // Don't return false here - lesson completion was recorded successfully
      }

      return { success: true, alreadyCompleted: false };
    } catch (error) {
      console.error('Error in recordLessonCompletion:', error);
      return { success: false, error };
    }
  }

  // Sign up a new user with role detection
  export async function signUp(email, password, username, firstName = '', lastName = '', companyName = '') {
    // Determine user type based on email domain
    const userType = getUserTypeFromEmail(email);
    
    // Get response from auth signup with metadata
    const { data, error } = await supabase.auth.signUp({ 
      email, 
      password,
      options: {
        data: {
          username: username,
          first_name: firstName,
          last_name: lastName
        }
      }
    });

    if (error) {
      console.error('Error signing up:', error);
      return { user: null, error };
    }

    // In newer Supabase versions, user is inside the data object
    if (data?.user) {
      console.log('User created:', data.user.id);
      
      // Create a profile entry for the new user with role
      const profileInsertData = { 
        user_id: data.user.id, 
        username: username || `${firstName.toLowerCase()}.${lastName.toLowerCase()}`,
        first_name: firstName,
        last_name: lastName,
        user_type: userType,
        email: email
      };

      // Add company name for recruiters
      if (userType === 'recruiter' && companyName) {
        profileInsertData.company_name = companyName;
      }

      const { data: profileData, error: profileError } = await supabase
        .from('profiles')
        .insert([profileInsertData])
        .select();

      if (profileError) {
        console.error('Error creating profile:', profileError);
      } else {
        console.log('Profile created successfully:', profileData);
      }
    }
    
    return { user: data?.user || null, error, userType };
  }

  // Log in an existing user with role information
  export async function logIn(email, password) {
    const { data, error } = await supabase.auth.signInWithPassword({
      email,
      password,
    });
    
    if (error || !data.user) {
      return { user: null, profile: null, error };
    }
    
    // Get user profile with role
    const { data: profile, error: profileError } = await supabase
      .from('profiles')
      .select('*')
      .eq('user_id', data.user.id)
      .single();
    
    if (profileError) {
      console.error('Error fetching profile:', profileError);
      return { user: data.user, profile: null, error: profileError };
    }
    
    return { user: data.user, profile, error: null };
  }

  // Log out the current user
  export async function logOut() {
    console.log('🚪 Utility logOut called');
    
    // Detect if user is on Chrome
    const isChrome = typeof window !== 'undefined' && /Chrome/.test(navigator.userAgent) && /Google Inc/.test(navigator.vendor);
    console.log('🌐 logOut - Browser detected:', { isChrome, userAgent: navigator.userAgent });
    
    try {
      const { error } = await supabase.auth.signOut();
      
      if (error) {
        console.error('❌ LogOut error:', error);
      } else {
        console.log('✅ LogOut successful');
      }
      
      // Clear storage for Chrome compatibility
      try {
        localStorage.removeItem('supabase.auth.token');
        sessionStorage.clear();
        console.log('🧹 Cleared storage in logOut');
      } catch (storageError) {
        console.warn('⚠️ Could not clear storage in logOut:', storageError);
      }
      
      return { error };
    } catch (exception) {
      console.error('💥 LogOut exception:', exception);
      return { error: exception };
    }
  }

  // Session management utility to handle auth consistently across the app
  export async function getValidSession() {
    try {
      // Try to get current session
      let { data: { session }, error: sessionError } = await supabase.auth.getSession();
      
      // If we have a valid session, check if it's expired
      if (session && !sessionError) {
        const now = Math.floor(Date.now() / 1000);
        const expiresAt = session.expires_at;
        
        // If session is not expired, return it
        if (expiresAt && now < expiresAt) {
          return { session, error: null };
        }
        
        // Session is expired, try to refresh
        const { data: refreshData, error: refreshError } = await supabase.auth.refreshSession();
        
        if (refreshError || !refreshData.session) {
          console.error('Session refresh failed:', refreshError?.message);
          return { session: null, error: refreshError?.message || 'Session refresh failed' };
        }
        
        session = refreshData.session;
        return { session, error: null };
      }
      
      // No session found or session error
      if (sessionError) {
        console.error('Session error:', sessionError.message);
      }
      
      return { session: null, error: sessionError?.message || 'No session found' };
      
    } catch (error) {
      console.error('Error in getValidSession:', error);
      return { session: null, error: 'Authentication error' };
    }
  }

  // Handle authentication errors consistently
  export async function handleAuthError(error = 'Authentication failed') {
    console.error('❌ Auth error:', error);
    
    // Detect if user is on Chrome
    const isChrome = typeof window !== 'undefined' && /Chrome/.test(navigator.userAgent) && /Google Inc/.test(navigator.vendor);
    console.log('🌐 handleAuthError - Browser detected:', { isChrome, userAgent: navigator.userAgent });
    
    try {
      const { error: signOutError } = await supabase.auth.signOut();
      if (signOutError) {
        console.error('❌ SignOut error in handleAuthError:', signOutError);
      } else {
        console.log('✅ SignOut successful in handleAuthError');
      }
    } catch (signOutException) {
      console.error('💥 SignOut exception in handleAuthError:', signOutException);
    }
    
    // Clear storage for Chrome compatibility
    try {
      localStorage.removeItem('supabase.auth.token');
      sessionStorage.clear();
      console.log('🧹 Cleared storage in handleAuthError');
    } catch (storageError) {
      console.warn('⚠️ Could not clear storage in handleAuthError:', storageError);
    }
    
    // Give user feedback before redirect
    alert(`${error}. Redirecting to login...`);
    
    if (isChrome) {
      // Chrome-specific handling with longer delay
      console.log('🌐 Chrome detected in handleAuthError - using replace');
      setTimeout(() => {
        window.location.replace('/login');
      }, 2000);
    } else {
      // Standard handling for other browsers
      console.log('🔄 Standard browser in handleAuthError - using href');
      setTimeout(() => {
        window.location.href = '/login';
      }, 1500);
    }
  }

  // Make authenticated API request with automatic session refresh
  export async function makeAuthenticatedRequest(url, options = {}) {
    const { session, error } = await getValidSession();
    
    if (error || !session) {
      throw new Error('Authentication required');
    }
    
    const response = await fetch(url, {
      ...options,
      headers: {
        ...options.headers,
        'Authorization': `Bearer ${session.access_token}`,
      },
    });
    
    if (response.status === 401) {
      await handleAuthError('Session expired');
      throw new Error('Authentication failed');
    }
    
    return response;
  }

  // Debug function to check authentication state
  export async function debugAuthState() {
    console.log('🔍 === Authentication State Debug ===');
    
    try {
      // Check session
      const { data: { session }, error: sessionError } = await supabase.auth.getSession();
      console.log('📋 Session data:', {
        hasSession: !!session,
        sessionError: sessionError?.message,
        userId: session?.user?.id,
        userEmail: session?.user?.email,
        expiresAt: session?.expires_at,
        accessToken: session?.access_token ? 'Present' : 'Missing'
      });
      
      // Check user
      const { data: { user }, error: userError } = await supabase.auth.getUser();
      console.log('👤 User data:', {
        hasUser: !!user,
        userError: userError?.message,
        userId: user?.id,
        userEmail: user?.email
      });
      
      // Check local storage
      const localKeys = Object.keys(localStorage).filter(key => 
        key.includes('supabase') || key.includes('auth')
      );
      console.log('💾 Local storage auth keys:', localKeys);
      
      return {
        session,
        user,
        sessionError,
        userError,
        localStorage: localKeys
      };
      
    } catch (error) {
      console.error('💥 Error in debugAuthState:', error);
      return { error };
    }
  }

  // Debug function to test challenge table access
  export async function debugChallengeTableAccess() {
    try {
      console.log('🔧 Debug: Testing challenge table access...');
      
      // Get current user
      const { data: { user }, error: authError } = await supabase.auth.getUser();
      if (authError || !user) {
        console.error('❌ Auth error in debug:', authError);
        return { success: false, error: 'Not authenticated' };
      }
      
      console.log('✅ Debug: User authenticated:', user.id);
      
      // Test basic table access (no filters)
      const { data: allData, error: allError } = await supabase
        .from('challenge_results')
        .select('*')
        .limit(1);
      
      console.log('📋 Debug: Basic table access:', {
        hasData: !!allData,
        dataLength: allData?.length,
        error: allError,
        errorDetails: allError ? {
          message: allError.message,
          details: allError.details,
          hint: allError.hint,
          code: allError.code
        } : null
      });
      
      // Test user-specific query
      const { data: userData, error: userError } = await supabase
        .from('challenge_results')
        .select('id, score_percentage')
        .eq('user_id', user.id);
      
      console.log('👤 Debug: User-specific query:', {
        hasData: !!userData,
        dataLength: userData?.length,
        error: userError,
        errorDetails: userError ? {
          message: userError.message,
          details: userError.details,
          hint: userError.hint,
          code: userError.code
        } : null
      });
      
      return { success: true, userId: user.id, tableAccessible: !allError };
    } catch (error) {
      console.error('💥 Debug function error:', error);
      return { success: false, error };
    }
  }

  // ============ MESSAGING FUNCTIONS ============

  // Send a message to another user
  export async function sendMessage(recipientId, messageText, subject = null) {
    try {
      const { data: { user }, error: authError } = await supabase.auth.getUser();
      if (authError || !user) {
        return { success: false, error: 'Not authenticated' };
      }

      const { data, error } = await supabase
        .from('messages')
        .insert({
          sender_id: user.id,
          recipient_id: recipientId,
          message_text: messageText,
          subject: subject
        })
        .select()
        .single();

      if (error) {
        console.error('Error sending message:', error);
        return { success: false, error: error.message };
      }

      return { success: true, message: data };
    } catch (error) {
      console.error('Exception in sendMessage:', error);
      return { success: false, error: 'Failed to send message' };
    }
  }

  // Get messages for a specific conversation between two users
  export async function getConversationMessages(otherUserId, limit = 50) {
    try {
      const { data: { user }, error: authError } = await supabase.auth.getUser();
      if (authError || !user) {
        return { success: false, error: 'Not authenticated' };
      }

      const { data, error } = await supabase
        .from('messages')
        .select(`
          *,
          sender:profiles!messages_sender_id_fkey(
            user_id,
            first_name,
            last_name,
            user_type
          ),
          recipient:profiles!messages_recipient_id_fkey(
            user_id,
            first_name,
            last_name,
            user_type
          )
        `)
        .or(`and(sender_id.eq.${user.id},recipient_id.eq.${otherUserId}),and(sender_id.eq.${otherUserId},recipient_id.eq.${user.id})`)
        .order('created_at', { ascending: true })
        .limit(limit);

      if (error) {
        console.error('Error fetching conversation:', error);
        return { success: false, error: error.message };
      }

      return { success: true, messages: data || [] };
    } catch (error) {
      console.error('Exception in getConversationMessages:', error);
      return { success: false, error: 'Failed to fetch messages' };
    }
  }

  // Get all conversations for the current user
  export async function getUserConversations() {
    try {
      const { data: { user }, error: authError } = await supabase.auth.getUser();
      if (authError || !user) {
        return { success: false, error: 'Not authenticated' };
      }

      // Get latest message for each conversation with profile info including company_name
      const { data, error } = await supabase
        .from('messages')
        .select(`
          id,
          sender_id,
          recipient_id,
          message_text,
          created_at,
          is_read,
          sender:profiles!messages_sender_id_fkey(
            user_id,
            first_name,
            last_name,
            user_type,
            company_name
          ),
          recipient:profiles!messages_recipient_id_fkey(
            user_id,
            first_name,
            last_name,
            user_type,
            company_name
          )
        `)
        .or(`sender_id.eq.${user.id},recipient_id.eq.${user.id}`)
        .order('created_at', { ascending: false });

      if (error) {
        console.error('Error fetching conversations:', error);
        return { success: false, error: error.message };
      }

      // Group by conversation pair and keep only the latest message from each conversation
      const conversationMap = new Map();
      data?.forEach(message => {
        const otherUserId = message.sender_id === user.id ? message.recipient_id : message.sender_id;
        const conversationKey = [user.id, otherUserId].sort().join('-');
        
        if (!conversationMap.has(conversationKey)) {
          // Transform to match the expected interface
          conversationMap.set(conversationKey, {
            id: message.id,
            sender_id: message.sender_id,
            recipient_id: message.recipient_id,
            sender_first_name: message.sender?.first_name || '',
            sender_last_name: message.sender?.last_name || '',
            sender_user_type: message.sender?.user_type || '',
            sender_company_name: message.sender?.company_name || '',
            recipient_first_name: message.recipient?.first_name || '',
            recipient_last_name: message.recipient?.last_name || '',
            recipient_user_type: message.recipient?.user_type || '',
            recipient_company_name: message.recipient?.company_name || '',
            message_text: message.message_text,
            created_at: message.created_at,
            is_read: message.is_read
          });
        }
      });

      const conversations = Array.from(conversationMap.values());

      return { success: true, conversations };
    } catch (error) {
      console.error('Exception in getUserConversations:', error);
      return { success: false, error: 'Failed to fetch conversations' };
    }
  }

  // Mark messages as read
  export async function markMessagesAsRead(messageIds) {
    try {
      const { data: { user }, error: authError } = await supabase.auth.getUser();
      if (authError || !user) {
        return { success: false, error: 'Not authenticated' };
      }

      const { error } = await supabase
        .from('messages')
        .update({ 
          is_read: true, 
          read_at: new Date().toISOString() 
        })
        .in('id', messageIds)
        .eq('recipient_id', user.id);

      if (error) {
        console.error('Error marking messages as read:', error);
        return { success: false, error: error.message };
      }

      return { success: true };
    } catch (error) {
      console.error('Exception in markMessagesAsRead:', error);
      return { success: false, error: 'Failed to mark messages as read' };
    }
  }

  // Get unread message count for current user
  export async function getUnreadMessageCount() {
    try {
      const { data: { user }, error: authError } = await supabase.auth.getUser();
      if (authError || !user) {
        return { success: false, error: 'Not authenticated' };
      }

      const { data, error } = await supabase
        .rpc('get_unread_message_count', { user_id: user.id });

      if (error) {
        console.error('Error getting unread count:', error);
        return { success: false, error: error.message };
      }

      return { success: true, count: data || 0 };
    } catch (error) {
      console.error('Exception in getUnreadMessageCount:', error);
      return { success: false, error: 'Failed to get unread count' };
    }
  }

  // Get user profile by user_id (for messaging)
  export async function getUserProfileById(userId) {
    try {
      const { data, error } = await supabase
        .from('profiles')
        .select('user_id, first_name, last_name, user_type, email, username, company_name')
        .eq('user_id', userId)
        .single();

      if (error) {
        console.error('Error fetching user profile:', error);
        return { success: false, error: error.message };
      }

      return { success: true, profile: data };
    } catch (error) {
      console.error('Exception in getUserProfileById:', error);
      return { success: false, error: 'Failed to fetch user profile' };
    }
  }

  // Get all student profiles (for recruiters)
  export async function getStudentProfiles() {
    try {
      const { data, error } = await supabase
        .from('profiles')
        .select(`
          user_id,
          first_name,
          last_name,
          email,
          username,
          university,
          graduation_year_end,
          current_level,
          user_type
        `)
        .eq('user_type', 'student')
        .order('last_name', { ascending: true });

      if (error) {
        console.error('Error fetching student profiles:', error);
        return { success: false, error: error.message };
      }

      return { success: true, students: data || [] };
    } catch (error) {
      console.error('Exception in getStudentProfiles:', error);
      return { success: false, error: 'Failed to fetch student profiles' };
    }
  }

  // Get all user profiles (for recruiters only)
  export async function getAllUserProfiles() {
    try {
      const { data: { user }, error: authError } = await supabase.auth.getUser();
      if (authError || !user) {
        return { success: false, error: 'Not authenticated' };
      }

      // Check if current user is a recruiter
      const { data: currentUserProfile } = await supabase
        .from('profiles')
        .select('user_type')
        .eq('user_id', user.id)
        .single();

      if (currentUserProfile?.user_type !== 'recruiter') {
        return { success: false, error: 'Access denied. Only recruiters can view all users.' };
      }

      const { data, error } = await supabase
        .from('profiles')
        .select(`
          user_id,
          first_name,
          last_name,
          email,
          username,
          user_type,
          university,
          degree_major,
          graduation_year_end,
          current_level,
          total_challenges_completed,
          total_lessons_completed,
          professional_experience,
          skills,
          industries_of_interest,
          company_name,
          profile_picture_url
        `)
        .order('last_name', { ascending: true });

      if (error) {
        console.error('Error fetching all user profiles:', error);
        return { success: false, error: error.message };
      }

      return { success: true, profiles: data || [] };
    } catch (error) {
      console.error('Exception in getAllUserProfiles:', error);
      return { success: false, error: 'Failed to fetch user profiles' };
    }
  }

  // Debug function to check current user's profile (for troubleshooting)
  export async function debugCurrentUserProfile() {
    try {
      console.log('🔍 === DEBUG: Current User Profile ===');
      
      // Get current user
      const { data: { user }, error: authError } = await supabase.auth.getUser();
      console.log('👤 Auth User:', {
        hasUser: !!user,
        userId: user?.id,
        email: user?.email,
        error: authError?.message
      });
      
      if (!user) {
        return { success: false, error: 'Not authenticated' };
      }
      
      // Get user profile
      const { data: profile, error: profileError } = await supabase
        .from('profiles')
        .select('*')
        .eq('user_id', user.id)
        .single();
      
      console.log('📋 Profile Data:', {
        hasProfile: !!profile,
        userType: profile?.user_type,
        email: profile?.email,
        firstName: profile?.first_name,
        lastName: profile?.last_name,
        error: profileError?.message
      });
      
      return {
        success: true,
        user,
        profile,
        authError,
        profileError
      };
      
    } catch (error) {
      console.error('💥 Error in debugCurrentUserProfile:', error);
      return { success: false, error };
    }
  }

  // ============ USER PROGRESS FUNCTIONS ============

  // Get user's completed education modules/lessons
  export async function getUserCompletedEducation() {
    try {
      const { data: { user }, error: authError } = await supabase.auth.getUser();
      if (authError || !user) {
        console.error('❌ Auth error in getUserCompletedEducation:', authError);
        return { success: false, error: 'Not authenticated' };
      }

      console.log('🔍 Fetching completed education for user:', user.id);

      const { data: completedLessons, error } = await supabase
        .from('education_user_progress')
        .select(`
          lesson_id,
          education_lessons!inner(
            id,
            chapter_id,
            title,
            education_chapters!inner(
              id,
              title,
              order_index
            )
          )
        `)
        .eq('user_id', user.id)
        .eq('completed', true);

      if (error) {
        console.error('❌ Error fetching completed education:', error);
        return { success: false, error: error.message };
      }

      console.log('📚 Raw completed lessons data:', completedLessons);

      // Group by chapter and return chapter IDs that have completed lessons
      const completedChapterIds = new Set();
      const completedLessonsByChapter = {};

      completedLessons?.forEach(progress => {
        const lesson = progress.education_lessons;
        const chapterId = lesson.chapter_id;
        completedChapterIds.add(chapterId);
        
        if (!completedLessonsByChapter[chapterId]) {
          completedLessonsByChapter[chapterId] = [];
        }
        completedLessonsByChapter[chapterId].push(lesson.id);
      });

      const result = {
        success: true, 
        completedChapterIds: Array.from(completedChapterIds),
        completedLessonsByChapter,
        completedLessons: completedLessons || []
      };

      console.log('✅ getUserCompletedEducation result:', result);
      return result;
    } catch (error) {
      console.error('💥 Exception in getUserCompletedEducation:', error);
      return { success: false, error: 'Failed to fetch completed education' };
    }
  }

  // Get user's completed challenges
  export async function getUserCompletedChallenges() {
    try {
      const { data: { user }, error: authError } = await supabase.auth.getUser();
      if (authError || !user) {
        console.error('❌ Auth error in getUserCompletedChallenges:', authError);
        return { success: false, error: 'Not authenticated' };
      }

      console.log('🔍 Fetching completed challenges for user:', user.id);

      const { data: completedChallenges, error } = await supabase
        .from('challenge_results')
        .select(`
          challenge_id,
          score_percentage,
          completed,
          challenges!inner(
            id,
            title,
            category,
            difficulty
          )
        `)
        .eq('user_id', user.id)
        .eq('completed', true);

      if (error) {
        console.error('❌ Error fetching completed challenges:', error);
        return { success: false, error: error.message };
      }

      console.log('🎯 Raw completed challenges data:', completedChallenges);

      const completedChallengeIds = completedChallenges?.map(result => result.challenge_id) || [];

      const result = {
        success: true, 
        completedChallengeIds,
        completedChallenges: completedChallenges || []
      };

      console.log('✅ getUserCompletedChallenges result:', result);
      return result;
    } catch (error) {
      console.error('💥 Exception in getUserCompletedChallenges:', error);
      return { success: false, error: 'Failed to fetch completed challenges' };
    }
  }

  // Get total number of education modules (chapters) available
  export async function getTotalEducationModules() {
    try {
      const { data, error } = await supabase
        .from('education_chapters')
        .select('id')
        .order('order_index', { ascending: true });

      if (error) {
        console.error('❌ Error fetching total education modules:', error);
        return { success: false, error: error.message };
      }

      return { success: true, totalModules: data?.length || 0 };
    } catch (error) {
      console.error('💥 Exception in getTotalEducationModules:', error);
      return { success: false, error: 'Failed to fetch total education modules' };
    }
  }

  // Get user's completed education modules count
  export async function getUserCompletedEducationModules() {
    try {
      const { data: { user }, error: authError } = await supabase.auth.getUser();
      if (authError || !user) {
        console.error('❌ Auth error in getUserCompletedEducationModules:', authError);
        return { success: false, error: 'Not authenticated' };
      }

      // Get all chapters
      const { data: allChapters, error: chaptersError } = await supabase
        .from('education_chapters')
        .select('id')
        .order('order_index', { ascending: true });

      if (chaptersError) {
        console.error('❌ Error fetching chapters:', chaptersError);
        return { success: false, error: chaptersError.message };
      }

      if (!allChapters || allChapters.length === 0) {
        return { success: true, completedModules: 0, totalModules: 0 };
      }

      // Get user's completed lessons
      const { data: completedLessons, error: lessonsError } = await supabase
        .from('education_user_progress')
        .select(`
          lesson_id,
          education_lessons!inner(
            chapter_id
          )
        `)
        .eq('user_id', user.id)
        .eq('completed', true);

      if (lessonsError) {
        console.error('❌ Error fetching completed lessons:', lessonsError);
        return { success: false, error: lessonsError.message };
      }

      // Count unique chapters that have at least one completed lesson
      const completedChapterIds = new Set();
      completedLessons?.forEach(progress => {
        if (progress.education_lessons?.chapter_id) {
          completedChapterIds.add(progress.education_lessons.chapter_id);
        }
      });

      return { 
        success: true, 
        completedModules: completedChapterIds.size,
        totalModules: allChapters.length
      };
    } catch (error) {
      console.error('💥 Exception in getUserCompletedEducationModules:', error);
      return { success: false, error: 'Failed to fetch completed education modules' };
    }
  }

  // Get total number of challenges available
  export async function getTotalChallenges() {
    try {
      const { data, error } = await supabase
        .from('challenges')
        .select('id')
        .order('category', { ascending: true })
        .order('difficulty', { ascending: true });

      if (error) {
        console.error('❌ Error fetching total challenges:', error);
        return { success: false, error: error.message };
      }

      return { success: true, totalChallenges: data?.length || 0 };
    } catch (error) {
      console.error('💥 Exception in getTotalChallenges:', error);
      return { success: false, error: 'Failed to fetch total challenges' };
    }
  }

  // Get user's completed challenges count
  export async function getUserCompletedChallengesCount() {
    try {
      const { data: { user }, error: authError } = await supabase.auth.getUser();
      if (authError || !user) {
        console.error('❌ Auth error in getUserCompletedChallengesCount:', authError);
        return { success: false, error: 'Not authenticated' };
      }

      const { data, error } = await supabase
        .from('challenge_results')
        .select('id')
        .eq('user_id', user.id)
        .eq('completed', true);

      if (error) {
        console.error('❌ Error fetching completed challenges count:', error);
        return { success: false, error: error.message };
      }

      return { success: true, completedChallenges: data?.length || 0 };
    } catch (error) {
      console.error('💥 Exception in getUserCompletedChallengesCount:', error);
      return { success: false, error: 'Failed to fetch completed challenges count' };
    }
  }

  // Get user's journal entries (completed lessons with key points)
  export async function getUserJournalEntries() {
    try {
      const { data: { user }, error: authError } = await supabase.auth.getUser();
      if (authError || !user) {
        console.error('❌ Auth error in getUserJournalEntries:', authError);
        return { success: false, error: 'Not authenticated' };
      }

      console.log('🔍 Fetching journal entries for user:', user.id);

      // Get user's completed lessons with lesson details
      const { data: completedLessons, error: lessonsError } = await supabase
        .from('education_user_progress')
        .select(`
          lesson_id,
          updated_at,
          education_lessons!inner(
            id,
            chapter_id,
            title,
            content,
            order_index,
            reward
          )
        `)
        .eq('user_id', user.id)
        .eq('completed', true)
        .order('updated_at', { ascending: true });

      if (lessonsError) {
        console.error('❌ Error fetching completed lessons:', lessonsError);
        return { success: false, error: lessonsError.message };
      }

      // Get key points for all completed lessons
      const journalEntries = [];
      
      for (const progress of completedLessons || []) {
        const lesson = progress.education_lessons;
        if (lesson) {
          // Fetch key points for this lesson
          const { data: paragraphs, error: paragraphsError } = await supabase
            .from('education_paragraphs')
            .select('main_idea, order_index')
            .eq('lesson_id', lesson.id)
            .not('main_idea', 'is', null)
            .order('order_index', { ascending: true });

          if (!paragraphsError) {
            const keyPoints = paragraphs
              ?.map((p, index) => ({
                text: p.main_idea,
                paragraphIndex: p.order_index - 1 // Convert to 0-based index
              }))
              .filter(p => p.text) || [];

            journalEntries.push({
              lesson: {
                id: lesson.id,
                chapter_id: lesson.chapter_id,
                title: lesson.title,
                content: lesson.content,
                order_index: lesson.order_index,
                reward: lesson.reward
              },
              keyPoints,
              completedAt: progress.updated_at
            });
          }
        }
      }

      console.log('✅ getUserJournalEntries result:', {
        entriesCount: journalEntries.length,
        entries: journalEntries
      });

      return { success: true, journalEntries };
    } catch (error) {
      console.error('💥 Exception in getUserJournalEntries:', error);
      return { success: false, error: 'Failed to fetch journal entries' };
    }
  }

  // Get user's total earned rewards from completed lessons
  export async function getUserEarnedRewards() {
    try {
      const { data: { user }, error: authError } = await supabase.auth.getUser();
      if (authError || !user) {
        console.error('❌ Auth error in getUserEarnedRewards:', authError);
        return { success: false, error: 'Not authenticated' };
      }

      // Get user's completed lessons with their rewards
      const { data: completedLessons, error } = await supabase
        .from('education_user_progress')
        .select(`
          lesson_id,
          education_lessons!inner(
            id,
            title,
            reward
          )
        `)
        .eq('user_id', user.id)
        .eq('completed', true);

      if (error) {
        console.error('❌ Error fetching completed lessons with rewards:', error);
        return { success: false, error: error.message };
      }

      // Calculate total rewards (only count lessons that actually have rewards)
      const totalRewards = completedLessons?.reduce((total, progress) => {
        const lesson = progress.education_lessons;
        if (lesson && lesson.reward && typeof lesson.reward === 'number') {
          return total + lesson.reward;
        }
        return total;
      }, 0) || 0;

      console.log('💰 User earned rewards calculation:', {
        completedLessonsCount: completedLessons?.length || 0,
        lessonsWithRewards: completedLessons?.filter(p => p.education_lessons?.reward)?.length || 0,
        totalRewards
      });

      return { success: true, totalRewards };
    } catch (error) {
      console.error('💥 Exception in getUserEarnedRewards:', error);
      return { success: false, error: 'Failed to fetch earned rewards' };
    }
  }

  // ============ JOB APPLICATION FUNCTIONS ============

  // Submit a job application
  export async function submitJobApplication(jobId, applicationData = {}) {
    try {
      const { data: { user }, error: authError } = await supabase.auth.getUser();
      if (authError || !user) {
        console.error('❌ Auth error in submitJobApplication:', authError);
        return { success: false, error: 'Not authenticated' };
      }

      console.log('🔍 submitJobApplication called with:', {
        jobId,
        jobIdType: typeof jobId,
        userId: user.id,
        applicationDataKeys: Object.keys(applicationData)
      });

      // Check if user already applied to this job
      console.log('🔍 Checking for existing application...');
      const { data: existingApplication, error: checkError } = await supabase
        .from('job_applications')
        .select('id')
        .eq('user_id', user.id)
        .eq('job_posting_id', jobId)
        .single();

      console.log('📋 Existing application check result:', {
        hasExisting: !!existingApplication,
        checkError: checkError?.message,
        checkErrorCode: checkError?.code,
        checkErrorDetails: checkError?.details
      });

      if (checkError && checkError.code !== 'PGRST116') {
        console.error('❌ Error checking existing application:', checkError);
        return { success: false, error: 'Failed to check existing application' };
      }

      if (existingApplication) {
        console.log('⚠️ User already applied to this job');
        return { success: false, error: 'You have already applied to this job' };
      }

      console.log('✅ No existing application found, proceeding with submission...');

      // Create the application
      const applicationRecord = {
        user_id: user.id,
        job_posting_id: jobId,
        status: 'submitted',
        application_data: applicationData || {},
        applied_at: new Date().toISOString()
      };

      console.log('📝 Creating application record:', applicationRecord);

      const { data: application, error: insertError } = await supabase
        .from('job_applications')
        .insert(applicationRecord)
        .select()
        .single();

      if (insertError) {
        console.error('❌ Error submitting application:', insertError);
        return { success: false, error: 'Failed to submit application' };
      }

      console.log('✅ Application submitted successfully:', application);
      return { success: true, application };
    } catch (error) {
      console.error('💥 Exception in submitJobApplication:', error);
      return { success: false, error: 'Failed to submit application' };
    }
  }

  // Get user's applied jobs
  export async function getUserAppliedJobs() {
    try {
      const { data: { user }, error: authError } = await supabase.auth.getUser();
      if (authError || !user) {
        return { success: false, error: 'Not authenticated' };
      }

      const { data: applications, error } = await supabase
        .from('job_applications')
        .select(`
          id,
          applied_at,
          status,
          resume_url,
          cover_letter_url,
          portfolio_website,
          investment_thesis_url,
          other_document_url,
          video_url,
          job_postings!inner(
            id,
            job_title,
            company_name,
            location,
            job_type,
            work_format,
            created_at
          )
        `)
        .eq('user_id', user.id)
        .order('applied_at', { ascending: false });

      if (error) {
        console.error('Error fetching applied jobs:', error);
        return { success: false, error: error.message };
      }

      return { success: true, applications: applications || [] };
    } catch (error) {
      console.error('Exception in getUserAppliedJobs:', error);
      return { success: false, error: 'Failed to fetch applied jobs' };
    }
  }

  // Get applicants for a recruiter's jobs
  export async function getJobApplicants(recruiterId = null) {
    try {
      const { data: { user }, error: authError } = await supabase.auth.getUser();
      if (authError || !user) {
        return { success: false, error: 'Not authenticated' };
      }

      // Use provided recruiterId or current user's ID
      const targetRecruiterId = recruiterId || user.id;

      // First, get job applications for the recruiter's jobs
      const { data: applications, error: applicationsError } = await supabase
        .from('job_applications')
        .select(`
          id,
          applied_at,
          status,
          resume_url,
          cover_letter_url,
          portfolio_website,
          investment_thesis_url,
          other_document_url,
          video_url,
          application_data,
          user_id,
          job_postings!inner(
            id,
            job_title,
            company_name,
            recruiter_id
          )
        `)
        .eq('job_postings.recruiter_id', targetRecruiterId)
        .order('applied_at', { ascending: false });

      if (applicationsError) {
        console.error('Error fetching job applications:', applicationsError);
        return { success: false, error: applicationsError.message };
      }

      if (!applications || applications.length === 0) {
        return { success: true, applicants: [] };
      }

      // Get user IDs from applications
      const userIds = applications.map(app => app.user_id);
      console.log('🔍 User IDs from applications:', userIds);

      // Get profiles for those users
      const { data: profiles, error: profilesError } = await supabase
        .from('profiles')
        .select(`
          user_id,
          first_name,
          last_name,
          email,
          username,
          university,
          graduation_year_end,
          current_level
        `)
        .in('user_id', userIds);

      console.log('👤 Profiles fetched:', {
        profilesCount: profiles?.length || 0,
        userIdsCount: userIds.length,
        profiles: profiles,
        profilesError: profilesError?.message
      });

      if (profilesError) {
        console.error('Error fetching profiles:', profilesError);
        return { success: false, error: profilesError.message };
      }

      // Create a map of user_id to profile
      const profileMap = new Map();
      profiles?.forEach(profile => {
        profileMap.set(profile.user_id, profile);
      });

      console.log('🗺️ Profile map created:', {
        mapSize: profileMap.size,
        mapKeys: Array.from(profileMap.keys())
      });

      // Combine applications with profile data
      const applicants = applications.map(application => {
        const profile = profileMap.get(application.user_id);
        console.log(`🔗 Mapping application ${application.id} (user: ${application.user_id}) to profile:`, profile);
        
        return {
          ...application,
          profiles: profile || null
        };
      });

      return { success: true, applicants: applicants || [] };
    } catch (error) {
      console.error('Exception in getJobApplicants:', error);
      return { success: false, error: 'Failed to fetch applicants' };
    }
  }
  
  // ============ FILE UPLOAD FUNCTIONS ============

  // Upload a file to Supabase storage
  export async function uploadJobApplicationFile(file, fileType, jobId) {
    try {
      const { data: { user }, error: authError } = await supabase.auth.getUser();
      if (authError || !user) {
        console.error('❌ Auth error in uploadJobApplicationFile:', authError);
        return { success: false, error: 'Not authenticated' };
      }

      // Validate file type
      const allowedTypes = {
        resume: ['application/pdf', 'application/msword', 'application/vnd.openxmlformats-officedocument.wordprocessingml.document'],
        coverLetter: ['application/pdf', 'application/msword', 'application/vnd.openxmlformats-officedocument.wordprocessingml.document'],
        investmentThesis: ['application/pdf', 'application/msword', 'application/vnd.openxmlformats-officedocument.wordprocessingml.document'],
        other: ['application/pdf', 'application/msword', 'application/vnd.openxmlformats-officedocument.wordprocessingml.document'],
        video: ['video/mp4', 'video/mov', 'video/avi', 'video/quicktime']
      };

      if (!allowedTypes[fileType] || !allowedTypes[fileType].includes(file.type)) {
        return { 
          success: false, 
          error: `Invalid file type. Allowed types for ${fileType}: ${allowedTypes[fileType].join(', ')}` 
        };
      }

      // Check file size (10MB for documents, 50MB for videos)
      const maxSize = fileType === 'video' ? 50 * 1024 * 1024 : 10 * 1024 * 1024;
      if (file.size > maxSize) {
        return { 
          success: false, 
          error: `File too large. Maximum size: ${fileType === 'video' ? '50MB' : '10MB'}` 
        };
      }

      // Generate unique filename
      const fileExt = file.name.split('.').pop();
      const fileName = `${user.id}/${jobId}/${fileType}_${Date.now()}.${fileExt}`;
      const bucket = fileType === 'video' ? 'user-videos' : 'job-applications';

      console.log('📤 Uploading file:', {
        fileName,
        bucket,
        fileType: file.type,
        fileSize: file.size
      });

      // Upload file to Supabase storage
      const { data, error } = await supabase.storage
        .from(bucket)
        .upload(fileName, file, {
          cacheControl: '3600',
          upsert: false
        });

      if (error) {
        console.error('❌ Error uploading file:', error);
        return { success: false, error: error.message };
      }

      // Get public URL
      const { data: urlData } = supabase.storage
        .from(bucket)
        .getPublicUrl(fileName);

      console.log('✅ File uploaded successfully:', {
        path: data.path,
        url: urlData.publicUrl
      });

      return { 
        success: true, 
        url: urlData.publicUrl,
        path: data.path
      };

    } catch (error) {
      console.error('💥 Exception in uploadJobApplicationFile:', error);
      return { success: false, error: 'Failed to upload file' };
    }
  }

  // Delete a file from Supabase storage
  export async function deleteJobApplicationFile(filePath, bucket = 'job-applications') {
    try {
      const { data: { user }, error: authError } = await supabase.auth.getUser();
      if (authError || !user) {
        return { success: false, error: 'Not authenticated' };
      }

      const { error } = await supabase.storage
        .from(bucket)
        .remove([filePath]);

      if (error) {
        console.error('❌ Error deleting file:', error);
        return { success: false, error: error.message };
      }

      console.log('✅ File deleted successfully:', filePath);
      return { success: true };

    } catch (error) {
      console.error('💥 Exception in deleteJobApplicationFile:', error);
      return { success: false, error: 'Failed to delete file' };
    }
  }

  // Submit a job application with file uploads
  export async function submitJobApplicationWithFiles(jobId, applicationData, files) {
    try {
      const { data: { user }, error: authError } = await supabase.auth.getUser();
      if (authError || !user) {
        console.error('❌ Auth error in submitJobApplicationWithFiles:', authError);
        return { success: false, error: 'Not authenticated' };
      }

      console.log('🔍 submitJobApplicationWithFiles called with:', {
        jobId,
        jobIdType: typeof jobId,
        userId: user.id,
        applicationDataKeys: Object.keys(applicationData),
        files: Object.keys(files).filter(key => files[key])
      });

      // Validate jobId parameter
      if (!jobId || typeof jobId !== 'string' || jobId.trim() === '') {
        console.error('❌ Invalid jobId parameter:', {
          jobId,
          jobIdType: typeof jobId,
          jobIdString: String(jobId)
        });
        return { success: false, error: 'Invalid job ID provided' };
      }

      // Check if jobId is a valid UUID format
      const uuidRegex = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
      if (!uuidRegex.test(jobId.trim())) {
        console.error('❌ Job ID is not a valid UUID:', {
          jobId,
          jobIdTrimmed: jobId.trim(),
          isUuid: false
        });
        return { success: false, error: 'Invalid job ID format. Please try selecting the job again.' };
      }

      const trimmedJobId = jobId.trim();

      // Check if user already applied to this job
      console.log('🔍 Checking for existing application...');
      const { data: existingApplication, error: checkError } = await supabase
        .from('job_applications')
        .select('id')
        .eq('user_id', user.id)
        .eq('job_posting_id', trimmedJobId)
        .single();

      console.log('📋 Existing application check result:', {
        hasExisting: !!existingApplication,
        checkError: checkError?.message,
        checkErrorCode: checkError?.code
      });

      if (checkError && checkError.code !== 'PGRST116') {
        console.error('❌ Error checking existing application:', checkError);
        return { success: false, error: 'Failed to check existing application' };
      }

      if (existingApplication) {
        console.log('⚠️ User already applied to this job');
        return { success: false, error: 'You have already applied to this job' };
      }

      console.log('✅ No existing application found, proceeding with file uploads...');

      // Upload files
      const uploadedFiles = {};
      const uploadPromises = [];

      Object.entries(files).forEach(([fileType, file]) => {
        if (file) {
          uploadPromises.push(
            uploadJobApplicationFile(file, fileType, trimmedJobId).then(result => ({
              fileType,
              result
            }))
          );
        }
      });

      if (uploadPromises.length > 0) {
        console.log('📤 Uploading files...');
        const uploadResults = await Promise.all(uploadPromises);
        
        for (const { fileType, result } of uploadResults) {
          if (result.success) {
            uploadedFiles[fileType] = result.url;
            console.log(`✅ ${fileType} uploaded:`, result.url);
          } else {
            console.error(`❌ Failed to upload ${fileType}:`, result.error);
            return { success: false, error: `Failed to upload ${fileType}: ${result.error}` };
          }
        }
      }

      console.log('✅ All files uploaded successfully, creating application record...');

      // Create the application record
      const applicationRecord = {
        user_id: user.id,
        job_posting_id: trimmedJobId,
        status: 'submitted',
        application_data: applicationData || {},
        resume_url: uploadedFiles.resume || null,
        cover_letter_url: uploadedFiles.coverLetter || null,
        portfolio_website: applicationData.portfolioWebsite || null,
        investment_thesis_url: uploadedFiles.investmentThesis || null,
        other_document_url: uploadedFiles.other || null,
        video_url: uploadedFiles.video || null,
        applied_at: new Date().toISOString()
      };

      console.log('📝 Creating application record:', applicationRecord);

      const { data: application, error: insertError } = await supabase
        .from('job_applications')
        .insert(applicationRecord)
        .select()
        .single();

      if (insertError) {
        console.error('❌ Error submitting application:', insertError);
        
        // Clean up uploaded files if application creation failed
        const cleanupPromises = Object.values(uploadedFiles).map(url => {
          const path = url.split('/').slice(-3).join('/'); // Extract path from URL
          const bucket = path.includes('user-videos') ? 'user-videos' : 'job-applications';
          return deleteJobApplicationFile(path, bucket);
        });
        await Promise.all(cleanupPromises);
        
        return { success: false, error: 'Failed to submit application' };
      }

      console.log('✅ Application submitted successfully:', application);
      return { success: true, application };

    } catch (error) {
      console.error('💥 Exception in submitJobApplicationWithFiles:', error);
      return { success: false, error: 'Failed to submit application' };
    }
  }
  
  // ============ MATCH SCORE FUNCTIONS ============

  // Generate match score for a user and job
  export async function generateMatchScore(userId, jobId, forceRegenerate = false) {
    try {
      const { session, error: sessionError } = await getValidSession();
      if (sessionError || !session) {
        throw new Error('Authentication required');
      }

      const response = await makeAuthenticatedRequest('/api/match-scores/generate', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ userId, jobId, forceRegenerate }),
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || 'Failed to generate match score');
      }

      const result = await response.json();
      return result;

    } catch (error) {
      console.error('Error generating match score:', error);
      throw error;
    }
  }

  // Get match scores for a user
  export async function getUserMatchScores(userId = null) {
    try {
      const { data: { user }, error: authError } = await supabase.auth.getUser();
      if (authError || !user) {
        return { success: false, error: 'Not authenticated' };
      }

      const targetUserId = userId || user.id;

      const { data: scores, error } = await supabase
        .from('match_scores')
        .select(`
          *,
          job_postings!inner(
            id,
            job_title,
            company_name,
            location,
            job_type,
            work_format
          )
        `)
        .eq('user_id', targetUserId)
        .order('overall_score', { ascending: false });

      if (error) {
        console.error('Error fetching match scores:', error);
        return { success: false, error: error.message };
      }

      return { success: true, scores: scores || [] };
    } catch (error) {
      console.error('Exception in getUserMatchScores:', error);
      return { success: false, error: 'Failed to fetch match scores' };
    }
  }

  // Get match score for a specific job
  export async function getJobMatchScore(jobId) {
    try {
      const { data: { user }, error: authError } = await supabase.auth.getUser();
      if (authError || !user) {
        return { success: false, error: 'Not authenticated' };
      }

      const { data: score, error } = await supabase
        .from('match_scores')
        .select('*')
        .eq('user_id', user.id)
        .eq('job_posting_id', jobId)
        .single();

      if (error && error.code !== 'PGRST116') {
        console.error('Error fetching match score:', error);
        return { success: false, error: error.message };
      }

      return { success: true, score: score || null };
    } catch (error) {
      console.error('Exception in getJobMatchScore:', error);
      return { success: false, error: 'Failed to fetch match score' };
    }
  }

  // Generate match score for a specific job
  export async function generateJobMatchScore(jobId) {
    try {
      const { session, error: sessionError } = await getValidSession();
      if (sessionError || !session) {
        throw new Error('Authentication required');
      }

      const response = await makeAuthenticatedRequest('/api/match-scores/generate', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ 
          userId: session.user.id, 
          jobId,
          forceRegenerate: false 
        }),
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || 'Failed to generate match score');
      }

      const result = await response.json();
      return result;

    } catch (error) {
      console.error('Error generating match score:', error);
      throw error;
    }
  }

  // Fetch lesson quotes
  export async function fetchLessonQuotes(lessonId) {
    try {
      const { data, error } = await supabase
        .from('lesson_quotes')
        .select('*')
        .eq('lesson_id', lessonId)
        .single();

      if (error) {
        console.error('Error fetching lesson quotes:', error);
        return null;
      }

      return data;
    } catch (error) {
      console.error('Exception in fetchLessonQuotes:', error);
      return null;
    }
  }

  // Get match scores for a job (for recruiters)
  export async function getJobMatchScores(jobId) {
    try {
      const { data: { user }, error: authError } = await supabase.auth.getUser();
      if (authError || !user) {
        return { success: false, error: 'Not authenticated' };
      }

      // Verify user is a recruiter and owns this job
      const { data: job, error: jobError } = await supabase
        .from('job_postings')
        .select('recruiter_id')
        .eq('id', jobId)
        .single();

      if (jobError || job.recruiter_id !== user.id) {
        return { success: false, error: 'Access denied' };
      }

      const { data: scores, error } = await supabase
        .from('match_scores')
        .select(`
          *,
          profiles!inner(
            user_id,
            first_name,
            last_name,
            university,
            degree_major,
            graduation_year_end
          )
        `)
        .eq('job_posting_id', jobId)
        .order('overall_score', { ascending: false });

      if (error) {
        console.error('Error fetching job match scores:', error);
        return { success: false, error: error.message };
      }

      return { success: true, scores: scores || [] };
    } catch (error) {
      console.error('Exception in getJobMatchScores:', error);
      return { success: false, error: 'Failed to fetch job match scores' };
    }
  }

  // ============ JOB SUMMARY FUNCTIONS ============

  // Regenerate AI summary for a job posting
  export async function regenerateJobSummary(jobId) {
    try {
      const { session, error: sessionError } = await getValidSession();
      if (sessionError || !session) {
        throw new Error('Authentication required');
      }

      const response = await makeAuthenticatedRequest('/api/job-postings/regenerate-summary', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ jobId }),
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || 'Failed to regenerate job summary');
      }

      const result = await response.json();
      return result;

    } catch (error) {
      console.error('Error regenerating job summary:', error);
      throw error;
    }
  }

  // ============ PREREQUISITES FUNCTIONS ============

  // Set prerequisites for a job posting (recruiters only)
  export async function setJobPrerequisites(jobId, prerequisites) {
    try {
      const { session, error: sessionError } = await getValidSession();
      if (sessionError || !session) {
        throw new Error('Authentication required');
      }

      const response = await makeAuthenticatedRequest('/api/job-postings/prerequisites', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ jobId, prerequisites }),
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || 'Failed to set job prerequisites');
      }

      const result = await response.json();
      return result;

    } catch (error) {
      console.error('Error setting job prerequisites:', error);
      throw error;
    }
  }

  // Get prerequisites for a job posting
  export async function getJobPrerequisites(jobId) {
    try {
      const { session, error: sessionError } = await getValidSession();
      if (sessionError || !session) {
        throw new Error('Authentication required');
      }

      const response = await makeAuthenticatedRequest(`/api/job-postings/prerequisites?jobId=${jobId}`, {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
        },
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || 'Failed to get job prerequisites');
      }

      const result = await response.json();
      return result;

    } catch (error) {
      console.error('Error getting job prerequisites:', error);
      throw error;
    }
  }

  // Check if user meets job prerequisites
  export async function checkUserPrerequisites(jobId) {
    try {
      const { data: { user }, error: authError } = await supabase.auth.getUser();
      if (authError || !user) {
        return { success: false, error: 'Not authenticated' };
      }

      // Get job prerequisites
      const { data: jobPosting, error: jobError } = await supabase
        .from('job_postings')
        .select('required_challenges, required_education_modules')
        .eq('id', jobId)
        .single();

      if (jobError || !jobPosting) {
        return { success: false, error: 'Job posting not found' };
      }

      const requiredChallenges = jobPosting.required_challenges || [];
      const requiredEducation = jobPosting.required_education_modules || [];

      // Check if user has completed required challenges
      let completedChallenges = [];
      if (requiredChallenges.length > 0) {
        const { data: challengeResults, error: challengeError } = await supabase
          .from('challenge_results')
          .select('challenge_id')
          .eq('user_id', user.id)
          .eq('completed', true)
          .in('challenge_id', requiredChallenges);

        if (!challengeError) {
          completedChallenges = challengeResults?.map(result => result.challenge_id) || [];
        }
      }

      // Check if user has completed required education modules
      let completedEducation = [];
      if (requiredEducation.length > 0) {
        const { data: educationProgress, error: educationError } = await supabase
          .from('education_user_progress')
          .select('education_lessons!inner(chapter_id)')
          .eq('user_id', user.id)
          .eq('completed', true)
          .in('education_lessons.chapter_id', requiredEducation);

        if (!educationError) {
          completedEducation = educationProgress?.map(progress => progress.education_lessons.chapter_id) || [];
        }
      }

      const missingChallenges = requiredChallenges.filter(id => !completedChallenges.includes(id));
      const missingEducation = requiredEducation.filter(id => !completedEducation.includes(id));

      return {
        success: true,
        meetsPrerequisites: missingChallenges.length === 0 && missingEducation.length === 0,
        completedChallenges,
        completedEducation,
        missingChallenges,
        missingEducation,
        requiredChallenges,
        requiredEducation
      };

    } catch (error) {
      console.error('Exception in checkUserPrerequisites:', error);
      return { success: false, error: 'Failed to check prerequisites' };
    }
  }

  // ============ RECRUITER VIEW TRACKING FUNCTIONS ============

  // Update recruiter's last viewed applicants timestamp
  export async function updateRecruiterLastViewedApplicants() {
    try {
      const { data: { user }, error: authError } = await supabase.auth.getUser();
      if (authError || !user) {
        return { success: false, error: 'Not authenticated' };
      }

      const { error } = await supabase
        .from('profiles')
        .update({ 
          recruiter_last_viewed_applicants: new Date().toISOString()
        })
        .eq('user_id', user.id)
        .eq('user_type', 'recruiter');

      if (error) {
        console.error('Error updating last viewed timestamp:', error);
        return { success: false, error: error.message };
      }

      return { success: true };
    } catch (error) {
      console.error('Exception in updateRecruiterLastViewedApplicants:', error);
      return { success: false, error: 'Failed to update last viewed timestamp' };
    }
  }

  // Get recruiter's last viewed applicants timestamp
  export async function getRecruiterLastViewedApplicants() {
    try {
      const { data: { user }, error: authError } = await supabase.auth.getUser();
      if (authError || !user) {
        return { success: false, error: 'Not authenticated' };
      }

      const { data, error } = await supabase
        .from('profiles')
        .select('recruiter_last_viewed_applicants')
        .eq('user_id', user.id)
        .eq('user_type', 'recruiter')
        .single();

      if (error) {
        console.error('Error fetching last viewed timestamp:', error);
        return { success: false, error: error.message };
      }

      return { 
        success: true, 
        lastViewed: data?.recruiter_last_viewed_applicants || null 
      };
    } catch (error) {
      console.error('Exception in getRecruiterLastViewedApplicants:', error);
      return { success: false, error: 'Failed to fetch last viewed timestamp' };
    }
  }
  