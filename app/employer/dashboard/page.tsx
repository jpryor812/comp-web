"use client";

import { useState, useEffect } from 'react';
import { getCurrentUser } from '@/utils/supabase';
import { Building2, Users, FileText, TrendingUp, Plus, Eye, MessageSquare } from 'lucide-react';
import Link from 'next/link';

interface Profile {
  id: string;
  user_id: string;
  username: string;
  first_name: string;
  last_name: string;
  user_type: 'student' | 'recruiter';
  email: string;
}

export default function RecruiterDashboard() {
  const [profile, setProfile] = useState<Profile | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const fetchProfile = async () => {
      try {
        const { profile: userProfile } = await getCurrentUser();
        setProfile(userProfile);
      } catch (error) {
        console.error('Error fetching profile:', error);
      } finally {
        setIsLoading(false);
      }
    };

    fetchProfile();
  }, []);

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-emerald-600"></div>
      </div>
    );
  }

  const stats = [
    {
      title: 'Active Jobs',
      value: '8',
      change: '+2',
      changeType: 'positive',
      icon: Building2,
      color: 'text-emerald-600',
      bgColor: 'bg-emerald-50'
    },
    {
      title: 'Total Applicants',
      value: '156',
      change: '+23',
      changeType: 'positive',
      icon: Users,
      color: 'text-blue-600',
      bgColor: 'bg-blue-50'
    },
    {
      title: 'Interviews Scheduled',
      value: '23',
      change: '+5',
      changeType: 'positive',
      icon: MessageSquare,
      color: 'text-purple-600',
      bgColor: 'bg-purple-50'
    },
    {
      title: 'Response Rate',
      value: '87%',
      change: '+3%',
      changeType: 'positive',
      icon: TrendingUp,
      color: 'text-orange-600',
      bgColor: 'bg-orange-50'
    }
  ];

  const recentJobs = [
    {
      id: 1,
      title: 'Senior Financial Analyst',
      company: 'Tech Corp',
      applicants: 45,
      status: 'Active',
      postedDate: '2024-01-15'
    },
    {
      id: 2,
      title: 'Investment Banking Associate',
      company: 'Tech Corp',
      applicants: 32,
      status: 'Active',
      postedDate: '2024-01-10'
    },
    {
      id: 3,
      title: 'Quantitative Trader',
      company: 'Tech Corp',
      applicants: 28,
      status: 'Active',
      postedDate: '2024-01-05'
    }
  ];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Recruiter Dashboard</h1>
          <p className="text-gray-600">Welcome back, {profile ? `${profile.first_name} ${profile.last_name}` : 'Recruiter'}!</p>
        </div>
        <Link
          href="/careers"
          className="inline-flex items-center px-4 py-2 bg-emerald-600 text-white rounded-lg hover:bg-emerald-700 transition-colors"
        >
          <Plus className="h-4 w-4 mr-2" />
          Post New Job
        </Link>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {stats.map((stat) => (
          <div key={stat.title} className="bg-white rounded-lg p-6 shadow-sm border border-gray-200">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">{stat.title}</p>
                <p className="text-2xl font-bold text-gray-900">{stat.value}</p>
                <p className={`text-sm ${stat.changeType === 'positive' ? 'text-green-600' : 'text-red-600'}`}>
                  {stat.change} from last month
                </p>
              </div>
              <div className={`p-3 rounded-lg ${stat.bgColor}`}>
                <stat.icon className={`h-6 w-6 ${stat.color}`} />
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Recent Jobs */}
      <div className="bg-white rounded-lg shadow-sm border border-gray-200">
        <div className="p-6 border-b border-gray-200">
          <h2 className="text-lg font-semibold text-gray-900">Recent Job Postings</h2>
        </div>
        <div className="p-6">
          <div className="space-y-4">
            {recentJobs.map((job) => (
              <div key={job.id} className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
                <div className="flex-1">
                  <h3 className="font-medium text-gray-900">{job.title}</h3>
                  <p className="text-sm text-gray-600">{job.company}</p>
                  <div className="flex items-center gap-4 mt-2">
                    <span className="text-sm text-gray-500">{job.applicants} applicants</span>
                    <span className="text-sm text-gray-500">Posted {job.postedDate}</span>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-green-100 text-green-800">
                    {job.status}
                  </span>
                  <Link
                    href={`/employer/job-preview`}
                    className="inline-flex items-center p-2 text-gray-400 hover:text-gray-600 transition-colors"
                  >
                    <Eye className="h-4 w-4" />
                  </Link>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Quick Actions */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <Link
          href="/applicants"
          className="bg-white p-6 rounded-lg shadow-sm border border-gray-200 hover:shadow-md transition-shadow"
        >
          <Users className="h-8 w-8 text-blue-600 mb-4" />
          <h3 className="font-semibold text-gray-900 mb-2">View Applicants</h3>
          <p className="text-sm text-gray-600">Review and manage job applications</p>
        </Link>

        <Link
          href="/careers"
          className="bg-white p-6 rounded-lg shadow-sm border border-gray-200 hover:shadow-md transition-shadow"
        >
          <FileText className="h-8 w-8 text-emerald-600 mb-4" />
          <h3 className="font-semibold text-gray-900 mb-2">Manage Jobs</h3>
          <p className="text-sm text-gray-600">Edit and update job postings</p>
        </Link>

        <Link
          href="/company-about-us"
          className="bg-white p-6 rounded-lg shadow-sm border border-gray-200 hover:shadow-md transition-shadow"
        >
          <Building2 className="h-8 w-8 text-purple-600 mb-4" />
          <h3 className="font-semibold text-gray-900 mb-2">Company Profile</h3>
          <p className="text-sm text-gray-600">Update company information</p>
        </Link>
      </div>
    </div>
  );
}