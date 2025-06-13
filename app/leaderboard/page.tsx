'use client';

import { useRouter } from 'next/navigation';
import Image from 'next/image';
import { ArrowLeft } from 'lucide-react';

export default function LeaderboardPage() {
  const router = useRouter();

  // Mock leaderboard data
  const leaderboardData = [
    { rank: 1, name: "Sarah Chen", avatar: "SC", return: "+38.7%", earnings: "$1,000", isCurrentUser: false },
    { rank: 2, name: "Michael Rodriguez", avatar: "MR", return: "+34.3%", earnings: "$900", isCurrentUser: false },
    { rank: 3, name: "Emily Watson", avatar: "EW", return: "+31.9%", earnings: "$800", isCurrentUser: false },
    { rank: 4, name: "David Kim", avatar: "DK", return: "+29.4%", earnings: "$700", isCurrentUser: false },
    { rank: 5, name: "Jessica Taylor", avatar: "JT", return: "+28.1%", earnings: "$650", isCurrentUser: false },
    // Current user somewhere in middle
    { rank: 192, name: "Alex Zhang", avatar: "AZ", return: "+12.4%", earnings: "$400", isCurrentUser: true },
    // More entries
    { rank: 193, name: "Ryan Park", avatar: "RP", return: "+12.2%", earnings: "$390", isCurrentUser: false },
    { rank: 194, name: "Lisa Anderson", avatar: "LA", return: "+12.0%", earnings: "$380", isCurrentUser: false },
    { rank: 195, name: "James Wilson", avatar: "JW", return: "+11.8%", earnings: "$370", isCurrentUser: false },
  ];

  const currentUserRank = 192;
  const projectedEarnings = "$400";
  const projectedBadges = ["🥉 Top 5%", "🏆 High Performer", "📈 Growth Star"];

  const getRankIcon = (rank: number) => {
    if (rank === 1) return <span className="text-2xl font-bold text-yellow-500">🥇</span>;
    if (rank === 2) return <span className="text-2xl font-bold text-gray-400">🥈</span>;
    if (rank === 3) return <span className="text-2xl font-bold text-amber-600">🥉</span>;
    return <span className="text-base font-semibold text-gray-500">#{rank}</span>;
  };

  return (
    <div className="min-h-screen bg-white">
      {/* Header */}
      <div className="flex items-center px-5 py-4 border-b border-gray-200">
        <button 
          className="p-1"
          onClick={() => router.back()}
        >
          <ArrowLeft className="h-6 w-6 text-gray-800" />
        </button>
        
        <div className="ml-3 flex-1">
          <h1 className="text-xl font-bold text-gray-800">PPS Investment League</h1>
          <p className="text-sm text-gray-500">Leaderboard</p>
        </div>
        
        <div className="ml-3">
          <Image 
            src="/images/PPS-logo.png"
            alt="PPS Logo"
            width={32}
            height={32}
            className="object-contain"
          />
        </div>
      </div>

      <div className="px-5 py-4">
        {/* Rules Section */}
        <div className="mb-5">
          <h2 className="text-xl font-bold text-gray-800 mb-4">Competition Rules</h2>
          <div className="bg-white rounded-xl p-4 shadow-sm">
            <div className="flex items-start mb-3">
              <span className="text-lg font-bold text-purple-600 mr-2">•</span>
              <p className="text-sm text-gray-600 leading-relaxed">
                Must be enrolled in a middle school or high school within the Pittsburgh Public Schools school district.
              </p>
            </div>
            
            <div className="flex items-start">
              <span className="text-lg font-bold text-purple-600 mr-2">•</span>
              <p className="text-sm text-gray-600 leading-relaxed">
                The goal is to earn the highest investment return with $100,000 in simulated cash. This is a traditional stock buying and selling competition. No options or margins.
              </p>
            </div>
          </div>
        </div>

        {/* Projected Rewards Section */}
        <div className="mb-5">
          <h2 className="text-xl font-bold text-gray-800 mb-4">Your Projected Rewards</h2>
          <div className="flex justify-around bg-white rounded-xl p-4 shadow-sm">
            <div className="flex items-center">
              <span className="text-2xl mr-2">💰</span>
              <div>
                <p className="text-2xl font-bold text-emerald-600">{projectedEarnings}</p>
                <p className="text-xs text-gray-500 text-center">Expected Winnings</p>
              </div>
            </div>
            
            <div>
              <p className="text-xs text-gray-500 text-center mb-2">Expected Badges</p>
              <div className="flex space-x-2">
                {projectedBadges.map((badge, index) => (
                  <div 
                    key={index}
                    className="w-8 h-8 rounded-full border border-gray-200 flex items-center justify-center"
                  >
                    <span className="text-xs font-medium text-gray-800">
                      {badge.split(' ')[0]}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Current Position Header */}
        <div className="flex justify-between items-center mb-6">
          <h2 className="text-lg font-bold text-gray-800">Your Current Position</h2>
          <div className="bg-purple-600 rounded-2xl px-3 py-1.5">
            <span className="text-sm font-semibold text-white">
              #{currentUserRank} of 8,000
            </span>
          </div>
        </div>

        {/* Leaderboard */}
        <div className="mb-8">
          <div className="flex justify-between items-center mb-5">
            <h2 className="text-xl font-bold text-gray-800">Leaderboard</h2>
            <div className="flex items-center">
              <span className="text-sm text-gray-500 mr-2">Total Pot</span>
              <span className="text-sm font-bold text-emerald-600">$40,000</span>
            </div>
          </div>
          
          {/* Full Leaderboard List */}
          <div className="bg-white rounded-2xl p-4 shadow-sm">
            {leaderboardData.map((user) => (
              <div 
                key={user.rank}
                className={`flex justify-between items-center py-3 border-b border-gray-100 last:border-0 ${
                  user.isCurrentUser ? 'bg-purple-50 rounded-lg px-3 -mx-3' : ''
                }`}
              >
                <div className="flex items-center flex-1">
                  <div className="w-10 text-center">
                    {getRankIcon(user.rank)}
                  </div>
                  <div className={`w-9 h-9 rounded-full flex items-center justify-center mr-3 ${
                    user.isCurrentUser ? 'bg-purple-600' : 'bg-gray-500'
                  }`}>
                    <span className="text-sm font-bold text-white">{user.avatar}</span>
                  </div>
                  <span className={`text-base font-medium ${
                    user.isCurrentUser ? 'text-purple-600 font-bold' : 'text-gray-800'
                  }`}>
                    {user.name}
                    {user.isCurrentUser && <span className="text-purple-600 font-bold"> (You)</span>}
                  </span>
                </div>
                
                <div className="text-right">
                  <p className={`text-base font-bold ${
                    user.isCurrentUser ? 'text-purple-600' : 'text-emerald-600'
                  }`}>
                    {user.return}
                  </p>
                  <p className={`text-sm ${
                    user.isCurrentUser ? 'text-purple-600 font-bold' : 'text-gray-500'
                  }`}>
                    {user.earnings}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Bottom padding */}
        <div className="h-24" />
      </div>
    </div>
  );
} 