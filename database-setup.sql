-- Database setup for user roles and profiles
-- Run this in your Supabase SQL editor

-- Create profiles table if it doesn't exist
CREATE TABLE IF NOT EXISTS profiles (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
  username TEXT UNIQUE,
  first_name TEXT NOT NULL,
  last_name TEXT NOT NULL,
  user_type TEXT CHECK (user_type IN ('student', 'recruiter')) NOT NULL,
  email TEXT NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create index for faster lookups
CREATE INDEX IF NOT EXISTS profiles_user_id_idx ON profiles(user_id);
CREATE INDEX IF NOT EXISTS profiles_user_type_idx ON profiles(user_type);

-- Enable Row Level Security (RLS)
ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;

-- Create policies for profiles table
CREATE POLICY "Users can view their own profile" ON profiles
  FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "Users can update their own profile" ON profiles
  FOR UPDATE USING (auth.uid() = user_id);

CREATE POLICY "Users can insert their own profile" ON profiles
  FOR INSERT WITH CHECK (auth.uid() = user_id);

-- Create a function to handle new user signup
CREATE OR REPLACE FUNCTION handle_new_user()
RETURNS TRIGGER AS $$
BEGIN
  INSERT INTO profiles (user_id, username, first_name, last_name, user_type, email)
  VALUES (
    NEW.id,
    COALESCE(NEW.raw_user_meta_data->>'username', split_part(NEW.email, '@', 1)),
    COALESCE(NEW.raw_user_meta_data->>'first_name', ''),
    COALESCE(NEW.raw_user_meta_data->>'last_name', ''),
    CASE 
      WHEN NEW.email LIKE '%.edu' OR 
           NEW.email LIKE '%@harvard.edu' OR
           NEW.email LIKE '%@mit.edu' OR
           NEW.email LIKE '%@stanford.edu' OR
           NEW.email LIKE '%@berkeley.edu' OR
           NEW.email LIKE '%@yale.edu' OR
           NEW.email LIKE '%@princeton.edu' OR
           NEW.email LIKE '%@columbia.edu' OR
           NEW.email LIKE '%@upenn.edu' OR
           NEW.email LIKE '%@dartmouth.edu' OR
           NEW.email LIKE '%@brown.edu' OR
           NEW.email LIKE '%@cornell.edu' OR
           NEW.email LIKE '%@duke.edu' OR
           NEW.email LIKE '%@northwestern.edu' OR
           NEW.email LIKE '%@vanderbilt.edu' OR
           NEW.email LIKE '%@georgetown.edu' OR
           NEW.email LIKE '%@emory.edu' OR
           NEW.email LIKE '%@usc.edu' OR
           NEW.email LIKE '%@ucla.edu' OR
           NEW.email LIKE '%@ucberkeley.edu' OR
           NEW.email LIKE '%@nyu.edu' OR
           NEW.email LIKE '%@bu.edu' OR
           NEW.email LIKE '%@tufts.edu' OR
           NEW.email LIKE '%@brandeis.edu' OR
           NEW.email LIKE '%@wesleyan.edu' OR
           NEW.email LIKE '%@amherst.edu' OR
           NEW.email LIKE '%@williams.edu' OR
           NEW.email LIKE '%@swarthmore.edu' OR
           NEW.email LIKE '%@pomona.edu' OR
           NEW.email LIKE '%@claremont.edu'
      THEN 'student'
      ELSE 'recruiter'
    END,
    NEW.email
  );
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Create trigger for new user signup
DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION handle_new_user();

-- Grant necessary permissions
GRANT USAGE ON SCHEMA public TO anon, authenticated;
GRANT ALL ON profiles TO anon, authenticated;
GRANT ALL ON profiles_id_seq TO anon, authenticated; 