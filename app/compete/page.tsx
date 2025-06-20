'use client';

import Image from 'next/image';
import { useRouter } from 'next/navigation';
import { Calendar, Users, ChevronRight, Trophy, Star, TrendingUp, Award, Zap } from 'lucide-react';
import { useState, useEffect } from 'react';

export default function CompetePage() {
  const router = useRouter();
  const [showBanner, setShowBanner] = useState(true);
  
  // For animation effects
  const [isLoaded, setIsLoaded] = useState(false);
  useEffect(() => {
    setIsLoaded(true);
  }, []);
  
  return (
    <div className="min-h-screen animated-gradient-bg">
      {/* Floating achievement notification */}

      {/* Hero Section */}
      <div className={`relative overflow-hidden py-10 transition-all duration-1000 transform ${isLoaded ? 'translate-y-0 opacity-100' : 'translate-y-10 opacity-0'}`}>
        <div className="max-w-5xl mx-auto text-center px-4">
          <h1 className="text-4xl md:text-5xl font-bold mb-4 bg-clip-text text-transparent bg-gradient-to-r from-purple-600 via-blue-500 to-purple-600">
            Investment Competitions
          </h1>
          <p className="text-lg text-gray-600 mb-8">Compete. Win. Get Noticed by Top Firms.</p>
          
          {/* Stats bar */}
          <div className="flex flex-wrap justify-center gap-6 md:gap-12 mb-10">
            <div className="flex flex-col items-center">
              <div className="text-2xl font-bold text-purple-600">$86,500+</div>
              <div className="text-sm text-gray-500">in Total Prizes</div>
            </div>
            <div className="flex flex-col items-center">
              <div className="text-2xl font-bold text-blue-500">12,400+</div>
              <div className="text-sm text-gray-500">Active Competitors</div>
            </div>
            <div className="flex flex-col items-center">
              <div className="text-2xl font-bold text-emerald-500">24</div>
              <div className="text-sm text-gray-500">Top Firms Recruiting</div>
            </div>
          </div>
        </div>
      </div>

      {/* Content Grid */}
      <div className="max-w-6xl mx-auto px-4 pb-20">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          {/* Left Column - Active Competitions */}
          <div className={`transition-all duration-1000 delay-300 transform ${isLoaded ? 'translate-x-0 opacity-100' : 'translate-x-20 opacity-0'}`}>
            <div className="flex items-center gap-3 mb-5">
              <div className="bg-purple-100 p-2 rounded-lg">
                <Zap className="h-5 w-5 text-purple-600" />
              </div>
              <h2 className="text-2xl font-bold">Active Competitions</h2>
            </div>

            {/* Your active competition card - with improved design */}
            <div className="bg-white bg-opacity-95 rounded-2xl overflow-hidden shadow-md hover:shadow-xl transition-all duration-300 transform hover:-translate-y-1 border border-purple-100">
              {/* Purple Header Section */}
              <div className="h-[120px] bg-gradient-to-r from-purple-600 to-blue-500 relative overflow-hidden">
                {/* Animated sparkle effects */}
                <div className="absolute top-0 left-0 w-full h-full opacity-20">
                  <div className="absolute top-1/4 left-1/3 w-2 h-2 rounded-full bg-white animate-pulse"></div>
                  <div className="absolute top-1/3 left-1/2 w-1 h-1 rounded-full bg-white animate-ping"></div>
                  <div className="absolute top-1/2 left-1/4 w-3 h-3 rounded-full bg-white animate-pulse"></div>
                </div>
                
                <div className="flex items-center h-full px-6 relative z-10">
                  <div className="w-[60px] h-[60px] rounded-full bg-white/20 flex items-center justify-center mr-4 shadow-inner">
                    <Trophy className="h-8 w-8 text-white" />
                  </div>
                  <div className="flex-1">
                    <p className="text-white font-bold text-xl">Total Pot: $40,000</p>
                    <p className="text-white/90 font-semibold">Top Prize: $1,000</p>
                  </div>
                </div>
              </div>
              
              <div className="p-6">
                <div className="flex items-center justify-between mb-5">
                  <h3 className="text-xl font-bold text-gray-800">PPS Investment League</h3>
                  <Image 
                    src="/PPS-logo.png"
                    alt="PPS Logo"
                    width={40}
                    height={40}
                    className="rounded-lg"
                  />
                </div>

                <div className="space-y-4 mb-6">
                  <div className="flex justify-between items-center">
                    <span className="text-gray-600 flex items-center"><Award className="w-4 h-4 mr-2" /> Your Rank:</span>
                    <span className="font-bold text-gray-800 text-lg">192 <span className="text-sm font-normal text-gray-500">of 8000</span></span>
                  </div>

                  <div className="flex justify-between items-center">
                    <span className="text-gray-600 flex items-center"><TrendingUp className="w-4 h-4 mr-2" /> Return:</span>
                    <span className="font-bold text-green-600 text-lg">+12.4%</span>
                  </div>

                  <div className="flex justify-between items-center">
                    <span className="text-gray-600 flex items-center"><Calendar className="w-4 h-4 mr-2" /> End Date:</span>
                    <span className="font-medium text-gray-800">May 31, 2026</span>
                  </div>
                  
                  <div className="flex justify-between items-center">
                    <span className="text-gray-600 flex items-center">💰 Projected Prize:</span>
                    <span className="font-bold text-green-600 text-lg">$340</span>
                  </div>
                </div>

                <div className="mb-5">
                  <div className="flex justify-between mb-1 text-xs font-medium">
                    <span>Your Position</span>
                    <span className="text-purple-600">65% Complete</span>
                  </div>
                  <div className="h-3 bg-gray-200 rounded-full overflow-hidden">
                    <div className="h-full bg-gradient-to-r from-purple-600 to-blue-500 rounded-full w-[65%] relative">
                      <div className="absolute right-0 top-0 h-full w-3 bg-white/30 animate-pulse"></div>
                    </div>
                  </div>
                </div>

                <button 
                  className="w-full bg-gradient-to-r from-purple-600 to-blue-600 text-white font-bold py-4 rounded-xl hover:opacity-90 transition-all duration-300 shadow-md hover:shadow-lg flex items-center justify-center gap-2"
                  onClick={() => router.push('/leaderboard')}
                >
                  <Trophy className="h-5 w-5" />
                  View Leaderboard
                </button>
              </div>
            </div>
            
            {/* User Testimonial */}
            <div className="mt-6 bg-blue-50 bg-opacity-70 rounded-xl p-5 border border-blue-100">
              <div className="flex items-center gap-3 mb-2">
                <div className="w-10 h-10 rounded-full bg-blue-200 flex items-center justify-center overflow-hidden">
                  <span className="font-bold text-blue-600">JS</span>
                </div>
                <div>
                  <p className="font-semibold text-gray-800">Jessica S.</p>
                  <p className="text-xs text-gray-500">Stanford University</p>
                </div>
              </div>
              <p className="text-gray-600 text-sm italic">
                "I landed a summer internship at JPMorgan after finishing in the top 5% in last year's competition!"
              </p>
            </div>
          </div>

          {/* Right Column - Upcoming Competitions */}
          <div className={`transition-all duration-1000 delay-500 transform ${isLoaded ? 'translate-x-0 opacity-100' : '-translate-x-20 opacity-0'}`}>
            <div className="flex items-center gap-3 mb-5">
              <div className="bg-blue-100 p-2 rounded-lg">
                <Calendar className="h-5 w-5 text-blue-600" />
              </div>
              <h2 className="text-2xl font-bold">Upcoming Competitions</h2>
            </div>

            {/* Scrollable container with improved cards */}
            <div className="space-y-6 max-h-[600px] overflow-y-auto pr-2 custom-scrollbar">
              {/* Competition Card 1 */}
              <div className="bg-white bg-opacity-95 rounded-2xl overflow-hidden shadow-md hover:shadow-xl transition-all duration-300 transform hover:-translate-y-1 border border-blue-50 group">
                <div className="h-[100px] bg-gradient-to-r from-purple-600 to-blue-500 relative overflow-hidden">
                  <div className="absolute inset-0 bg-gradient-to-r from-transparent to-black/10"></div>
                  <div className="flex items-center h-full px-6 relative z-10">
                    <div className="w-12 h-12 rounded-full bg-white/20 flex items-center justify-center mr-3">
                      <Trophy className="h-6 w-6 text-white" />
                    </div>
                    <div>
                      <p className="text-white font-bold">Prize: $1,000</p>
                      <p className="text-white/90 text-sm">Top Prize: $250</p>
                    </div>
                  </div>
                </div>

                <div className="p-5">
                  <h3 className="text-xl font-bold text-gray-800 mb-1 group-hover:text-purple-600 transition-colors">
                    Comp Quarterly Push Competition
                  </h3>
                  <p className="text-sm text-gray-500 mb-4">Comp</p>
                  
                  <div className="space-y-3 mb-4">
                    <div className="flex items-center">
                      <Calendar className="h-4 w-4 text-gray-500 mr-2" />
                      <span className="text-sm text-gray-600">Sep 23, 2025 - Dec 23, 2025</span>
                    </div>
                    
                    <div className="flex items-center">
                      <Users className="h-4 w-4 text-gray-500 mr-2" />
                      <span className="text-sm text-gray-600">2500 participants</span>
                    </div>
                  </div>
                  
                  <p className="text-sm text-gray-600 leading-relaxed mb-5 line-clamp-2">
                    Pursue whichever strategies you think best to earn the best return this quarter.
                  </p>
                  
                  {/* Hot badge */}
                  <div className="absolute top-3 right-3 bg-red-500 text-white text-xs font-bold px-2 py-1 rounded-full flex items-center">
                    <span className="mr-1">HOT</span> 
                    <span className="inline-block w-2 h-2 rounded-full bg-white animate-pulse"></span>
                  </div>
                  
                  <button 
                    onClick={() => router.push('/compete/quarterly-push')}
                    className="bg-gradient-to-r from-purple-600 to-purple-800 text-white font-bold py-3 px-5 rounded-xl inline-flex items-center gap-2 hover:opacity-90 transition-all"
                  >
                    Register Now
                    <ChevronRight className="h-4 w-4 group-hover:translate-x-1 transition-transform" />
                  </button>
                </div>
              </div>

              {/* Repeat similar improved styling for other competition cards */}
              {/* Annual Returns Card */}
              <div className="bg-white bg-opacity-95 rounded-2xl overflow-hidden shadow-md hover:shadow-xl transition-all duration-300 transform hover:-translate-y-1 border border-blue-50 group">
                <div className="h-[100px] bg-gradient-to-r from-blue-600 to-indigo-600 relative overflow-hidden">
                  <div className="absolute inset-0 bg-gradient-to-r from-transparent to-black/10"></div>
                  <div className="flex items-center h-full px-6 relative z-10">
                    <div className="w-12 h-12 rounded-full bg-white/20 flex items-center justify-center mr-3">
                      <Trophy className="h-6 w-6 text-white" />
                    </div>
                    <div>
                      <p className="text-white font-bold">Prize: $10,000</p>
                      <p className="text-white/90 text-sm">Top Prize: $2,000</p>
                    </div>
                  </div>
                </div>

                <div className="p-5">
                  <h3 className="text-xl font-bold text-gray-800 mb-1 group-hover:text-blue-600 transition-colors">
                    Annual Returns Competition
                  </h3>
                  <p className="text-sm text-gray-500 mb-4">Comp</p>
                  
                  <div className="space-y-3 mb-4">
                    <div className="flex items-center">
                      <Calendar className="h-4 w-4 text-gray-500 mr-2" />
                      <span className="text-sm text-gray-600">Sep 12, 2025 - Sep 12, 2026</span>
                    </div>
                    
                    <div className="flex items-center">
                      <Users className="h-4 w-4 text-gray-500 mr-2" />
                      <span className="text-sm text-gray-600">10000 participants</span>
                    </div>
                  </div>
                  
                  <p className="text-sm text-gray-600 leading-relaxed mb-5 line-clamp-2">
                    Pursue whichever strategies you think best to earn the best return this year.
                  </p>
                  
                  {/* Featured badge */}
                  <div className="absolute top-3 right-3 bg-blue-500 text-white text-xs font-bold px-2 py-1 rounded-full flex items-center">
                    FEATURED
                  </div>
                  
                  <button 
                    onClick={() => router.push('/compete/annual-returns')}
                    className="bg-gradient-to-r from-blue-600 to-indigo-600 text-white font-bold py-3 px-5 rounded-xl inline-flex items-center gap-2 hover:opacity-90 transition-all"
                  >
                    Register Now
                    <ChevronRight className="h-4 w-4 group-hover:translate-x-1 transition-transform" />
                  </button>
                </div>
              </div>

              {/* Jane Street Card with special branding */}
              <div className="bg-white bg-opacity-95 rounded-2xl overflow-hidden shadow-md hover:shadow-xl transition-all duration-300 transform hover:-translate-y-1 border border-blue-50 group">
                <div className="h-[100px] bg-gradient-to-r from-emerald-600 to-blue-500 relative overflow-hidden">
                  <div className="absolute inset-0 bg-gradient-to-r from-transparent to-black/10"></div>
                  <div className="flex items-center h-full px-6 relative z-10">
                    <div className="w-12 h-12 rounded-full bg-white/20 flex items-center justify-center mr-3">
                      <Trophy className="h-6 w-6 text-white" />
                    </div>
                    <div>
                      <p className="text-white font-bold">Internship Interview + $2,500</p>
                    </div>
                  </div>
                </div>

                <div className="p-5">
                  <div className="flex items-center justify-between">
                    <h3 className="text-xl font-bold text-gray-800 mb-1 group-hover:text-emerald-600 transition-colors">
                      Options Trading Competition
                    </h3>
                    <span className="text-xs font-bold px-2 py-1 rounded bg-emerald-100 text-emerald-800">SPONSORED</span>
                  </div>
                  <p className="text-sm text-gray-500 mb-4">Jane Street Capital</p>
                  
                  <div className="space-y-3 mb-4">
                    <div className="flex items-center">
                      <Calendar className="h-4 w-4 text-gray-500 mr-2" />
                      <span className="text-sm text-gray-600">Jun 1, 2025 - Jul 1, 2025</span>
                    </div>
                    
                    <div className="flex items-center">
                      <Users className="h-4 w-4 text-gray-500 mr-2" />
                      <span className="text-sm text-gray-600">550 participants</span>
                    </div>
                  </div>
                  
                  <p className="text-sm text-gray-600 leading-relaxed mb-5 line-clamp-2">
                    Use options strategies to maximize returns in this high-stakes competition.
                  </p>
                  
                  <button 
                    onClick={() => router.push('/compete/jane-street-options')}
                    className="bg-gradient-to-r from-emerald-600 to-blue-500 text-white font-bold py-3 px-5 rounded-xl inline-flex items-center gap-2 hover:opacity-90 transition-all"
                  >
                    Register Now
                    <ChevronRight className="h-4 w-4 group-hover:translate-x-1 transition-transform" />
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
        
        {/* Bottom promo section */}
        <div className={`mt-16 text-center transition-all duration-1000 delay-700 transform ${isLoaded ? 'translate-y-0 opacity-100' : 'translate-y-10 opacity-0'}`}>
          <div className="inline-block animate-bounce mb-4">
            <Star className="h-8 w-8 text-yellow-400 drop-shadow-md" />
          </div>
          <h2 className="text-3xl font-bold mb-3">Want more competitions?</h2>
          <p className="text-lg text-gray-600 mb-6">Complete learning modules to unlock premium competitions with exclusive prizes</p>
          
          <button 
            onClick={() => router.push('/education')}
            className="bg-gradient-to-r from-yellow-400 to-orange-500 text-white font-bold py-4 px-8 rounded-xl inline-flex items-center gap-2 hover:opacity-90 transition-all shadow-lg hover:shadow-xl"
          >
            Go to Learning Center
            <ChevronRight className="h-5 w-5" />
          </button>
          
          {/* Coming soon tag */}
          <div className="mt-8 inline-flex items-center gap-2 bg-purple-100 px-4 py-2 rounded-full">
            <span className="inline-block w-2 h-2 bg-purple-600 rounded-full animate-pulse"></span>
            <span className="text-sm font-medium text-purple-800">New Goldman Sachs competition coming soon!</span>
          </div>
        </div>
      </div>
    </div>
  );
} 