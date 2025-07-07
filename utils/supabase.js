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
    '/lesson', '/compete', '/leaderboard', '/profile', '/dcf-builder', '/investment-thesis-preview', '/careers'
  ];
  
  const recruiterRoutes = [
    '/recruit', '/recruit/post-job', '/recruit/job-preview', '/applicants', '/company-about-us', '/explore', '/compete'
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
      .from('challenge_levels')
      .select('id,difficulty,challenge_id,challenges(name)')
      .order('name', { foreignTable: 'challenges', ascending: true });
  
    console.log('Supabase data:', data, 'error:', error);
  
    if (error) {
      console.error(error);
      return [];
    }
  
    return data.map((row) => ({
      id: row.id,
      label: `${row.challenges.name} (${row.difficulty})`,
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
      .from('challenge_levels')
      .select('id, difficulty, challenge_id, ai_description, challenges(name, description)')
      .order('name', { foreignTable: 'challenges', ascending: true });
    
    if (error) {
      console.error(error);
      return [];
    }
    
    return data;
  }

  export async function fetchEducationLessons() {
    const { data, error } = await supabase
      .from('education_lessons')
      .select('id, chapter_id, title, content, order_index')
      .order('order_index', { ascending: true });

    if (error) {
      console.error(error);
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
  export async function signUp(email, password, username, firstName = '', lastName = '') {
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
      const { data: profileData, error: profileError } = await supabase
        .from('profiles')
        .insert([{ 
          user_id: data.user.id, 
          username: username || `${firstName.toLowerCase()}.${lastName.toLowerCase()}`,
          first_name: firstName,
          last_name: lastName,
          user_type: userType,
          email: email
        }])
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
  