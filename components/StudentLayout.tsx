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

interface StudentLayoutProps {
  children: React.ReactNode;
  profile?: Profile;
}

export default function StudentLayout({ children, profile }: StudentLayoutProps) {
  return (
    <div className="min-h-screen">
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