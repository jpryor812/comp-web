"use client";

import { useEffect } from 'react';
import { useRouter, usePathname } from 'next/navigation';
import { useAuth } from './AuthContext';
import { hasRouteAccess } from '@/utils/supabase';
import StudentLayout from './StudentLayout';
import RecruiterLayout from './RecruiterLayout';

export default function RoleBasedLayout({ children }: { children: React.ReactNode }) {
  const { isLoading, isAuthenticated, profile } = useAuth();
  const router = useRouter();
  const pathname = usePathname();

  const publicPaths = ['/login', '/signup', '/reset-password', '/'];
  
  // Check if current path is public (including job preview)
  const isPublicPath = publicPaths.includes(pathname) || pathname.startsWith('/recruit/job-preview');

  // Handle routing based on authentication state
  useEffect(() => {
    // Don't redirect while loading or on public paths
    if (isLoading || isPublicPath) return;

    // If not authenticated, redirect to login
    if (!isAuthenticated) {
      router.push('/login');
      return;
    }

    // If authenticated but no profile, something's wrong
    if (!profile) {
      router.push('/login');
      return;
    }

    // Check route access
    if (!hasRouteAccess(profile.user_type, pathname)) {
      if (profile.user_type === 'student') {
        router.push('/dashboard');
      } else {
        router.push('/recruit');
      }
    }
  }, [isLoading, isAuthenticated, profile, pathname, isPublicPath, router]);

  // Show loading only during initial auth check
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

  // Render public pages without layout
  if (isPublicPath) {
    return <>{children}</>;
  }

  // If not authenticated, show loading while redirect happens
  if (!isAuthenticated || !profile) {
    return (
      <div className="flex h-screen items-center justify-center bg-gradient-to-br from-gray-50 to-gray-100">
        <div className="text-center">
          <div className="h-12 w-12 rounded-full border-4 border-t-indigo-600 border-indigo-200 animate-spin mx-auto"></div>
          <div className="mt-4 text-gray-900 font-medium">Redirecting...</div>
        </div>
      </div>
    );
  }

  // Render appropriate layout based on user type
  if (profile.user_type === 'student') {
    return <StudentLayout profile={profile}>{children}</StudentLayout>;
  } else if (profile.user_type === 'recruiter') {
    return <RecruiterLayout profile={profile}>{children}</RecruiterLayout>;
  }

  // Invalid user type - redirect to login
  return (
    <div className="flex h-screen items-center justify-center bg-gradient-to-br from-gray-50 to-gray-100">
      <div className="text-center">
        <div className="h-12 w-12 rounded-full border-4 border-t-indigo-600 border-indigo-200 animate-spin mx-auto"></div>
        <div className="mt-4 text-gray-900 font-medium">Redirecting...</div>
      </div>
    </div>
  );
} 