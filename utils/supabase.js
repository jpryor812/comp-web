import { createClient } from '@supabase/supabase-js'

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY

export const supabase = createClient(supabaseUrl, supabaseAnonKey)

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

  // Sign up a new user
  export async function signUp(email, password, username) {
    // Get response from auth signup
    const { data, error } = await supabase.auth.signUp({ 
      email, 
      password 
    });

    if (error) {
      console.error('Error signing up:', error);
      return { user: null, error };
    }

    // In newer Supabase versions, user is inside the data object
    if (data?.user) {
      console.log('User created:', data.user.id);
      
      // Create a profile entry for the new user
      const { data: profileData, error: profileError } = await supabase
        .from('profiles')
        .insert([{ 
          user_id: data.user.id, 
          username: username || email.split('@')[0] 
        }])
        .select();

      if (profileError) {
        console.error('Error creating profile:', profileError);
      } else {
        console.log('Profile created successfully:', profileData);
      }
    }
    
    return { user: data?.user || null, error };
  }

  // Log in an existing user
  export async function logIn(email, password) {
    const { data, error } = await supabase.auth.signInWithPassword({
      email,
      password,
    });
    return { user: data.user, error };
  }

  // Log out the current user
  export async function logOut() {
    const { error } = await supabase.auth.signOut();
    return { error };
  }
  