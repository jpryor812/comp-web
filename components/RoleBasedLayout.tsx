"use client";

import { useEffect, useState } from 'react';
import { useRouter, usePathname } from 'next/navigation';
import { supabase, getCurrentUser, hasRouteAccess } from '@/utils/supabase';
import { User } from "@supabase/supabase-js";
import StudentLayout from './StudentLayout';
import RecruiterLayout from './RecruiterLayout';

interface Profile {
  id: string;
  user_id: string;
  username: string;
  first_name: string;
  last_name: string;
  user_type: 'student' | 'recruiter';
  email: string;
}

export default function RoleBasedLayout({ children }: { children: React.ReactNode }) {
  const [isLoading, setIsLoading] = useState(true);
  const [user, setUser] = useState<User | null>(null);
  const [profile, setProfile] = useState<Profile | null>(null);
  const router = useRouter();
  const pathname = usePathname();

  const publicPaths = ['/login', '/signup', '/reset-password', '/'];

  useEffect(() => {
    const checkAuth = async () => {
      try {
        const { data } = await supabase.auth.getSession();
        
        if (!data.session && !publicPaths.includes(pathname)) {
          router.push('/login');
          return;
        }
        
        if (data.session) {
          setUser(data.session.user);
          
          // Get user profile
          const { user: currentUser, profile: userProfile, error } = await getCurrentUser();
          
          if (error) {
            console.error('Error fetching profile:', error);
            if (!publicPaths.includes(pathname)) {
              router.push('/login');
            }
            return;
          }
          
          if (userProfile) {
            setProfile(userProfile);
            
            // Check route access
            if (!hasRouteAccess(userProfile.user_type, pathname)) {
              console.log('User accessing unauthorized route, redirecting...');
              if (userProfile.user_type === 'student') {
                router.push('/dashboard');
              } else {
                router.push('/employer/dashboard');
              }
              return;
            }
          }
        }
      } catch (error) {
        console.error('Auth check error:', error);
        if (!publicPaths.includes(pathname)) {
          router.push('/login');
        }
      } finally {
        setIsLoading(false);
      }
    };

    checkAuth();

    const { data: authListener } = supabase.auth.onAuthStateChange(
      async (event, session) => {
        if (event === 'SIGNED_IN' && session) {
          setUser(session.user);
          
          // Get updated profile
          const { profile: userProfile } = await getCurrentUser();
          if (userProfile) {
            setProfile(userProfile);
            
            // Redirect based on user type
            if (pathname === '/login') {
              if (userProfile.user_type === 'student') {
                router.push('/dashboard');
              } else {
                router.push('/employer/dashboard');
              }
            }
          }
        } else if (event === 'SIGNED_OUT') {
          setUser(null);
          setProfile(null);
          if (!publicPaths.includes(pathname)) router.push('/login');
        }
      }
    );

    return () => {
      if (authListener && authListener.subscription) {
        authListener.subscription.unsubscribe();
      }
    };
  }, [pathname, router]);

  if (isLoading) {
    return (
      <div className="flex h-screen items-center justify-center bg-gradient-to-br from-gray-50 to-gray-100">
        <div className="text-center">
          <div className="h-12 w-12 rounded-full border-4 border-t-indigo-600 border-indigo-200 animate-spin mx-auto"></div>
          <div className="mt-4 text-gray-900 font-medium">Loading...</div>
        </div>
      </div>
    );
  }

  // Don't render layout for public pages
  if (publicPaths.includes(pathname)) {
    return <>{children}</>;
  }

  // Render appropriate layout based on user type
  if (profile?.user_type === 'student') {
    return <StudentLayout>{children}</StudentLayout>;
  } else if (profile?.user_type === 'recruiter') {
    return <RecruiterLayout>{children}</RecruiterLayout>;
  }

  // Fallback for users without a profile
  if (user && !profile) {
    // Option 1: Show a spinner
    return (
      <div className="flex h-screen items-center justify-center bg-gradient-to-br from-gray-50 to-gray-100">
        <div className="text-center">
          <div className="h-12 w-12 rounded-full border-4 border-t-indigo-600 border-indigo-200 animate-spin mx-auto"></div>
          <div className="mt-4 text-gray-900 font-medium">Loading profile...</div>
        </div>
      </div>
    );
    // Option 2: Or log out the user and redirect to login
    // await supabase.auth.signOut();
    // router.push('/login');
    // return null;
  }

  return <>{children}</>;
} 