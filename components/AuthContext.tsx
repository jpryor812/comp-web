"use client";

import { createContext, useContext, useEffect, useState } from 'react';
import { supabase, getCurrentUser, getValidSession } from '@/utils/supabase';
import { User } from "@supabase/supabase-js";

interface Profile {
  id: string;
  user_id: string;
  username: string;
  first_name: string;
  last_name: string;
  user_type: 'student' | 'recruiter';
  email: string;
}

interface AuthContextType {
  isLoading: boolean;
  isAuthenticated: boolean;
  user: User | null;
  profile: Profile | null;
  signOut: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [isLoading, setIsLoading] = useState(true);
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [user, setUser] = useState<User | null>(null);
  const [profile, setProfile] = useState<Profile | null>(null);

  const signOut = async () => {
    await supabase.auth.signOut();
    setIsAuthenticated(false);
    setUser(null);
    setProfile(null);
  };

  useEffect(() => {
    // Skip authentication for public routes entirely
    if (typeof window !== 'undefined') {
      const pathname = window.location.pathname;
      const publicPaths = ['/login', '/signup', '/reset-password', '/'];
      const isPublicPath = publicPaths.includes(pathname) || pathname.startsWith('/recruit/job-preview');
      
      if (isPublicPath) {
        setIsLoading(false);
        return;
      }
    }

    const initializeAuth = async () => {
      try {
        const { session, error: sessionError } = await getValidSession();
        
        if (sessionError || !session) {
          setIsAuthenticated(false);
          setIsLoading(false);
          return;
        }

        setUser(session.user);
        
        const { user: currentUser, profile: userProfile, error } = await getCurrentUser();
        
        if (error || !userProfile) {
          console.error('Error fetching profile:', error);
          setIsAuthenticated(false);
          setIsLoading(false);
          return;
        }

        setProfile(userProfile);
        setIsAuthenticated(true);
        
      } catch (error) {
        console.error('Authentication initialization error:', error);
        setIsAuthenticated(false);
      } finally {
        setIsLoading(false);
      }
    };

    initializeAuth();

    // Listen for auth state changes
    const { data: authListener } = supabase.auth.onAuthStateChange(
      async (event, session) => {
        if (event === 'SIGNED_IN' && session) {
          setUser(session.user);
          
          const { profile: userProfile } = await getCurrentUser();
          if (userProfile) {
            setProfile(userProfile);
            setIsAuthenticated(true);
          }
        } else if (event === 'SIGNED_OUT') {
          setUser(null);
          setProfile(null);
          setIsAuthenticated(false);
        }
      }
    );

    return () => {
      if (authListener && authListener.subscription) {
        authListener.subscription.unsubscribe();
      }
    };
  }, []); // Only run once on mount!

  return (
    <AuthContext.Provider value={{
      isLoading,
      isAuthenticated,
      user,
      profile,
      signOut
    }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
} 