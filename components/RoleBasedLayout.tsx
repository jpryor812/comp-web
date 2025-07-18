"use client";

import { useEffect, useState } from 'react';
import { useRouter, usePathname } from 'next/navigation';
import { supabase, getCurrentUser, hasRouteAccess } from '@/utils/supabase';
import { User } from "@supabase/supabase-js";
import StudentLayout from './StudentLayout';
import RecruiterLayout from './RecruiterLayout';
import ResearchChatButton from './ResearchChatButton';
import ResearchChatWindow from './ResearchChatWindow';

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
  const [isChatOpen, setIsChatOpen] = useState(false);
  const router = useRouter();
  const pathname = usePathname();

  const publicPaths = ['/login', '/signup', '/reset-password', '/'];
  const isPublicPath = publicPaths.includes(pathname) || pathname.startsWith('/recruit/job-preview');

  useEffect(() => {
    // Skip auth check for public paths
    if (isPublicPath) {
      setIsLoading(false);
      return;
    }

    const checkAuth = async () => {
      try {
        const { data: { session } } = await supabase.auth.getSession();
        
        if (!session) {
          router.push('/login');
          return;
        }

        setUser(session.user);
        
        const { profile: userProfile, error } = await getCurrentUser();
        if (error || !userProfile) {
          router.push('/login');
          return;
        }

        setProfile(userProfile);

        // Check route access only once on load
        if (!hasRouteAccess(userProfile.user_type, pathname)) {
          if (userProfile.user_type === 'student') {
            router.push('/dashboard');
          } else {
            router.push('/recruit');
          }
        }
      } catch (error) {
        console.error('Auth error:', error);
        router.push('/login');
      } finally {
        setIsLoading(false);
      }
    };

    checkAuth();
  }, [pathname, isPublicPath]);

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

  if (isPublicPath) {
    return <>{children}</>;
  }

  if (!user || !profile) {
    return (
      <div className="flex h-screen items-center justify-center bg-gradient-to-br from-gray-50 to-gray-100">
        <div className="text-center">
          <div className="h-12 w-12 rounded-full border-4 border-t-indigo-600 border-indigo-200 animate-spin mx-auto"></div>
          <div className="mt-4 text-gray-900 font-medium">Redirecting...</div>
        </div>
      </div>
    );
  }

  if (profile.user_type === 'student') {
    return (
      <>
        <StudentLayout profile={profile}>{children}</StudentLayout>
        <ResearchChatButton onClick={() => setIsChatOpen(true)} />
        <ResearchChatWindow 
          isOpen={isChatOpen} 
          onClose={() => setIsChatOpen(false)} 
        />
      </>
    );
  } else if (profile.user_type === 'recruiter') {
    return (
      <>
        <RecruiterLayout profile={profile}>{children}</RecruiterLayout>
        <ResearchChatButton onClick={() => setIsChatOpen(true)} />
        <ResearchChatWindow 
          isOpen={isChatOpen} 
          onClose={() => setIsChatOpen(false)} 
        />
      </>
    );
  }

  return null;
} 