'use client';

import { useState } from 'react';
import { 
  Calculator, 
  Target, 
  TrendingUp, 
  BarChart3, 
  Brain, 
  Award 
} from 'lucide-react';
import { useRouter } from 'next/navigation';

interface Challenge {
  id: number;
  title: string;
  description: string;
  icon: any;
  difficulty: string;
  points: number;
  timeEstimate: string;
  color: [string, string];
  jobDemand: number;
  schoolDemand: number | null;
}

export default function ChallengesTab() {
  const [selectedDifficulty, setSelectedDifficulty] = useState('Easy');
  const [showModal, setShowModal] = useState(false);
  const [selectedQuiz, setSelectedQuiz] = useState<string | null>(null);
  const router = useRouter();

  const challenges: Challenge[] = [
    {
      id: 1,
      title: "Excel Formula Quiz",
      description: "Test your Excel skills with advanced formulas and functions",
      icon: BarChart3,
      difficulty: "Intermediate",
      points: 250,
      timeEstimate: "15 min",
      color: ['#10B981', '#059669'],
      jobDemand: 8,
      schoolDemand: null
    },
    {
      id: 2,
      title: "Mental Math Challenge",
      description: "Quick calculations and number crunching under pressure",
      icon: Calculator,
      difficulty: "Easy",
      points: 150,
      timeEstimate: "10 min",
      color: ['#3B82F6', '#1D4ED8'],
      jobDemand: 12,
      schoolDemand: 18
    },
    {
      id: 3,
      title: "Build-a-DCF",
      description: "Create a discounted cash flow model from scratch",
      icon: TrendingUp,
      difficulty: "Hard",
      points: 500,
      timeEstimate: "45 min",
      color: ['#8B5CF6', '#7C3AED'],
      jobDemand: 15,
      schoolDemand: null
    },
    {
      id: 4,
      title: "Market Analysis",
      description: "Analyze market trends and make investment predictions",
      icon: Target,
      difficulty: "Intermediate",
      points: 300,
      timeEstimate: "30 min",
      color: ['#F59E0B', '#D97706'],
      jobDemand: 6,
      schoolDemand: null
    },
    {
      id: 5,
      title: "Financial Ratios Quiz",
      description: "Master key financial ratios and their interpretations",
      icon: Brain,
      difficulty: "Easy",
      points: 200,
      timeEstimate: "20 min",
      color: ['#EF4444', '#DC2626'],
      jobDemand: 5,
      schoolDemand: null
    },
    {
      id: 6,
      title: "Options Strategy Builder",
      description: "Design and analyze complex options trading strategies",
      icon: Award,
      difficulty: "Expert",
      points: 750,
      timeEstimate: "60 min",
      color: ['#6366F1', '#4F46E5'],
      jobDemand: 22,
      schoolDemand: null
    }
  ];

  const difficultyTabs = ['Easy', 'Medium', 'Hard', 'Expert'];

  const getDifficultyColor = (difficulty: string) => {
    switch (difficulty) {
      case 'Easy': return 'bg-emerald-500';
      case 'Medium': return 'bg-amber-500';
      case 'Hard': return 'bg-red-500';
      case 'Expert': return 'bg-purple-500';
      default: return 'bg-gray-500';
    }
  };

  const handleStart = (quizId: string) => {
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

  return (
    <div className="flex-1">
      {/* Difficulty Filter Tabs */}
      <div className="flex px-5 pt-4 pb-5">
        {difficultyTabs.map((difficulty) => (
          <button
            key={difficulty}
            className={`flex-1 py-2 px-3 mx-0.5 rounded-lg text-xs font-semibold transition-colors ${
              selectedDifficulty === difficulty
                ? 'bg-purple-600 text-white'
                : 'bg-gray-100 text-gray-800 border border-gray-200'
            }`}
            onClick={() => setSelectedDifficulty(difficulty)}
          >
            {difficulty}
          </button>
        ))}
      </div>

      <div className="px-5 pt-3">
        {challenges.map((challenge) => (
          <div key={challenge.id} className="bg-white rounded-2xl overflow-hidden mb-5 shadow-sm">
            <div 
              className="h-30 px-5 py-4"
              style={{
                background: `linear-gradient(135deg, ${challenge.color[0]}, ${challenge.color[1]})`
              }}
            >
              <div className="flex justify-between items-start">
                <div className="w-15 h-15 rounded-full bg-white/20 flex items-center justify-center">
                  <challenge.icon className="h-8 w-8 text-white" />
                </div>
                
                <div className="flex flex-col items-end">
                  <div className="bg-white/90 rounded-full px-3 py-1.5 mb-2">
                    <span className="text-sm font-bold text-gray-800">{challenge.points} pts</span>
                  </div>
                  
                  <div className="flex flex-col items-end">
                    <button className="bg-white/20 rounded-xl px-2 py-1 mb-1">
                      <span className="text-xs font-semibold text-white">💼 {challenge.jobDemand} jobs look for this</span>
                    </button>
                    {challenge.schoolDemand && (
                      <button className="bg-white/20 rounded-xl px-2 py-1">
                        <span className="text-xs font-semibold text-white">🎓 {challenge.schoolDemand} schools look for this</span>
                      </button>
                    )}
                  </div>
                </div>
              </div>
            </div>

            <div className="p-5">
              <h3 className="text-xl font-bold text-gray-800 mb-2">{challenge.title}</h3>
              <p className="text-sm text-gray-500 leading-relaxed mb-4">{challenge.description}</p>
              
              <div className="flex justify-between items-center mb-4">
                <div className="flex items-center">
                  <span className={`px-2 py-1 rounded-lg text-xs font-semibold text-white ${getDifficultyColor(challenge.difficulty)}`}>
                    {challenge.difficulty}
                  </span>
                </div>
                <span className="text-sm text-gray-500">⏱️ {challenge.timeEstimate}</span>
              </div>

              <button className="w-full bg-purple-600 rounded-xl py-3.5 text-white font-semibold hover:bg-purple-700 transition-colors" onClick={() => handleStart(challenge.title.toLowerCase().replace(/\s+/g, '-'))}>
                Start Challenge
              </button>
            </div>
          </div>
        ))}
      </div>

      <div className="px-5 mt-5">
        <div className="bg-gray-50 rounded-2xl p-5 border border-gray-200">
          <h3 className="text-lg font-bold text-gray-800 mb-2">🎯 Complete Daily Challenges</h3>
          <p className="text-sm text-gray-500 leading-relaxed mb-4">
            Earn bonus points by completing at least one challenge every day this week!
          </p>
          <div className="flex items-center">
            <div className="flex-1 h-2 bg-gray-200 rounded-full mr-3 overflow-hidden">
              <div className="h-full bg-purple-600 rounded-full" style={{ width: '60%' }} />
            </div>
            <span className="text-sm font-semibold text-gray-800">4/7 days</span>
          </div>
        </div>
      </div>

      {/* Bottom padding */}
      <div className="h-24" />

      {/* Modal */}
      {showModal && (
        <div className="fixed inset-0 bg-black bg-opacity-40 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg p-8 shadow-lg flex flex-col items-center">
            <h3 className="text-lg font-bold mb-4">Select Level</h3>
            <div className="flex gap-4">
              {['easy', 'medium', 'hard'].map((level) => (
                <button
                  key={level}
                  className="px-4 py-2 bg-green-500 text-white rounded-lg font-semibold"
                  onClick={() => handleLevelSelect(level)}
                >
                  {level.charAt(0).toUpperCase() + level.slice(1)}
                </button>
              ))}
            </div>
            <button
              className="mt-6 text-gray-500 underline"
              onClick={() => setShowModal(false)}
            >
              Cancel
            </button>
          </div>
        </div>
      )}
    </div>
  );
} 