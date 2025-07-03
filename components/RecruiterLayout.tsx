"use client";

import Sidebar from '@/components/Sidebar';
import Header from '@/components/Header';

interface Profile {
  id: string;
  user_id: string;
  username: string;
  first_name: string;
  last_name: string;
  user_type: 'student' | 'recruiter';
  email: string;
}

interface RecruiterLayoutProps {
  children: React.ReactNode;
  profile?: Profile;
}

export default function RecruiterLayout({ children, profile }: RecruiterLayoutProps) {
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