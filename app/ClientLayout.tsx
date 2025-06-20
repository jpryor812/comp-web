"use client";

import Sidebar from '@/components/Sidebar';
import Header from '@/components/Header';
import { useEffect, useState } from 'react';
import { useRouter, usePathname } from 'next/navigation';
import { supabase } from '@/utils/supabase';
import { User } from "@supabase/supabase-js";

export default function ClientLayout({ children }: { children: React.ReactNode }) {
  const [isLoading, setIsLoading] = useState(true);
  const [user, setUser] = useState<User | null>(null);
  const router = useRouter();
  const pathname = usePathname();

  const publicPaths = ['/login', '/signup', '/reset-password'];

  useEffect(() => {
    // Your existing auth check code
    const checkAuth = async () => {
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

    const { data: authListener } = supabase.auth.onAuthStateChange(
      async (event, session) => {
        if (event === 'SIGNED_IN' && session) {
          setUser(session.user);
          if (pathname === '/login') router.push('/');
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