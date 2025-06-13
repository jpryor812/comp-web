'use client';

import { useRouter } from 'next/navigation';
import Image from 'next/image';
import { BookOpen, Trophy, Briefcase, Target } from 'lucide-react';
import { educationModules } from '@/data/educationData';
import { jobListings } from '@/data/careerData';

export default function Home() {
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
          <div className="bg-white rounded-xl p-6 shadow-sm">
            <div className="flex items-center">
              <div className="p-3 bg-[#6C5CE7]/10 rounded-lg mr-4">
                <BookOpen className="h-6 w-6 text-[#6C5CE7]" />
              </div>
              <div>
                <p className="text-sm text-gray-500">In Progress</p>
                <p className="text-2xl font-semibold">{inProgressModules.length} Modules</p>
              </div>
            </div>
          </div>
          
          <div className="bg-white rounded-xl p-6 shadow-sm">
            <div className="flex items-center">
              <div className="p-3 bg-[#00C9FF]/10 rounded-lg mr-4">
                <Trophy className="h-6 w-6 text-[#00C9FF]" />
              </div>
              <div>
                <p className="text-sm text-gray-500">Completed</p>
                <p className="text-2xl font-semibold">
                  {educationModules.filter(m => m.completed).length} Modules
                </p>
              </div>
            </div>
          </div>
          
          <div className="bg-white rounded-xl p-6 shadow-sm">
            <div className="flex items-center">
              <div className="p-3 bg-[#FF8A65]/10 rounded-lg mr-4">
                <Briefcase className="h-6 w-6 text-[#FF8A65]" />
              </div>
              <div>
                <p className="text-sm text-gray-500">Featured Jobs</p>
                <p className="text-2xl font-semibold">{featuredJobs.length} Positions</p>
              </div>
            </div>
          </div>
          
          <div className="bg-white rounded-xl p-6 shadow-sm">
            <div className="flex items-center">
              <div className="p-3 bg-[#AA26DA]/10 rounded-lg mr-4">
                <Target className="h-6 w-6 text-[#AA26DA]" />
              </div>
              <div>
                <p className="text-sm text-gray-500">Active Challenges</p>
                <p className="text-2xl font-semibold">3</p>
              </div>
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
            
            <div className="bg-gradient-to-r from-[#FF5E62] to-[#FF9966] rounded-xl p-6 text-white">
              <h3 className="font-semibold mb-2">Market Prediction</h3>
              <p className="text-sm opacity-90 mb-4">Predict market movements</p>
              <div className="flex items-center text-sm">
                <span className="mr-4">2 weeks left</span>
                <span>85 participants</span>
              </div>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}
