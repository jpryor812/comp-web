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
  