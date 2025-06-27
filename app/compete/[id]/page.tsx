'use client';

import { useParams } from 'next/navigation';
import { motion } from 'framer-motion';
import { Trophy, DollarSign, Award, Users, Calendar, Target, TrendingUp, Zap, Star, Crown, Medal, Gift } from 'lucide-react';
import { useState } from 'react';
import { useRouter } from 'next/navigation';

export default function CompetitionRegistrationPage() {
  const params = useParams();
  const competitionId = params.id;
  const [isRegistered, setIsRegistered] = useState(false);
  const router = useRouter();

  // Mock competition data based on ID
  const getCompetitionData = (id: string) => {
    const competitions = {
      'quarterly-push': {
        id: id,
        name: "Comp Quarterly Push Competition",
        company: "Comp",
        startDate: "Sep 23, 2025",
        endDate: "Dec 23, 2025",
        participants: 2500,
        totalPrize: 5000,
        topPrize: 400,
        description: "Pursue whichever strategies you think best to earn the best return this quarter.",
        requirements: [
          "Make at least one trade",
          "Must be 18+ years old",
          "No options or margin trading"
        ],
        status: "active"
      },
      'annual-returns': {
        id: id,
        name: "Annual Returns Competition",
        company: "Comp",
        startDate: "Sep 12, 2025",
        endDate: "Sep 12, 2026",
        participants: 10000,
        totalPrize: 10000,
        topPrize: 2000,
        description: "Pursue whichever strategies you think best to earn the best return this year.",
        requirements: [
          "Make at least one trade",
          "Must be 18+ years old",
          "No options or margin trading"
        ],
        status: "upcoming"
      },
      'jane-street-options': {
        id: id,
        name: "Options Trading Competition",
        company: "Jane Street Capital",
        startDate: "Jun 1, 2025",
        endDate: "Jul 1, 2025",
        participants: 550,
        totalPrize: 2500,
        topPrize: 2500,
        description: "Use options strategies to maximize returns in this high-stakes competition.",
        requirements: [
          "Must be 18+ years old",
          "Options trading experience required",
          "Interview opportunity for top performers"
        ],
        status: "upcoming"
      }
    };
    
    return competitions[id as keyof typeof competitions] || competitions['quarterly-push'];
  };

  const competitionData = getCompetitionData(competitionId as string);

  const handleRegister = () => {
    setIsRegistered(true);
    // Add registration logic here
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-50 via-blue-50 to-pink-50">
      {/* Header */}
      <motion.div
        initial={{ y: -20, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        className="bg-white shadow-sm border-b border-gray-100"
      >
        <div className="max-w-7xl mx-auto px-6 py-4">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-2xl font-bold text-gray-900">🚀 {competitionData.name}</h1>
              <p className="text-gray-600">Get ready to dominate the leaderboard!</p>
            </div>
            <div className="flex items-center space-x-2">
              {competitionData.status === 'active' ? (
                <div className="bg-red-100 px-3 py-1 rounded-full">
                  <span className="text-red-700 font-semibold text-sm">🔥 Live</span>
                </div>
              ) : (
                <div className="bg-blue-100 px-3 py-1 rounded-full">
                  <span className="text-blue-700 font-semibold text-sm">📅 Upcoming</span>
                </div>
              )}
            </div>
          </div>
        </div>
      </motion.div>

      {/* Main Content */}
      <div className="max-w-7xl mx-auto px-6 py-8">
        {/* Competition Requirements */}
        <motion.div
          initial={{ y: 20, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ delay: 0.1 }}
          className="bg-white rounded-2xl p-6 mb-8 shadow-lg border border-gray-100"
        >
          <div className="flex items-center mb-4">
            <Target className="h-6 w-6 text-purple-600 mr-3" />
            <h2 className="text-xl font-bold text-gray-900">Competition Requirements</h2>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {competitionData.requirements.map((requirement, index) => (
              <motion.div
                key={index}
                initial={{ x: -20, opacity: 0 }}
                animate={{ x: 0, opacity: 1 }}
                transition={{ delay: 0.2 + index * 0.1 }}
                className="flex items-center space-x-3"
              >
                <div className="w-2 h-2 bg-green-500 rounded-full"></div>
                <span className="text-gray-700">{requirement}</span>
              </motion.div>
            ))}
          </div>
        </motion.div>

        {/* Two Column Layout */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Left Column - Winnings & Badges */}
          <motion.div
            initial={{ x: -50, opacity: 0 }}
            animate={{ x: 0, opacity: 1 }}
            transition={{ delay: 0.3 }}
            className="space-y-6"
          >
            {/* Prize Pool */}
            <div className="bg-gradient-to-br from-emerald-500 to-emerald-700 rounded-2xl p-6 text-white shadow-lg">
              <div className="flex items-center mb-4">
                <DollarSign className="h-8 w-8 mr-3" />
                <h3 className="text-2xl font-bold">💰 Prize Pool</h3>
              </div>
              <div className="space-y-3">
                <div className="flex justify-between items-center">
                  <span className="text-lg font-semibold">🥇 1st Place</span>
                  <span className="text-2xl font-bold">${competitionData.topPrize}</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-lg font-semibold">🥈 2nd Place</span>
                  <span className="text-xl font-bold">$150</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-lg font-semibold">🥉 3rd Place</span>
                  <span className="text-xl font-bold">$100</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-lg font-semibold">🏆 Top 10</span>
                  <span className="text-lg font-bold">$50 each</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-lg font-semibold">🏆 Top 100</span>
                  <span className="text-lg font-bold">$25 each</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-lg font-semibold">🏆 Top 1000</span>
                  <span className="text-lg font-bold">$10 each</span>
                </div>
              </div>
            </div>

            {/* Badges */}
            <div className="bg-white rounded-2xl p-6 shadow-lg border border-gray-100">
              <div className="flex items-center mb-4">
                <Award className="h-6 w-6 text-purple-600 mr-3" />
                <h3 className="text-xl font-bold text-gray-900">🏆 Earn Badges</h3>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="text-center p-4 bg-gradient-to-br from-yellow-100 to-orange-100 rounded-xl">
                  <Crown className="h-8 w-8 text-yellow-600 mx-auto mb-2" />
                  <p className="font-semibold text-sm">Top Performer</p>
                  <p className="text-xs text-gray-600">Top 1%</p>
                </div>
                <div className="text-center p-4 bg-gradient-to-br from-blue-100 to-purple-100 rounded-xl">
                  <TrendingUp className="h-8 w-8 text-blue-600 mx-auto mb-2" />
                  <p className="font-semibold text-sm">Consistent</p>
                  <p className="text-xs text-gray-600">3+ months</p>
                </div>
                <div className="text-center p-4 bg-gradient-to-br from-green-100 to-emerald-100 rounded-xl">
                  <Zap className="h-8 w-8 text-green-600 mx-auto mb-2" />
                  <p className="font-semibold text-sm">Risk Master</p>
                  <p className="text-xs text-gray-600">Low volatility</p>
                </div>
                <div className="text-center p-4 bg-gradient-to-br from-pink-100 to-red-100 rounded-xl">
                  <Star className="h-8 w-8 text-pink-600 mx-auto mb-2" />
                  <p className="font-semibold text-sm">Innovator</p>
                  <p className="text-xs text-gray-600">Unique strategy</p>
                </div>
              </div>
            </div>

            {/* Jobs Looking for Competition Performance */}
            <div className="bg-white rounded-2xl p-6 shadow-lg border border-gray-100">
              <div className="flex items-center mb-4">
                <Users className="h-6 w-6 text-blue-600 mr-3" />
                <h3 className="text-xl font-bold text-gray-900">💼 Jobs Want You</h3>
              </div>
              <div className="space-y-3">
                <div className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                  <div>
                    <p className="font-semibold text-sm">Goldman Sachs</p>
                    <p className="text-xs text-gray-600">Investment Analyst</p>
                  </div>
                  <div className="flex flex-col items-end gap-2">
                    <div className="flex items-center gap-1">
                      <Medal className="h-5 w-5 text-yellow-500" />
                      <p className="text-xs text-gray-600">Top 10% requirement</p>
                    </div>
                    <button className="text-xs text-blue-600 hover:text-blue-700">View Job</button>
                  </div>
                </div>
                <div className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                  <div>
                    <p className="font-semibold text-sm">BlackRock</p>
                    <p className="text-xs text-gray-600">Portfolio Manager</p>
                  </div>
                  <div className="flex flex-col items-end gap-2">
                    <div className="flex items-center gap-1">
                      <Medal className="h-5 w-5 text-yellow-500" />
                      <p className="text-xs text-gray-600">Top 25% requirement</p>
                    </div>
                    <button className="text-xs text-blue-600 hover:text-blue-700">View Job</button>
                  </div>
                </div>               </div>
                <div className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                  <div>
                    <p className="font-semibold text-sm">Jane Street</p>
                    <p className="text-xs text-gray-600">Quantitative Trader</p>
                  </div>
                  <div className="flex flex-col items-end gap-2">
                    <div className="flex items-center gap-1">
                      <Medal className="h-5 w-5 text-yellow-500" />
                      <p className="text-xs text-gray-600">Top 25% requirement</p>
                    </div>
                    <button className="text-xs text-blue-600 hover:text-blue-700">View Job</button>
                  </div>
              </div>
            </div>
          </motion.div>

          {/* Right Column - Competition Explanation & Preview */}
          <motion.div
            initial={{ x: 50, opacity: 0 }}
            animate={{ x: 0, opacity: 1 }}
            transition={{ delay: 0.4 }}
            className="space-y-6"
          >
            {/* How It Works */}
            <div className="bg-white rounded-2xl p-6 shadow-lg border border-gray-100">
              <div className="flex items-center mb-4">
                <Zap className="h-6 w-6 text-purple-600 mr-3" />
                <h3 className="text-xl font-bold text-gray-900">⚡ How It Works</h3>
              </div>
              <div className="space-y-4">
                <div className="flex items-start space-x-3">
                  <div className="w-8 h-8 bg-purple-100 rounded-full flex items-center justify-center flex-shrink-0 mt-1">
                    <span className="text-purple-600 font-bold text-sm">1</span>
                  </div>
                  <div>
                    <p className="font-semibold text-gray-900">Get $100,000 in Simulated Cash</p>
                    <p className="text-sm text-gray-600">Start with virtual money to practice real trading strategies</p>
                  </div>
                </div>
                <div className="flex items-start space-x-3">
                  <div className="w-8 h-8 bg-blue-100 rounded-full flex items-center justify-center flex-shrink-0 mt-1">
                    <span className="text-blue-600 font-bold text-sm">2</span>
                  </div>
                  <div>
                    <p className="font-semibold text-gray-900">Invest in 5,000+ Companies</p>
                    <p className="text-sm text-gray-600">Choose from a massive selection of stocks and ETFs</p>
                  </div>
                </div>
                <div className="flex items-start space-x-3">
                  <div className="w-8 h-8 bg-green-100 rounded-full flex items-center justify-center flex-shrink-0 mt-1">
                    <span className="text-green-600 font-bold text-sm">3</span>
                  </div>
                  <div>
                    <p className="font-semibold text-gray-900">Write Investment Theses</p>
                    <p className="text-sm text-gray-600">Show your research and reasoning to impress recruiters and learn from your good choices and bad.</p>
                  </div>
                </div>
                <div className="flex items-start space-x-3">
                  <div className="w-8 h-8 bg-yellow-100 rounded-full flex items-center justify-center flex-shrink-0 mt-1">
                    <span className="text-yellow-600 font-bold text-sm">4</span>
                  </div>
                  <div>
                    <p className="font-semibold text-gray-900">Climb the Leaderboard</p>
                    <p className="text-sm text-gray-600">Compete with thousands to generate the highest investment returns to earn badges, credibility in job applications, and real cash!</p>
                  </div>
                </div>
              </div>
            </div>

            {/* Register Button */}
            <motion.div
              initial={{ y: 20, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              transition={{ delay: 0.6 }}
              className="bg-gradient-to-r from-purple-600 to-blue-600 rounded-2xl p-6 text-white shadow-lg"
            >
              <div className="text-center">
                <Gift className="h-12 w-12 mx-auto mb-4" />
                <h3 className="text-2xl font-bold mb-2">
                  {competitionData.status === 'active' ? 'Ready to Compete? 🚀' : 'Ready to Register? 🚀'}
                </h3>
                <p className="text-purple-100 mb-6">
                  {competitionData.status === 'active' 
                    ? `Join ${competitionData.participants.toLocaleString()}+ active competitors and climb the leaderboard!`
                    : `Join ${competitionData.participants.toLocaleString()}+ competitors and start your journey to the top!`
                  }
                </p>
                
                {competitionData.status === 'active' ? (
                  <div className="space-y-3">
                    <button
                      onClick={() => router.push(`/leaderboard/${competitionData.id}`)}
                      className="w-full py-4 px-6 rounded-xl font-bold text-lg transition-all transform hover:scale-105 bg-white text-purple-600 hover:bg-purple-50"
                    >
                      🏆 View Leaderboard
                    </button>
                    <button
                      onClick={handleRegister}
                      disabled={isRegistered}
                      className={`w-full py-3 px-6 rounded-xl font-bold text-lg transition-all transform hover:scale-105 ${
                        isRegistered 
                          ? 'bg-green-500 cursor-not-allowed' 
                          : 'bg-white/20 text-white hover:bg-white/30'
                      }`}
                    >
                      {isRegistered ? '✅ Already Registered!' : '📝 Register Now - It\'s Free!'}
                    </button>
                  </div>
                ) : (
                  <button
                    onClick={handleRegister}
                    disabled={isRegistered}
                    className={`w-full py-4 px-6 rounded-xl font-bold text-lg transition-all transform hover:scale-105 ${
                      isRegistered 
                        ? 'bg-green-500 cursor-not-allowed' 
                        : 'bg-white text-purple-600 hover:bg-purple-50'
                    }`}
                  >
                    {isRegistered ? '✅ Registered!' : '🎯 Register Now - It\'s Free!'}
                  </button>
                )}
                
                {isRegistered && (
                  <p className="text-sm text-purple-100 mt-3">
                    Check your email for confirmation and next steps!
                  </p>
                )}
              </div>
            </motion.div>
            <div className="bg-white rounded-2xl p-6 shadow-lg border border-gray-100">
              <div className="flex items-center mb-4">
                <Users className="h-6 w-6 text-blue-600 mr-3" />
                <h3 className="text-xl font-bold text-gray-900">💼 Internships Want You</h3>
              </div>
              <div className="space-y-3">
                <div className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                  <div>
                    <p className="font-semibold text-sm">Goldman Sachs</p>
                    <p className="text-xs text-gray-600">Investment Banking Intern</p>
                  </div>
                  <div className="flex flex-col items-end gap-2">
                    <div className="flex items-center gap-1">
                      <Medal className="h-5 w-5 text-yellow-500" />
                      <p className="text-xs text-gray-600">Top 50% requirement</p>
                    </div>
                    <button className="text-xs text-blue-600 hover:text-blue-700">View Job</button>
                  </div>
                </div>
                <div className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                  <div>
                    <p className="font-semibold text-sm">Morgan Stanley</p>
                    <p className="text-xs text-gray-600">Quantitative Research Intern</p>
                  </div>
                  <div className="flex flex-col items-end gap-2">
                    <div className="flex items-center gap-1">
                      <Medal className="h-5 w-5 text-yellow-500" />
                      <p className="text-xs text-gray-600">Top 25% requirement</p>
                    </div>
                    <button className="text-xs text-blue-600 hover:text-blue-700">View Job</button>
                  </div>
                </div>
                <div className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                  <div>
                    <p className="font-semibold text-sm">JPMorgan Chase</p>
                    <p className="text-xs text-gray-600">Quantitative Research Intern</p>
                  </div>
                  <div className="flex flex-col items-end gap-2">
                    <div className="flex items-center gap-1">
                      <Medal className="h-5 w-5 text-yellow-500" />
                      <p className="text-xs text-gray-600">Top 10% requirement</p>
                    </div>
                    <button className="text-xs text-blue-600 hover:text-blue-700">View Job</button>
                  </div>
                </div>
              </div>
            </div>
          </motion.div>
        </div>
      </div>
    </div>
  );
}
