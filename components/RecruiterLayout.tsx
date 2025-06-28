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

export default function RecruiterLayout({ children }: { children: React.ReactNode }) {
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
            
            // Check if user is a recruiter
            if (userProfile.user_type !== 'recruiter') {
              console.log('Non-recruiter user accessing recruiter layout, redirecting...');
              router.push('/login');
              return;
            }
            
            // Check route access
            if (!hasRouteAccess('recruiter', pathname)) {
              console.log('Recruiter user accessing unauthorized route, redirecting...');
              router.push('/employer');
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
            if (userProfile.user_type === 'recruiter') {
              if (pathname === '/login') router.push('/employer');
            } else {
              // Redirect students to their dashboard
              router.push('/dashboard');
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
      <div className="flex h-screen items-center justify-center bg-gradient-to-br from-emerald-50 to-teal-100">
        <div className="text-center">
          <div className="h-12 w-12 rounded-full border-4 border-t-emerald-600 border-emerald-200 animate-spin mx-auto"></div>
          <div className="mt-4 text-emerald-900 font-medium">Loading Recruiter Portal...</div>
        </div>
      </div>
    );
  }

  // Don't render layout for public pages
  if (publicPaths.includes(pathname)) {
    return <>{children}</>;
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-emerald-50 to-teal-100">
      <Sidebar userType="recruiter" />
      <main className="pl-64">
        <Header userType="recruiter" profile={profile} />
        <div className="p-6">
          {children}
        </div>
      </main>
    </div>
  );
} 