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
import confetti from 'canvas-confetti';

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
  const [selectedDifficulty, setSelectedDifficulty] = useState('All');
  const [showModal, setShowModal] = useState(false);
  const [selectedQuiz, setSelectedQuiz] = useState<string | null>(null);
  const [isLoaded, setIsLoaded] = useState(false);
  const router = useRouter();

  // Create confetti effect on page load
  useEffect(() => {
    setIsLoaded(true);
    setTimeout(() => {
      confetti({
        particleCount: 100,
        spread: 70,
        origin: { y: 0.6 }
      });
    }, 1000);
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
      completion: 40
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
      completion: 20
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
      completion: 0
    },
    {
      id: 4,
      title: "Market Analysis",
      description: "Analyze market trends and make investment predictions",
      icon: Target,
      points: 300,
      timeEstimate: "30 min",
      color: ['#F59E0B', '#D97706'],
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
      color: ['#EF4444', '#DC2626'],
      jobDemand: 5,
      schoolDemand: null,
      status: null,
      completion: 0
    },
    {
      id: 6,
      title: "Options Strategy Builder",
      description: "Design and analyze complex options trading strategies",
      icon: Award,
      points: 750,
      timeEstimate: "60 min",
      color: ['#6366F1', '#4F46E5'],
      jobDemand: 22,
      schoolDemand: null,
      status: 'new',
      completion: 0
    }
  ];

  const handleStart = (quizId: string, e: React.MouseEvent) => {
    e.stopPropagation();
    setSelectedQuiz(quizId);
    setShowModal(true);
  };

  const handleLevelSelect = (level: string) => {
    if (selectedQuiz) {
      router.push(`/challenges/${selectedQuiz}/${level}`);
      setShowModal(false);
      setSelectedQuiz(null);
    }
  };

  const handleCardClick = (quizId: string) => {
    setSelectedQuiz(quizId);
    setShowModal(true);
  };

  // Calculate total points earned
  const pointsEarned = challenges.reduce((total, challenge) => {
    return total + (challenge.points * (challenge.completion || 0) / 100);
  }, 0);

  return (
    <div className="min-h-screen animated-gradient-bg">
      {/* Hero section */}
      <div className={`relative transition-all duration-1000 transform ${isLoaded ? 'translate-y-0 opacity-100' : 'translate-y-10 opacity-0'}`}>
        <div className="max-w-6xl mx-auto px-6 py-8">
          <div className="text-center mb-6">
            <h1 className="text-3xl md:text-4xl font-bold mb-4 bg-clip-text text-transparent bg-gradient-to-r from-purple-600 via-blue-500 to-purple-600">
              Skill Challenges
            </h1>
            <p className="text-lg text-gray-600 mb-4">Prove your skills, earn badges, and qualify for jobs</p>
          </div>

          {/* Stats bar */}
          <div className="bg-white bg-opacity-90 rounded-2xl shadow-md p-6 mb-10 relative">
            <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
              <div className="flex flex-col items-center text-center">
                <div className="text-3xl font-bold text-purple-600 mb-2">{Math.round(pointsEarned)}</div>
                <div className="text-sm text-gray-500">Points Earned</div>
              </div>
              <div className="flex flex-col items-center text-center">
                <div className="text-3xl font-bold text-blue-500 mb-2">6</div>
                <div className="text-sm text-gray-500">Challenges Completed</div>
              </div>
              <div className="flex flex-col items-center text-center">
                <div className="text-3xl font-bold text-green-500 mb-2">8</div>
                <div className="text-sm text-gray-500">Job Requirements You Meet</div>
              </div>
              <div className="flex flex-col items-center text-center">
                <div className="text-3xl font-bold text-amber-500 mb-2">4/7</div>
                <div className="text-sm text-gray-500">Daily Streak</div>
              </div>
            </div>
            
            {/* Weekly progress */}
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
            
            {/* Floating decoration */}
            <div className="absolute -top-4 -right-4 w-16 h-16 bg-purple-600 rounded-full flex items-center justify-center transform rotate-12 shadow-lg">
              <Trophy className="h-8 w-8 text-white" />
            </div>
          </div>
        </div>
      </div>

      {/* Challenge cards */}
      <div className="max-w-6xl mx-auto px-6 pb-24">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {challenges.map((challenge, index) => (
            <div 
              key={challenge.id} 
              className={`bg-white bg-opacity-95 rounded-2xl overflow-hidden shadow-md hover:shadow-xl transition-all duration-300 relative group ${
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
                {/* Animated particles */}
                <div className="absolute inset-0">
                  <div className="absolute top-1/4 left-1/3 w-2 h-2 rounded-full bg-white/30 animate-pulse"></div>
                  <div className="absolute top-1/2 left-2/3 w-1 h-1 rounded-full bg-white/20 animate-ping"></div>
                </div>
                
                <div className="absolute inset-0 bg-gradient-to-b from-transparent to-black/5"></div>
                
                <div className="flex justify-between items-start p-5 relative z-10">
                  <div className="w-16 h-16 rounded-full bg-white/20 flex items-center justify-center backdrop-blur-sm shadow-inner">
                    <challenge.icon className="h-8 w-8 text-white" />
                  </div>
                  
                  <div className="bg-white/90 rounded-full px-3 py-1.5 shadow-sm">
                    <span className="text-base font-bold text-gray-800">{challenge.points} pts</span>
                  </div>
                </div>
                
                {/* Status badge */}
                {challenge.status && (
                  <div className={`absolute top-3 left-3 rounded-full px-3 py-1 flex items-center gap-1.5 text-xs font-bold uppercase ${
                    challenge.status === 'hot' ? 'bg-gradient-to-r from-red-500 to-orange-400 text-white' :
                    challenge.status === 'trending' ? 'bg-gradient-to-r from-blue-500 to-cyan-400 text-white' : 
                    'bg-gradient-to-r from-green-500 to-emerald-400 text-white'
                  }`}>
                    {challenge.status === 'hot' ? (
                      <>
                        <Flame className="h-3 w-3" />
                        HOT
                      </>
                    ) : challenge.status === 'trending' ? (
                      <>
                        <TrendingUp className="h-3 w-3" />
                        TRENDING
                      </>
                    ) : (
                      <>
                        <Zap className="h-3 w-3" />
                        NEW
                      </>
                    )}
                  </div>
                )}
              </div>

              <div className="p-5">
                <h3 className="text-xl font-bold text-gray-800 group-hover:text-purple-600 transition-colors mb-2">{challenge.title}</h3>
                <p className="text-sm text-gray-500 leading-relaxed mb-4">{challenge.description}</p>
                
                <div className="flex items-center mb-4">
                  <Clock className="h-4 w-4 text-gray-500 mr-2" />
                  <span className="text-sm text-gray-500">{challenge.timeEstimate}</span>
                  
                  {/* Job demand badges */}
                  <div className="ml-auto flex items-center gap-2">
                    {challenge.jobDemand > 0 && (
                      <div className="bg-purple-50 rounded-lg px-2 py-1 text-xs font-medium text-purple-700 flex items-center gap-1">
                        <span>💼</span> {challenge.jobDemand}
                      </div>
                    )}
                    {challenge.schoolDemand && (
                      <div className="bg-blue-50 rounded-lg px-2 py-1 text-xs font-medium text-blue-700 flex items-center gap-1">
                        <span>🎓</span> {challenge.schoolDemand}
                      </div>
                    )}
                  </div>
                </div>

                {/* Difficulty Level Rows */}
                <div className="space-y-3 mt-4">
                  {/* Easy Level */}
                  <div className="flex items-center justify-between py-2 border-b border-gray-100">
                    <div className="flex items-center">
                      <div className="w-3 h-3 rounded-full bg-green-500 mr-2"></div>
                      <span className="font-medium text-gray-700">Easy</span>
                    </div>
                    <div className="flex items-center gap-4">
                      <span className="text-sm font-bold text-green-600">100 pts</span>
                      <button 
                        onClick={(e) => handleStart(challenge.title.toLowerCase().replace(/\s+/g, '-'), e)}
                        className="bg-green-500 hover:bg-green-600 text-white text-sm font-medium py-1.5 px-3 rounded-lg transition-colors flex items-center gap-1"
                      >
                        Start <ChevronRight className="h-3 w-3" />
                      </button>
                    </div>
                  </div>
                  
                  {/* Medium Level */}
                  <div className="flex items-center justify-between py-2 border-b border-gray-100">
                    <div className="flex items-center">
                      <div className="w-3 h-3 rounded-full bg-yellow-500 mr-2"></div>
                      <span className="font-medium text-gray-700">Medium</span>
                    </div>
                    <div className="flex items-center gap-4">
                      <span className="text-sm font-bold text-yellow-600">200 pts</span>
                      <button 
                        onClick={(e) => handleStart(challenge.title.toLowerCase().replace(/\s+/g, '-'), e)}
                        className="bg-yellow-500 hover:bg-yellow-600 text-white text-sm font-medium py-1.5 px-3 rounded-lg transition-colors flex items-center gap-1"
                      >
                        Start <ChevronRight className="h-3 w-3" />
                      </button>
                    </div>
                  </div>
                  
                  {/* Hard Level */}
                  <div className="flex items-center justify-between py-2">
                    <div className="flex items-center">
                      <div className="w-3 h-3 rounded-full bg-red-500 mr-2"></div>
                      <span className="font-medium text-gray-700">Hard</span>
                    </div>
                    <div className="flex items-center gap-4">
                      <span className="text-sm font-bold text-red-600">300 pts</span>
                      <button 
                        onClick={(e) => handleStart(challenge.title.toLowerCase().replace(/\s+/g, '-'), e)}
                        className="bg-red-500 hover:bg-red-600 text-white text-sm font-medium py-1.5 px-3 rounded-lg transition-colors flex items-center gap-1"
                      >
                        Start <ChevronRight className="h-3 w-3" />
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
        
        {/* Leaderboard preview */}
        <div className={`mt-12 bg-white bg-opacity-90 rounded-2xl p-6 shadow-md transition-all duration-1000 delay-700 transform ${isLoaded ? 'translate-y-0 opacity-100' : 'translate-y-10 opacity-0'}`}>
          <div className="flex justify-between items-center mb-4">
            <h3 className="text-xl font-bold text-gray-800 flex items-center gap-2">
              <Trophy className="h-5 w-5 text-amber-500" />
              Top Challengers This Week
            </h3>
            <button className="text-purple-600 font-medium text-sm hover:underline">View Full Leaderboard</button>
          </div>
          
          <div className="space-y-4 mb-4">
            {[
              { rank: 1, name: "Alex K.", points: 2450, avatar: "AK", color: "bg-amber-500" },
              { rank: 2, name: "Sophia L.", points: 2180, avatar: "SL", color: "bg-slate-400" },
              { rank: 3, name: "Jamal T.", points: 1950, avatar: "JT", color: "bg-amber-700" },
            ].map((user) => (
              <div key={user.rank} className="flex items-center gap-3 p-2 hover:bg-gray-50 rounded-lg transition-colors">
                <div className="w-7 h-7 rounded-full bg-purple-100 flex items-center justify-center text-sm font-bold text-purple-700">
                  {user.rank}
                </div>
                <div className={`w-9 h-9 rounded-full ${user.color} flex items-center justify-center text-white font-bold`}>
                  {user.avatar}
                </div>
                <div className="flex-grow">
                  <span className="font-medium text-gray-800">{user.name}</span>
                </div>
                <div className="text-right">
                  <span className="font-bold text-purple-700">{user.points}</span>
                  <span className="text-xs text-gray-500 ml-1">pts</span>
                </div>
              </div>
            ))}
          </div>
          <div className="border-t border-gray-100 pt-4">
            <div className="flex items-center gap-3 p-2 bg-purple-50 rounded-lg">
              <div className="w-7 h-7 rounded-full bg-purple-100 flex items-center justify-center text-sm font-bold text-purple-700">
                24
              </div>
              <div className="w-9 h-9 rounded-full bg-purple-600 flex items-center justify-center text-white font-bold">
                YOU
              </div>
              <div className="flex-grow">
                <span className="font-medium text-gray-800">Your Rank</span>
              </div>
              <div className="text-right">
                <span className="font-bold text-purple-700">780</span>
                <span className="text-xs text-gray-500 ml-1">pts</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
} 