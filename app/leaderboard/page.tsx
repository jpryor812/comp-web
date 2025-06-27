'use client';

import { useRouter } from 'next/navigation';
import Image from 'next/image';
import { ArrowLeft, Trophy, Star, TrendingUp, Award, Zap, Crown, Medal, Target, Users } from 'lucide-react';
import { useState, useEffect } from 'react';

export default function LeaderboardPage() {
  const router = useRouter();
  
  // For animation effects
  const [isLoaded, setIsLoaded] = useState(false);
  useEffect(() => {
    setIsLoaded(true);
  }, []);

  // Mock leaderboard data
  const leaderboardData = [
    { rank: 1, name: "Sarah Chen", avatar: "SC", return: "+38.7%", earnings: "$1,000", isCurrentUser: false, school: "Stanford University" },
    { rank: 2, name: "Michael Rodriguez", avatar: "MR", return: "+34.3%", earnings: "$900", isCurrentUser: false, school: "MIT" },
    { rank: 3, name: "Emily Watson", avatar: "EW", return: "+31.9%", earnings: "$800", isCurrentUser: false, school: "Harvard" },
    { rank: 4, name: "David Kim", avatar: "DK", return: "+29.4%", earnings: "$700", isCurrentUser: false, school: "UC Berkeley" },
    { rank: 5, name: "Jessica Taylor", avatar: "JT", return: "+28.1%", earnings: "$650", isCurrentUser: false, school: "Wharton" },
    // Current user somewhere in middle
    { rank: 192, name: "Alex Zhang", avatar: "AZ", return: "+12.4%", earnings: "$200", isCurrentUser: true, school: "PPS High School" },
    // More entries
    { rank: 193, name: "Ryan Park", avatar: "RP", return: "+12.2%", earnings: "200", isCurrentUser: false, school: "PPS High School" },
    { rank: 194, name: "Lisa Anderson", avatar: "LA", return: "+12.0%", earnings: "$200", isCurrentUser: false, school: "PPS High School" },
    { rank: 195, name: "James Wilson", avatar: "JW", return: "+11.8%", earnings: "$200", isCurrentUser: false, school: "PPS High School" },
  ];

  const currentUserRank = 192;
  const projectedEarnings = "$400";
  const projectedBadges = ["🥉 Top 5%", "🏆 High Performer", "📈 Growth Star"];

  const getRankIcon = (rank: number) => {
    if (rank === 1) return <Crown className="h-6 w-6 text-yellow-500" />;
    if (rank === 2) return <Medal className="h-6 w-6 text-gray-400" />;
    if (rank === 3) return <Medal className="h-6 w-6 text-amber-600" />;
    return <span className="text-base font-semibold text-gray-500">#{rank}</span>;
  };

  const getRankBadge = (rank: number) => {
    if (rank === 1) return { text: "🥇 1st Place", color: "from-yellow-400 to-yellow-600", bg: "bg-yellow-100" };
    if (rank === 2) return { text: "🥈 2nd Place", color: "from-gray-400 to-gray-600", bg: "bg-gray-100" };
    if (rank === 3) return { text: "🥉 3rd Place", color: "from-amber-500 to-amber-700", bg: "bg-amber-100" };
    if (rank <= 10) return { text: "🏆 Top 10", color: "from-purple-500 to-purple-700", bg: "bg-purple-100" };
    if (rank <= 50) return { text: "⭐ Top 50", color: "from-blue-500 to-blue-700", bg: "bg-blue-100" };
    if (rank <= 100) return { text: "🎯 Top 100", color: "from-green-500 to-green-700", bg: "bg-green-100" };
    return { text: "📊 Competitor", color: "from-gray-500 to-gray-700", bg: "bg-gray-100" };
  };

  return (
    <div className="min-h-screen">
      {/* Hero Section with Animation */}
      <div className={`relative overflow-hidden py-8 transition-all duration-1000 transform ${isLoaded ? 'translate-y-0 opacity-100' : 'translate-y-10 opacity-0'}`}>
        <div className="max-w-6xl mx-auto px-4">
          {/* Header */}
          <div className="flex items-center mb-6">s
            <button 
              className="p-2 rounded-full bg-white/80 backdrop-blur-sm shadow-md hover:shadow-lg transition-all duration-300 mr-4"
              onClick={() => router.back()}
            >
              <ArrowLeft className="h-5 w-5 text-gray-800" />
            </button>
            
            <div className="flex-1">
              <h1 className="text-3xl md:text-4xl font-bold mb-2 bg-clip-text text-transparent bg-gradient-to-r from-purple-600 via-blue-500 to-purple-600">
                PPS Investment League
              </h1>
              <p className="text-lg text-gray-600">Leaderboard</p>
            </div>
            
            <div className="relative">
              <Image 
                src="/PPS-logo.png"
                alt="PPS Logo"
                width={48}
                height={48}
                className="rounded-xl shadow-lg"
              />
              {/* Animated sparkle effect */}
              <div className="absolute -top-1 -right-1 w-3 h-3 bg-yellow-400 rounded-full animate-ping"></div>
            </div>
          </div>

          {/* Stats Bar */}
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-8">
            <div className="bg-white/80 backdrop-blur-sm rounded-2xl p-6 shadow-lg border border-white/20">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-2xl font-bold text-purple-600">$20,000</p>
                  <p className="text-sm text-gray-600">Total Prize Pool</p>
                </div>
                <div className="bg-purple-100 p-3 rounded-xl">
                  <Trophy className="h-6 w-6 text-purple-600" />
                </div>
              </div>
            </div>

            <div className="bg-white/80 backdrop-blur-sm rounded-2xl p-6 shadow-lg border border-white/20">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-2xl font-bold text-blue-600">2,000+</p>
                  <p className="text-sm text-gray-600">Active Competitors</p>
                </div>
                <div className="bg-blue-100 p-3 rounded-xl">
                  <Users className="h-6 w-6 text-blue-600" />
                </div>
              </div>
            </div>

            <div className="bg-white/80 backdrop-blur-sm rounded-2xl p-6 shadow-lg border border-white/20">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-2xl font-bold text-emerald-600">#{currentUserRank}</p>
                  <p className="text-sm text-gray-600">Your Rank</p>
                </div>
                <div className="bg-emerald-100 p-3 rounded-xl">
                  <Target className="h-6 w-6 text-emerald-600" />
                </div>
              </div>
            </div>

            <div className="bg-white/80 backdrop-blur-sm rounded-2xl p-6 shadow-lg border border-white/20">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-2xl font-bold text-green-600">{projectedEarnings}</p>
                  <p className="text-sm text-gray-600">Projected Earnings</p>
                </div>
                <div className="bg-green-100 p-3 rounded-xl">
                  <TrendingUp className="h-6 w-6 text-green-600" />
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Content */}
      <div className="max-w-6xl mx-auto px-4 pb-20">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Left Column - Rules & Your Position */}
          <div className={`lg:col-span-1 transition-all duration-1000 delay-300 transform ${isLoaded ? 'translate-x-0 opacity-100' : 'translate-x-20 opacity-0'}`}>
            {/* Rules Section */}
            <div className="bg-white/90 backdrop-blur-sm rounded-2xl p-6 shadow-lg border border-white/20 mb-6">
              <div className="flex items-center gap-3 mb-4">
                <div className="bg-purple-100 p-2 rounded-lg">
                  <Award className="h-5 w-5 text-purple-600" />
                </div>
                <h2 className="text-xl font-bold text-gray-800">Competition Rules</h2>
              </div>
              
              <div className="space-y-3">
                <div className="flex items-start">
                  <div className="w-2 h-2 bg-purple-600 rounded-full mt-2 mr-3 flex-shrink-0"></div>
                  <p className="text-sm text-gray-600 leading-relaxed">
                    Must be enrolled in a middle school or high school within the Pittsburgh Public Schools school district.
                  </p>
                </div>
                
                <div className="flex items-start">
                  <div className="w-2 h-2 bg-purple-600 rounded-full mt-2 mr-3 flex-shrink-0"></div>
                  <p className="text-sm text-gray-600 leading-relaxed">
                    The goal is to earn the highest investment return with $100,000 in simulated cash. This is a traditional stock buying and selling competition. No options or margins.
                  </p>
                </div>
              </div>
            </div>

            {/* Your Projected Rewards */}
            <div className="bg-gradient-to-br from-purple-600 to-blue-600 rounded-2xl p-6 shadow-lg text-white relative overflow-hidden">
              {/* Animated background elements */}
              <div className="absolute top-0 left-0 w-full h-full opacity-10">
                <div className="absolute top-1/4 left-1/3 w-4 h-4 rounded-full bg-white animate-pulse"></div>
                <div className="absolute top-1/3 left-1/2 w-2 h-2 rounded-full bg-white animate-ping"></div>
                <div className="absolute top-1/2 left-1/4 w-6 h-6 rounded-full bg-white animate-pulse"></div>
              </div>
              
              <div className="relative z-10">
                <div className="flex items-center gap-3 mb-4">
                  <div className="bg-white/20 p-2 rounded-lg">
                    <Star className="h-5 w-5 text-white" />
                  </div>
                  <h2 className="text-xl font-bold">Your Projected Rewards</h2>
                </div>
                
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <span className="text-lg">💰 Expected Winnings</span>
                    <span className="text-3xl font-bold">{projectedEarnings}</span>
                  </div>
                  
                  <div>
                    <p className="text-sm mb-3">Expected Badges</p>
                    <div className="flex flex-wrap gap-2">
                      {projectedBadges.map((badge, index) => (
                        <div 
                          key={index}
                          className="bg-white/20 backdrop-blur-sm px-3 py-1 rounded-full text-sm font-medium"
                        >
                          {badge}
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Right Column - Leaderboard */}
          <div className={`lg:col-span-2 transition-all duration-1000 delay-500 transform ${isLoaded ? 'translate-x-0 opacity-100' : '-translate-x-20 opacity-0'}`}>
            <div className="bg-white/90 backdrop-blur-sm rounded-2xl shadow-lg border border-white/20 overflow-hidden">
              {/* Leaderboard Header */}
              <div className="bg-gradient-to-r from-purple-600 to-blue-600 p-6 text-white">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className="bg-white/20 p-2 rounded-lg">
                      <Trophy className="h-5 w-5 text-white" />
                    </div>
                    <h2 className="text-2xl font-bold">Leaderboard</h2>
                  </div>
                  <div className="text-right">
                    <p className="text-sm opacity-90">Total Pot</p>
                    <p className="text-xl font-bold">$20,000</p>
                  </div>
                </div>
              </div>

              {/* Leaderboard List */}
              <div className="p-6">
                {leaderboardData.map((user, index) => {
                  const badge = getRankBadge(user.rank);
                  return (
                    <div 
                      key={user.rank}
                      className={`group relative mb-4 last:mb-0 transition-all duration-300 transform hover:-translate-y-1 ${
                        user.isCurrentUser ? 'bg-gradient-to-r from-purple-50 to-blue-50 rounded-xl p-4 border-2 border-purple-200' : 'bg-white rounded-xl p-4 shadow-sm hover:shadow-md border border-gray-100'
                      }`}
                    >
                      {/* Rank Badge */}
                      <div className="absolute -top-1 right-3">
                        <div className={`px-2 py-1 rounded-full text-xs font-bold bg-gradient-to-r ${badge.color} text-white`}>
                          {badge.text}
                        </div>
                      </div>

                      <div className="flex items-center">
                        {/* Rank Icon */}
                        <div className="w-12 text-center mr-4">
                          {getRankIcon(user.rank)}
                        </div>

                        {/* Avatar */}
                        <div className={`w-12 h-12 rounded-full flex items-center justify-center mr-4 shadow-lg ${
                          user.isCurrentUser 
                            ? 'bg-gradient-to-r from-purple-600 to-blue-600' 
                            : 'bg-gradient-to-r from-gray-500 to-gray-600'
                        }`}>
                          <span className="text-sm font-bold text-white">{user.avatar}</span>
                        </div>

                        {/* User Info */}
                        <div className="flex-1">
                          <div className="flex items-center gap-2 mb-1">
                            <span className={`text-lg font-bold ${
                              user.isCurrentUser ? 'text-purple-600' : 'text-gray-800'
                            }`}>
                              {user.name}
                              {user.isCurrentUser && <span className="ml-2 text-purple-600">(You)</span>}
                            </span>
                            {user.rank <= 3 && (
                              <div className="animate-bounce">
                                <Zap className="h-4 w-4 text-yellow-500" />
                              </div>
                            )}
                          </div>
                          <p className="text-sm text-gray-500">{user.school}</p>
                        </div>

                        {/* Performance */}
                        <div className="text-right">
                          <p className={`text-xl font-bold ${
                            user.isCurrentUser ? 'text-purple-600' : 'text-green-600'
                          }`}>
                            {user.return}
                          </p>
                          <p className={`text-sm font-medium ${
                            user.isCurrentUser ? 'text-purple-600' : 'text-gray-600'
                          }`}>
                            {user.earnings}
                          </p>
                        </div>
                      </div>

                      {/* Progress bar for current user */}
                      {user.isCurrentUser && (
                        <div className="mt-4">
                          <div className="flex justify-between mb-1 text-xs font-medium">
                            <span>Your Position</span>
                            <span className="text-purple-600">65% Complete</span>
                          </div>
                          <div className="h-2 bg-gray-200 rounded-full overflow-hidden">
                            <div className="h-full bg-gradient-to-r from-purple-600 to-blue-500 rounded-full w-[65%] relative">
                              <div className="absolute right-0 top-0 h-full w-2 bg-white/30 animate-pulse"></div>
                            </div>
                          </div>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Bottom CTA */}
            <div className="mt-8 text-center">
              <div className="inline-block animate-bounce mb-4">
                <Star className="h-8 w-8 text-yellow-400 drop-shadow-md" />
              </div>
              <h3 className="text-2xl font-bold mb-3 text-gray-800">Want to climb the ranks?</h3>
              <p className="text-lg text-gray-600 mb-6">Complete learning modules to improve your investment skills</p>
              
              <button 
                onClick={() => router.push('/education')}
                className="bg-gradient-to-r from-yellow-400 to-orange-500 text-white font-bold py-4 px-8 rounded-xl inline-flex items-center gap-2 hover:opacity-90 transition-all shadow-lg hover:shadow-xl"
              >
                Go to Learning Center
                <TrendingUp className="h-5 w-5" />
              </button>
            </div>

            {/* Other Active Competitions */}
            <div className="mt-8 bg-white/90 backdrop-blur-sm rounded-2xl p-6 shadow-lg border border-white/20">
              <div className="flex items-center gap-3 mb-4">
                <div className="bg-purple-100 p-2 rounded-lg">
                  <Trophy className="h-5 w-5 text-purple-600" />
                </div>
                <h3 className="text-xl font-bold text-gray-800">Other Active Competitions</h3>
              </div>
              
              <div className="bg-gradient-to-r from-purple-50 to-blue-50 rounded-xl p-4 border border-purple-100">
                <div className="flex items-center justify-between">
                  <div>
                    <h4 className="font-bold text-gray-800">Comp Quarterly Push Competition</h4>
                    <p className="text-sm text-gray-600">Sep 23 - Dec 23, 2025 • $1,000 Prize Pool</p>
                    <p className="text-sm text-gray-600">Your Rank: #45 of 2,500</p>
                  </div>
                  <button 
                    onClick={() => router.push('/leaderboard/quarterly-push')}
                    className="bg-gradient-to-r from-purple-600 to-blue-600 text-white font-bold py-2 px-4 rounded-lg hover:opacity-90 transition-all"
                  >
                    View Leaderboard
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
} 