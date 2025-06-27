'use client';

import { useState, useEffect } from 'react';
import { 
  Calculator, 
  Target, 
  TrendingUp, 
  BarChart3, 
  Brain, 
  Award,
  ChevronRight,
  Flame,
  Clock,
  Star,
  Trophy,
  Zap,
  BarChart2
} from 'lucide-react';
import { useRouter } from 'next/navigation';
import Image from 'next/image';

interface Challenge {
  id: number;
  title: string;
  description: string;
  icon: any;
  points: number;
  timeEstimate: string;
  color: [string, string];
  jobDemand: number;
  schoolDemand: number | null;
  status?: 'new' | 'trending' | 'hot' | null;
  completion?: number;
}

export default function ChallengesPage() {
  const [selectedFilter, setSelectedFilter] = useState('All');
  const [isLoaded, setIsLoaded] = useState(false);
  const router = useRouter();

  useEffect(() => {
    setIsLoaded(true);
  }, []);

  const challenges: Challenge[] = [
    {
      id: 1,
      title: "Excel Formulas",
      description: "Test your Excel skills with advanced formulas and functions",
      icon: BarChart3,
      points: 250,
      timeEstimate: "15 min",
      color: ['#10B981', '#059669'],
      jobDemand: 8,
      schoolDemand: null,
      status: 'trending',
      completion: 40,
    },
    {
      id: 2,
      title: "Mental Math Challenge",
      description: "Quick calculations and number crunching under pressure",
      icon: Calculator,
      points: 150,
      timeEstimate: "10 min",
      color: ['#3B82F6', '#1D4ED8'],
      jobDemand: 12,
      schoolDemand: 18,
      status: 'hot',
      completion: 20,
    },
    {
      id: 3,
      title: "Build-a-DCF",
      description: "Create a discounted cash flow model from scratch",
      icon: TrendingUp,
      points: 500,
      timeEstimate: "45 min",
      color: ['#8B5CF6', '#7C3AED'],
      jobDemand: 15,
      schoolDemand: null,
      completion: 0,
    },
    {
      id: 4,
      title: "Market Analysis",
      description: "Analyze market trends and make investment predictions",
      icon: Target,
      points: 300,
      timeEstimate: "30 min",
      color: ['#10B981', '#059669'],
      jobDemand: 6,
      schoolDemand: null,
      status: null,
      completion: 65
    },
    {
      id: 5,
      title: "Financial Ratios",
      description: "Master key financial ratios and their interpretations",
      icon: Brain,
      points: 200,
      timeEstimate: "20 min",
      color: ['#3B82F6', '#1D4ED8'],
      jobDemand: 5,
      schoolDemand: null,
      status: null,
      completion: 0
    },
    {
      id: 6,
      title: "Three-Statement Analysis",
      description: "Analyze a company's financial statements to assess its financial health",
      icon: Award,
      points: 750,
      timeEstimate: "60 min",
      color: ['#8B5CF6', '#7C3AED'],
      jobDemand: 22,
      schoolDemand: null,
      status: 'new',
      completion: 0
    }
  ];

  const pointsEarned = challenges.reduce((total, challenge) => {
    return total + (challenge.points * (challenge.completion || 0) / 100);
  }, 0);
  
  return (
    <div className="min-h-screen">
      <div className={`relative transition-all duration-1000 transform ${isLoaded ? 'translate-y-0 opacity-100' : 'translate-y-10 opacity-0'}`}>
        <div className="max-w-6xl mx-auto px-6 py-8">
          <div className="text-center mb-6">
            <h1 className="text-3xl md:text-4xl font-bold mb-4 bg-clip-text text-transparent bg-gradient-to-r from-purple-600 via-blue-500 to-purple-600">
              Skill Challenges
            </h1>
            <p className="text-lg text-gray-600 mb-4">Prove your skills, earn badges, and qualify for jobs</p>
          </div>
          <div className="bg-white bg-opacity-90 rounded-2xl shadow-md p-6 mb-2 relative">
            <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
              <div className="flex flex-col items-center text-center">
                <div className="text-3xl font-bold text-purple-600 mb-2">{Math.round(pointsEarned)} pts</div>
                <div className="text-sm text-gray-500">Points Earned</div>
                <div className="text-xs text-gray-400 mt-1">679th | 82nd Percentile</div>
              </div>
              <div className="flex flex-col items-center text-center">
                <div className="text-3xl font-bold text-blue-500 mb-2">6 Challenges</div>
                <div className="text-sm text-gray-500">Challenges Completed</div>
                <div className="text-xs text-gray-400 mt-1">714th | 78th Percentile</div>
              </div>
              <div className="flex flex-col items-center text-center">
                <div className="text-3xl font-bold text-green-500 mb-2">8 Jobs</div>
                <div className="text-sm text-gray-500">Job Requirements You Meet</div>
              </div>
              <div className="flex flex-col items-center text-center">
                <div className="text-3xl font-bold text-amber-500 mb-2">4 Days</div>
                <div className="text-sm text-gray-500">Daily Streak</div>
                <div className="text-xs text-gray-400 mt-1">979th | 67nd Percentile</div>
              </div>
            </div>
            <div className="mt-6 pt-6 border-t border-gray-100">
              <div className="flex justify-between items-center mb-2">
                <div className="flex items-center gap-2">
                  <Flame className="h-4 w-4 text-orange-500" />
                  <h3 className="font-semibold text-gray-700">Weekly Challenge Streak</h3>
                </div>
                <span className="text-sm font-semibold text-gray-800">4/7 days</span>
              </div>
              <div className="h-3 bg-gray-100 rounded-full overflow-hidden">
                <div className="h-full bg-gradient-to-r from-orange-500 to-yellow-500 rounded-full" style={{ width: '57%' }}>
                  <div className="absolute right-0 top-0 h-full w-2 bg-white/30 animate-pulse"></div>
                </div>
              </div>
              <p className="mt-2 text-xs text-gray-500">Complete at least one challenge every day to earn 500 bonus points this week!</p>
            </div>
            <div className="absolute -top-4 -right-4 w-16 h-16 bg-purple-600 rounded-full flex items-center justify-center transform rotate-12 shadow-lg">
              <Trophy className="h-8 w-8 text-white" />
            </div>
          </div>
          <div className="flex justify-between items-center mb-6">
          </div>
        </div>
      </div>

      <div className="max-w-6xl mx-auto px-6 pb-24">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {challenges.map((challenge, index) => (
            <div 
              key={challenge.id} 
              className={`bg-white bg-opacity-95 rounded-2xl overflow-hidden shadow-md hover:shadow-xl transition-all duration-300 transform hover:-translate-y-1 relative group ${
                isLoaded ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-10'
              }`}
              style={{ transitionDelay: `${index * 100 + 200}ms` }}
            >
              <div 
                className="h-[140px] relative overflow-hidden"
                style={{
                  background: `linear-gradient(135deg, ${challenge.color[0]}, ${challenge.color[1]})`
                }}
              >
                {challenge.title === "Excel Formulas" && (
                  <Image
                    src="/excel-bg-image.png"
                    alt="Excel spreadsheet pattern"
                    layout="fill"
                    objectFit="cover"
                    className="opacity-40"
                  />
                )}
                {challenge.title === "Mental Math Challenge" && (
                  <Image
                    src="/mental-math.png"
                    alt="Mental math calculations"
                    layout="fill"
                    objectFit="cover"
                    className="opacity-40"
                  />
                )}
                {challenge.title === "Build-a-DCF" && (
                  <Image
                    src="/dcf.png"
                    alt="Discounted cash flow model"
                    layout="fill"
                    objectFit="cover"
                    className="opacity-40"
                  />
                )}
                {challenge.title === "Market Analysis" && (
                  <Image
                    src="/market-analysis.png"
                    alt="Market analysis charts"
                    layout="fill"
                    objectFit="cover"
                    className="opacity-40"
                  />
                )}
                {challenge.title === "Financial Ratios" && (
                  <Image
                    src="/financial-ratios.png"
                    alt="Financial ratios calculations"
                    layout="fill"
                    objectFit="cover"
                    className="opacity-40"
                  />
                )}
                {challenge.title === "Three-Statement Analysis" && (
                  <Image
                    src="/three-statement.png"
                    alt="Three statement financial analysis"
                    layout="fill"
                    objectFit="cover"
                    className="opacity-40"
                  />
                )}
              </div>

              <div className="p-5 pt-8">
                <h3 className="text-xl font-bold text-gray-800 group-hover:text-purple-600 transition-colors mb-2">{challenge.title}</h3>
                <p className="text-sm text-gray-500 leading-relaxed mb-4">{challenge.description}</p>
                
                <div className="flex items-center justify-between mb-4">
                  {challenge.jobDemand > 0 && (
                    <div className="bg-purple-50 rounded-lg px-3 py-1.5 text-xs font-semibold text-purple-800 flex items-center gap-1.5">
                      <span className="text-base">💼</span> 
                      <span>{challenge.jobDemand} Jobs Require This Skill</span>
                    </div>
                  )}
                  <button 
                    onClick={(e) => {
                      e.stopPropagation();
                      const skillQuery = encodeURIComponent(challenge.title.toLowerCase().replace(/\s+/g, '-'));
                      window.open(`/careers?skill=${skillQuery}`, '_blank');
                    }}
                    className="text-blue-600 bg-blue-50 rounded-lg px-3 py-1.5 text-xs font-semibold text-blue-800 flex items-center gap-1.5"
                  >
                    View Jobs
                  </button>
                </div>

                <div className="space-y-2 mt-4 pt-4 border-t border-gray-100">
                  <div className="flex items-center justify-between p-2 rounded-lg hover:bg-gray-50 transition-colors">
                    <span className="font-medium text-gray-700">Easy</span>
                    <div className="flex items-center gap-4">
                      <span className="text-sm font-semibold text-green-600 w-16 text-right">150 pts</span>
                      <button 
                        onClick={() => router.push(`/challenges/${challenge.title.toLowerCase().replace(/\s+/g, '-')}/easy`)}
                        className="bg-green-100 hover:bg-green-200 text-green-800 text-sm font-bold py-2 px-4 rounded-lg transition-colors flex items-center gap-1"
                      >
                        Start <ChevronRight className="h-4 w-4" />
                      </button>
                    </div>
                  </div>
                  <div className="flex items-center justify-between p-2 rounded-lg hover:bg-gray-50 transition-colors">
                    <span className="font-medium text-gray-700">Medium</span>
                    <div className="flex items-center gap-4">
                      <span className="text-sm font-semibold text-blue-600 w-16 text-right">300 pts</span>
                      <button 
                        onClick={() => router.push(`/challenges/${challenge.title.toLowerCase().replace(/\s+/g, '-')}/medium`)}
                        className="bg-blue-100 hover:bg-blue-200 text-blue-800 text-sm font-bold py-2 px-4 rounded-lg transition-colors flex items-center gap-1"
                      >
                        Start <ChevronRight className="h-4 w-4" />
                      </button>
                    </div>
                  </div>
                  <div className="flex items-center justify-between p-2 rounded-lg hover:bg-gray-50 transition-colors">
                    <span className="font-medium text-gray-700">Hard</span>
                    <div className="flex items-center gap-4">
                      <span className="text-sm font-semibold text-purple-600 w-16 text-right">450 pts</span>
                      <button 
                        onClick={() => router.push(`/challenges/${challenge.title.toLowerCase().replace(/\s+/g, '-')}/hard`)}
                        className="bg-purple-100 hover:bg-purple-200 text-purple-800 text-sm font-bold py-2 px-4 rounded-lg transition-colors flex items-center gap-1"
                      >
                        Start <ChevronRight className="h-4 w-4" />
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
        
        <div className={`mt-12 bg-white bg-opacity-90 rounded-2xl p-6 shadow-md transition-all duration-1000 delay-700 transform ${isLoaded ? 'translate-y-0 opacity-100' : 'translate-y-10 opacity-0'}`}>
          <div className="flex justify-between items-center mb-4">
            <h3 className="text-xl font-bold text-gray-800 flex items-center gap-2">
              <Trophy className="h-5 w-5 text-amber-500" />
              Top Challengers This Week
            </h3>
            <button className="text-purple-600 font-medium text-sm hover:underline">View Full Leaderboard</button>
          </div>
          <div className="space-y-4 mb-4">
            {[ { rank: 1, name: "Alex K.", points: 2450, avatar: "AK", color: "bg-amber-500" }, { rank: 2, name: "Sophia L.", points: 2180, avatar: "SL", color: "bg-slate-400" }, { rank: 3, name: "Jamal T.", points: 1950, avatar: "JT", color: "bg-amber-700" } ].map((user) => ( <div key={user.rank} className="flex items-center gap-3 p-2 hover:bg-gray-50 rounded-lg transition-colors"> <div className="w-7 h-7 rounded-full bg-purple-100 flex items-center justify-center text-sm font-bold text-purple-700">{user.rank}</div> <div className={`w-9 h-9 rounded-full ${user.color} flex items-center justify-center text-white font-bold`}>{user.avatar}</div> <div className="flex-grow"><span className="font-medium text-gray-800">{user.name}</span></div> <div className="text-right"><span className="font-bold text-purple-700">{user.points}</span><span className="text-xs text-gray-500 ml-1">pts</span></div> </div> ))}
          </div>
          <div className="border-t border-gray-100 pt-4">
            <div className="flex items-center gap-3 p-2 bg-purple-50 rounded-lg">
              <div className="w-7 h-7 rounded-full bg-purple-100 flex items-center justify-center text-sm font-bold text-purple-700">24</div>
              <div className="w-9 h-9 rounded-full bg-purple-600 flex items-center justify-center text-white font-bold">YOU</div>
              <div className="flex-grow"><span className="font-medium text-gray-800">Your Rank</span></div>
              <div className="text-right"><span className="font-bold text-purple-700">780</span><span className="text-xs text-gray-500 ml-1">pts</span></div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
} 