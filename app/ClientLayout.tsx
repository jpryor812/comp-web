"use client";

import Sidebar from '@/components/Sidebar';
import Header from '@/components/Header';
import { useEffect, useState } from 'react';
import { useRouter, usePathname } from 'next/navigation';
import { supabase } from '@/utils/supabase';
import { User } from "@supabase/supabase-js";

// Set this to true to bypass authentication locally
const BYPASS_AUTH_FOR_DEV = true;

export default function ClientLayout({ children }: { children: React.ReactNode }) {
  const [isLoading, setIsLoading] = useState(true);
  const [user, setUser] = useState<User | null>(null);
  const router = useRouter();
  const pathname = usePathname();

  const publicPaths = ['/login', '/signup', '/reset-password'];

  useEffect(() => {
    const checkAuth = async () => {
      // Skip auth check if BYPASS_AUTH_FOR_DEV is true
      if (BYPASS_AUTH_FOR_DEV) {
        console.log('⚠️ Development mode: Authentication bypassed');
        setIsLoading(false);
        return;
      }

      try {
        const { data } = await supabase.auth.getSession();
        
        if (!data.session && !publicPaths.includes(pathname)) {
          router.push('/login');
        } else if (data.session) {
          setUser(data.session.user);
        }
      } catch (error) {
        console.error('Auth check error:', error);
      } finally {
        setIsLoading(false);
      }
    };

    checkAuth();

    // Only set up the listener if we're not bypassing auth
    if (!BYPASS_AUTH_FOR_DEV) {
      const { data: authListener } = supabase.auth.onAuthStateChange(
        async (event, session) => {
          if (event === 'SIGNED_IN' && session) {
            setUser(session.user);
            if (pathname === '/login') router.push('/dashboard');
          } else if (event === 'SIGNED_OUT') {
            setUser(null);
            if (!publicPaths.includes(pathname)) router.push('/login');
          }
        }
      );

      return () => {
        if (authListener && authListener.subscription) {
          authListener.subscription.unsubscribe();
        }
      };
    }
  }, [pathname, router]);

  if (isLoading) {
    return (
      <div className="flex h-screen items-center justify-center">
        <div className="text-center">
          <div className="h-12 w-12 rounded-full border-4 border-t-indigo-600 border-indigo-200 animate-spin mx-auto"></div>
          <div className="mt-4">Loading...</div>
        </div>
      </div>
    );
  }

  return (
    <>
      <Sidebar />
      <main className="pl-64">
        <Header />
        {children}
      </main>
    </>
  );
} 