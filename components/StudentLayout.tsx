"use client";

import Sidebar from '@/components/Sidebar';
import Header from '@/components/Header';
import { useEffect, useState } from 'react';
import { useRouter, usePathname } from 'next/navigation';
import { supabase, getCurrentUser, hasRouteAccess } from '@/utils/supabase';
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

export default function StudentLayout({ children }: { children: React.ReactNode }) {
  const [isLoading, setIsLoading] = useState(true);
  const [user, setUser] = useState<User | null>(null);
  const [profile, setProfile] = useState<Profile | null>(null);
  const router = useRouter();
  const pathname = usePathname();

  const publicPaths = ['/login', '/signup', '/reset-password'];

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
            router.push('/login');
            return;
          }
          
          if (userProfile) {
            setProfile(userProfile);
            
            // Check if user is a student
            if (userProfile.user_type !== 'student') {
              console.log('Non-student user accessing student layout, redirecting...');
              router.push('/login');
              return;
            }
            
            // Check route access
            if (!hasRouteAccess('student', pathname)) {
              console.log('Student user accessing unauthorized route, redirecting...');
              router.push('/');
              return;
            }
          }
        }
      } catch (error) {
        console.error('Auth check error:', error);
        router.push('/login');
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
            if (userProfile.user_type === 'student') {
              if (pathname === '/login') router.push('/');
            } else {
              // Redirect recruiters to their dashboard
              router.push('/employer');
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
      <div className="flex h-screen items-center justify-center bg-gradient-to-br from-blue-50 to-indigo-100">
        <div className="text-center">
          <div className="h-12 w-12 rounded-full border-4 border-t-blue-600 border-blue-200 animate-spin mx-auto"></div>
          <div className="mt-4 text-blue-900 font-medium">Loading Student Portal...</div>
        </div>
      </div>
    );
  }

  // Don't render layout for public pages
  if (publicPaths.includes(pathname)) {
    return <>{children}</>;
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100">
      <Sidebar userType="student" />
      <main className="pl-64">
        <Header userType="student" profile={profile} />
        <div className="p-6">
          {children}
        </div>
      </main>
    </div>
  );
} 