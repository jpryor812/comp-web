'use client';

import { useRouter } from 'next/navigation';
import Image from 'next/image';
import { BookOpen, Trophy, Briefcase, Target } from 'lucide-react';
import { educationModules } from '@/data/educationData';
import { jobListings } from '@/data/careerData';

export default function Dashboard() {
  const router = useRouter();
  
  // Get in-progress modules
  const inProgressModules = educationModules.filter(module => module.inProgress);
  
  // Get featured jobs
  const featuredJobs = jobListings.filter(job => job.featured);

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Hero Section */}
      <div className="bg-gradient-to-r from-[#6C5CE7] to-[#8B75F2] text-white py-16 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto">
          <h1 className="text-4xl font-bold mb-4">Welcome to Comp</h1>
          <p className="text-xl opacity-90">Your journey to financial expertise starts here</p>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        {/* Quick Stats */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-12">
          {/* Best Portfolio */}
          <div className="bg-white rounded-xl p-6 shadow-sm">
            <div className="flex items-center">
              <div className="p-3 bg-green-100 rounded-lg mr-4">
                {/* Portfolio Icon */}
                <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6 text-green-600" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 17v-2a4 4 0 014-4h10a4 4 0 014 4v2M16 7a4 4 0 11-8 0 4 4 0 018 0z" /></svg>
              </div>
              <div>
                <p className="text-sm text-gray-500">Best Portfolio</p>
                <p className="text-2xl font-semibold text-green-600">+12.4%</p>
                <p className="text-xs text-gray-400">PPS Investment League</p>
              </div>
            </div>
          </div>
          {/* Places Gained/Lost */}
          <div className="bg-white rounded-xl p-6 shadow-sm">
            <div className="flex items-center">
              <div className="p-3 bg-blue-100 rounded-lg mr-4">
                {/* Arrow Icon */}
                <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6 text-blue-600" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 10l7-7m0 0l7 7m-7-7v18" /></svg>
              </div>
              <div>
                <p className="text-sm text-gray-500">Places Gained/Lost</p>
                <p className="text-2xl font-semibold">
                  <span className="text-green-600">+120</span> / <span className="text-red-500">-30</span>
                </p>
                <p className="text-xs text-gray-400">73rd, PPS | 92nd, Jane Street</p>
              </div>
            </div>
          </div>
          {/* Jobs Qualified For */}
          <div className="bg-white rounded-xl p-6 shadow-sm">
            <div className="flex items-center">
              <div className="p-3 bg-orange-100 rounded-lg mr-4">
                {/* Briefcase Icon */}
                <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6 text-orange-500" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m2 0a2 2 0 002-2V7a2 2 0 00-2-2H7a2 2 0 00-2 2v3a2 2 0 002 2zm0 0v6a2 2 0 01-2 2H7a2 2 0 01-2-2v-6" /></svg>
              </div>
              <div>
                <p className="text-sm text-gray-500">Jobs Qualified For</p>
                <p className="text-2xl font-semibold">3 Positions</p>
                <p className="text-xs text-gray-400">Featured Jobs</p>
              </div>
            </div>
          </div>
          {/* Daily Streak */}
          <div className="bg-white rounded-xl p-6 shadow-sm">
            <div className="flex items-center mb-2">
              <div className="p-3 bg-purple-100 rounded-lg mr-4">
                {/* Fire Icon */}
                <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6 text-purple-500" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 3v2.25M12 21v-2.25M4.219 4.219l1.591 1.591M18.19 18.19l-1.591-1.591M1 12h2.25M21 12h-2.25M4.219 19.781l1.591-1.591M18.19 5.81l-1.591 1.591" /></svg>
              </div>
              <div>
                <p className="text-sm text-gray-500">Daily Streak</p>
                <p className="text-2xl font-semibold">4 Days</p>
                <p className="text-xs text-gray-400">Keep it up for a 7-day badge!</p>
              </div>
            </div>
            {/* Progress Bar */}
            <div className="w-full h-2 bg-gray-100 rounded-full overflow-hidden mt-2">
              <div className="h-full rounded-full bg-purple-400" style={{ width: `${(4/7)*100}%` }} />
            </div>
          </div>
        </div>

        {/* Continue Learning Section */}
        <section className="mb-12">
          <div className="flex justify-between items-center mb-6">
            <h2 className="text-2xl font-semibold">Continue Learning</h2>
            <button 
              onClick={() => router.push('/education')}
              className="text-[#6C5CE7] hover:text-[#5B4BC4] font-medium"
            >
              View All
            </button>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {inProgressModules.slice(0, 3).map(module => (
              <div 
                key={module.id}
                className="bg-white rounded-xl p-6 shadow-sm hover:shadow-md transition-shadow cursor-pointer"
                onClick={() => router.push(`/education/${module.id}`)}
              >
                <div className="flex items-center mb-4">
                  <div 
                    className="w-12 h-12 rounded-lg flex items-center justify-center mr-4"
                    style={{ backgroundColor: module.iconBg }}
                  >
                    <BookOpen className="h-6 w-6 text-white" />
                  </div>
                  <div>
                    <h3 className="font-semibold">{module.title}</h3>
                    <p className="text-sm text-gray-500">{module.lessons} lessons</p>
                  </div>
                </div>
                <div className="w-full h-2 bg-gray-100 rounded-full overflow-hidden">
                  <div 
                    className="h-full rounded-full"
                    style={{ 
                      width: `${module.progressPercentage}%`,
                      backgroundColor: module.iconBg
                    }}
                  />
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* Featured Jobs Section */}
        <section className="mb-12">
          <div className="flex justify-between items-center mb-6">
            <h2 className="text-2xl font-semibold">Featured Opportunities</h2>
            <button 
              onClick={() => router.push('/careers')}
              className="text-[#6C5CE7] hover:text-[#5B4BC4] font-medium"
            >
              View All
            </button>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {featuredJobs.slice(0, 3).map(job => (
              <div 
                key={job.id}
                className="bg-white rounded-xl p-6 shadow-sm hover:shadow-md transition-shadow cursor-pointer"
                onClick={() => router.push(`/careers/${job.id}`)}
              >
                <div className="flex items-center mb-4">
                  <div className="w-12 h-12 rounded-lg bg-[#F1F5FF] flex items-center justify-center mr-4">
                    <Briefcase className="h-6 w-6 text-[#6C5CE7]" />
                  </div>
                  <div>
                    <h3 className="font-semibold">{job.title}</h3>
                    <p className="text-sm text-gray-500">{job.company}</p>
                  </div>
                </div>
                <div className="flex items-center text-sm text-gray-500">
                  <span className="mr-4">{job.location}</span>
                  <span>{job.type}</span>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* Active Challenges Section */}
        <section>
          <div className="flex justify-between items-center mb-6">
            <h2 className="text-2xl font-semibold">Active Challenges</h2>
            <button 
              onClick={() => router.push('/compete')}
              className="text-[#6C5CE7] hover:text-[#5B4BC4] font-medium"
            >
              View All
            </button>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="bg-gradient-to-r from-[#6C5CE7] to-[#8B75F2] rounded-xl p-6 text-white">
              <h3 className="font-semibold mb-2">Options Trading Challenge</h3>
              <p className="text-sm opacity-90 mb-4">Test your options trading skills</p>
              <div className="flex items-center text-sm">
                <span className="mr-4">3 days left</span>
                <span>50 participants</span>
              </div>
            </div>
            
            <div className="bg-gradient-to-r from-[#00C9FF] to-[#92FE9D] rounded-xl p-6 text-white">
              <h3 className="font-semibold mb-2">Portfolio Competition</h3>
              <p className="text-sm opacity-90 mb-4">Build the best performing portfolio</p>
              <div className="flex items-center text-sm">
                <span className="mr-4">1 week left</span>
                <span>120 participants</span>
              </div>
            </div>
            
            <div className="bg-gradient-to-r from-[#FF6B6B] to-[#FFE66D] rounded-xl p-6 text-white">
              <h3 className="font-semibold mb-2">Financial Ratios Quiz</h3>
              <p className="text-sm opacity-90 mb-4">Test your financial knowledge</p>
              <div className="flex items-center text-sm">
                <span className="mr-4">5 days left</span>
                <span>85 participants</span>
              </div>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}
