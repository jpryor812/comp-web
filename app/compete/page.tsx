'use client';

import Image from 'next/image';
import { useRouter } from 'next/navigation';
import { Calendar, Users, ChevronRight, Trophy } from 'lucide-react';

export default function CompetePage() {
  const router = useRouter();

  return (
    <div className="min-h-screen">
      {/* Main Content Container */}
      <div className="max-w-[60%] mx-auto">
        {/* Header */}
        <div className="px-5 pt-5 pb-6">
          <h1 className="text-2xl font-bold text-gray-800 mb-2">
            Investment Competitions
          </h1>
          <p className="text-base text-gray-500">
            Join competitions and climb the leaderboards
          </p>
        </div>

        {/* Content */}
        <div className="px-5 pb-24">
          {/* Active Competitions Header */}
          <div>
            <h2 className="text-xl font-bold text-gray-900 mb-4">Active Competitions</h2>
          </div>

          {/* Your Competitions Dashboard */}
          <div className="bg-gray-100 rounded-2xl p-5 mb-6 shadow-sm">
            <div className="rounded-xl overflow-hidden">
              {/* Purple Header Section */}
              <div className="h-[100px] bg-gradient-to-r from-purple-600 to-blue-500 flex items-center px-4">
                <div className="w-[50px] h-[50px] rounded-full bg-white/20 flex items-center justify-center mr-2.5">
                  <Trophy className="h-8 w-8 text-white" />
                </div>
                <div className="flex-1 bg-black/20 rounded-2xl px-4 py-2.5">
                  <p className="text-white font-semibold text-base">Total Pot: $40,000</p>
                  <p className="text-white font-semibold text-base">Top Prize: $1,000</p>
                </div>
              </div>
              
              <div className="p-5 bg-white">
                <div className="flex items-center mb-4">
                  <h3 className="text-lg font-semibold text-gray-800">PPS Investment League</h3>
                  <Image 
                    src="/PPS-logo.png"
                    alt="PPS Logo"
                    width={40}
                    height={40}
                    className="ml-2.5"
                  />
                </div>

                <div className="space-y-2 mb-4">
                  <div className="flex justify-between">
                    <span className="text-sm text-gray-500">Your Rank:</span>
                    <span className="text-sm font-medium text-gray-800">192 of 8000</span>
                  </div>

                  <div className="flex justify-between">
                    <span className="text-sm text-gray-500">Investment Return:</span>
                    <span className="text-sm font-medium text-green-600">+12.4%</span>
                  </div>

                  <div className="flex justify-between">
                    <span className="text-sm text-gray-500">Competition End Date:</span>
                    <span className="text-sm font-medium text-gray-800">May 31, 2026</span>
                  </div>
                  
                  <div className="flex justify-between">
                    <span className="text-sm text-gray-500">Projected Winnings:</span>
                    <span className="text-sm font-medium text-green-600">$340</span>
                  </div>
                </div>

                <div className="mb-4">
                  <div className="h-2 bg-gray-200 rounded-full overflow-hidden">
                    <div className="h-full bg-purple-600 w-[65%]" />
                  </div>
                </div>

                <button 
                  className="w-full bg-purple-600 text-white font-semibold py-3.5 rounded-xl hover:bg-purple-700 transition-colors"
                  onClick={() => router.push('/leaderboard')}
                >
                  View Leaderboard
                </button>
              </div>
            </div>
          </div>

          {/* Upcoming Competitions Header */}
          <h2 className="text-xl font-bold text-gray-600 mb-4">Upcoming Competitions</h2>

          {/* Featured Competition Cards */}
          <div className="space-y-6 bg-gray-100 rounded-2xl p-5 mb-6 shadow-sm">
          <div className="bg-white rounded-2xl overflow-hidden border border-gray-100 shadow-sm">
              <div className="h-[100px] bg-gradient-to-r from-purple-600 to-blue-500 flex items-center px-4">
                <div className="w-[50px] h-[50px] rounded-full bg-white/20 flex items-center justify-center mr-2.5">
                  <Trophy className="h-8 w-8 text-white" />
                </div>
                <div className="flex-1 bg-black/20 rounded-2xl px-4 py-2.5">
                  <p className="text-white font-semibold text-base">Prize: $1,000</p>
                  <p className="text-white font-semibold text-base">Top Prize: $250</p>
                </div>
              </div>

              <div className="p-5">
                <h3 className="text-xl font-bold text-gray-800 mb-1">Comp Quarterly Push Competition</h3>
                <p className="text-base text-gray-500 mb-4">Comp</p>
                
                <div className="space-y-2.5 mb-4">
                  <div className="flex items-center">
                    <Calendar className="h-5 w-5 text-gray-500 mr-2.5" />
                    <span className="text-base text-gray-600">Sep 23, 2025 - Dec 23, 2025</span>
                  </div>
                  
                  <div className="flex items-center">
                    <Users className="h-5 w-5 text-gray-500 mr-2.5" />
                    <span className="text-base text-gray-600">2500 participants</span>
                  </div>
                </div>
                
                <p className="text-base text-gray-600 leading-6 mb-5">
                  Pursue whichever strategies you think best to earn the best return this quarter.
                </p>
                
                <button 
                  onClick={() => router.push('/compete/quarterly-push')}
                  className="bg-purple-600 text-white font-semibold py-3.5 px-5 rounded-2xl inline-flex items-center hover:bg-purple-700 transition-colors"
                >
                  Register Now
                  <ChevronRight className="h-5 w-5 ml-2" />
                </button>
              </div>
            </div>

            <div className="bg-white rounded-2xl overflow-hidden border border-gray-100 shadow-sm">
              <div className="h-[100px] bg-gradient-to-r from-purple-600 to-blue-500 flex items-center px-4">
                <div className="w-[50px] h-[50px] rounded-full bg-white/20 flex items-center justify-center mr-2.5">
                  <Trophy className="h-8 w-8 text-white" />
                </div>
                <div className="flex-1 bg-black/20 rounded-2xl px-4 py-2.5">
                  <p className="text-white font-semibold text-base">Prize: $10,000</p>
                  <p className="text-white font-semibold text-base">Top Prize: $2,000</p>
                </div>
              </div>

              <div className="p-5">
                <h3 className="text-xl font-bold text-gray-800 mb-1">Comp Annual Returns Competition</h3>
                <p className="text-base text-gray-500 mb-4">Comp</p>
                
                <div className="space-y-2.5 mb-4">
                  <div className="flex items-center">
                    <Calendar className="h-5 w-5 text-gray-500 mr-2.5" />
                    <span className="text-base text-gray-600">Sep 12, 2025 - Sep 12, 2026</span>
                  </div>
                  
                  <div className="flex items-center">
                    <Users className="h-5 w-5 text-gray-500 mr-2.5" />
                    <span className="text-base text-gray-600">10000 participants</span>
                  </div>
                </div>
                
                <p className="text-base text-gray-600 leading-6 mb-5">
                  Pursue whichever strategies you think best to earn the best return this year.
                </p>
                
                <button 
                  onClick={() => router.push('/compete/annual-returns')}
                  className="bg-purple-600 text-white font-semibold py-3.5 px-5 rounded-2xl inline-flex items-center hover:bg-purple-700 transition-colors"
                >
                  Register Now
                  <ChevronRight className="h-5 w-5 ml-2" />
                </button>
              </div>
            </div>

            {/* Jane Street Card */}
            <div className="bg-white rounded-2xl overflow-hidden border border-gray-100 shadow-sm">
              <div className="h-[100px] bg-gradient-to-r from-purple-600 to-blue-500 flex items-center px-4">
                <div className="w-[50px] h-[50px] rounded-full bg-white/20 flex items-center justify-center mr-2.5">
                  <Trophy className="h-8 w-8 text-white" />
                </div>
                <div className="flex-1 bg-black/20 rounded-2xl px-4 py-2.5">
                  <p className="text-white font-semibold text-base">Prize: Internship Interview + $2,500</p>
                </div>
              </div>

              <div className="p-5">
                <h3 className="text-xl font-bold text-gray-800 mb-1">Jane Street Options Trading</h3>
                <p className="text-base text-gray-500 mb-4">Jane Street Capital</p>
                
                <div className="space-y-2.5 mb-4">
                  <div className="flex items-center">
                    <Calendar className="h-5 w-5 text-gray-500 mr-2.5" />
                    <span className="text-base text-gray-600">Jun 1, 2025 - Jul 1, 2025</span>
                  </div>
                  
                  <div className="flex items-center">
                    <Users className="h-5 w-5 text-gray-500 mr-2.5" />
                    <span className="text-base text-gray-600">550 participants</span>
                  </div>
                </div>
                
                <p className="text-base text-gray-600 leading-6 mb-5">
                  Use options strategies to maximize returns in this high-stakes competition.
                </p>
                
                <button 
                  onClick={() => router.push('/compete/jane-street-options')}
                  className="bg-purple-600 text-white font-semibold py-3.5 px-5 rounded-2xl inline-flex items-center hover:bg-purple-700 transition-colors"
                >
                  Register Now
                  <ChevronRight className="h-5 w-5 ml-2" />
                </button>
              </div>
            </div>

            {/* Carnegie Mellon Card */}
            <div className="bg-white rounded-2xl overflow-hidden border border-gray-100 shadow-sm">
              <div className="h-[100px] bg-gradient-to-r from-purple-600 to-blue-500 flex items-center px-4">
                <div className="w-[50px] h-[50px] rounded-full bg-white/20 flex items-center justify-center mr-2.5">
                  <Trophy className="h-8 w-8 text-white" />
                </div>
                <div className="flex-1 bg-black/20 rounded-2xl px-4 py-2.5">
                  <p className="text-white font-semibold text-base">Private Info Session + Meeting with Recruiter</p>
                </div>
              </div>

              <div className="p-5">
                <h3 className="text-xl font-bold text-gray-800 mb-1">Carnegie Mellon Mental Math</h3>
                <p className="text-base text-gray-500 mb-4">Carnegie Mellon University</p>
                
                <div className="space-y-2.5 mb-4">
                  <div className="flex items-center">
                    <Calendar className="h-5 w-5 text-gray-500 mr-2.5" />
                    <span className="text-base text-gray-600">Sep 17, 2025</span>
                  </div>
                  
                  <div className="flex items-center">
                    <Users className="h-5 w-5 text-gray-500 mr-2.5" />
                    <span className="text-base text-gray-600">1200 participants</span>
                  </div>
                </div>
                
                <p className="text-base text-gray-600 leading-6 mb-5">
                  Test your mental math skills to impress one of the top universities in the world
                </p>
                
                <button 
                  onClick={() => router.push('/compete/carnegie-mellon-math')}
                  className="bg-purple-600 text-white font-semibold py-3.5 px-5 rounded-2xl inline-flex items-center hover:bg-purple-700 transition-colors"
                >
                  Register Now
                  <ChevronRight className="h-5 w-5 ml-2" />
                </button>
              </div>
            </div>
          </div>
          
          {/* More Competitions Section */}
          <div className="text-center mt-5 mb-10">
            <div className="mb-4">
              <span className="text-4xl">⭐</span>
            </div>
            
            <h2 className="text-2xl font-bold text-gray-800 mb-2">Want more competitions?</h2>
            <p className="text-base text-gray-500 mb-6 px-5 leading-6">
              Complete more learning modules to unlock additional competitions
            </p>
            
            <button className="border border-gray-200 rounded-2xl py-3.5 px-6 hover:bg-gray-50 transition-colors">
              <span className="text-base font-semibold text-gray-800">Go to Learning Center</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
} 