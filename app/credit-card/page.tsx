'use client';

import { useState, useEffect } from 'react';
import { CreditCard, TrendingUp, Shield, Clock, CheckCircle, AlertCircle, Info, Star, DollarSign, Home, Car, Zap } from 'lucide-react';

interface CreditScoreRange {
  min: number;
  max: number;
  label: string;
  color: string;
  description: string;
  benefits: string[];
}

interface CreditFactor {
  name: string;
  weight: number;
  current: number;
  target: number;
  description: string;
  tips: string[];
}

const creditRanges: CreditScoreRange[] = [
  {
    min: 300,
    max: 579,
    label: "Poor",
    color: "bg-red-500",
    description: "Limited credit options, high interest rates",
    benefits: ["Secured credit cards", "High-fee credit cards"]
  },
  {
    min: 580,
    max: 669,
    label: "Fair", 
    color: "bg-orange-500",
    description: "Some credit options, higher interest rates",
    benefits: ["Basic credit cards", "Higher interest loans", "Some store cards"]
  },
  {
    min: 670,
    max: 739,
    label: "Good",
    color: "bg-yellow-500", 
    description: "More credit options, competitive rates",
    benefits: ["Most credit cards", "Better loan rates", "Lower insurance premiums"]
  },
  {
    min: 740,
    max: 799,
    label: "Very Good",
    color: "bg-blue-500",
    description: "Excellent credit options, low interest rates", 
    benefits: ["Premium credit cards", "Best loan rates", "Higher credit limits"]
  },
  {
    min: 800,
    max: 850,
    label: "Excellent",
    color: "bg-green-500",
    description: "Best credit terms available",
    benefits: ["Elite credit cards", "Lowest rates", "Best terms", "Premium rewards"]
  }
];

function CreditScoreGauge({ score }: { score: number }) {
  const getScoreRange = (score: number) => {
    return creditRanges.find(range => score >= range.min && score <= range.max) || creditRanges[0];
  };

  const range = getScoreRange(score);
  const percentage = ((score - 300) / (850 - 300)) * 100;

  return (
    <div className="relative w-full h-48 bg-gray-100 rounded-2xl overflow-hidden">
      {/* Score ranges background */}
      <div className="flex h-full">
        {creditRanges.map((range, index) => (
          <div
            key={index}
            className={`${range.color} flex-1 opacity-20`}
            style={{ 
              width: `${((range.max - range.min + 1) / (850 - 300 + 1)) * 100}%` 
            }}
          />
        ))}
      </div>
      
      {/* Score indicator */}
      <div className="absolute inset-0 flex items-center">
        <div 
          className="absolute w-1 h-full bg-white shadow-lg border-2 border-gray-800 rounded transition-all duration-500"
          style={{ left: `${percentage}%`, transform: 'translateX(-50%)' }}
        />
        
        {/* Score bubble */}
        <div 
          className="absolute bg-white rounded-lg px-4 py-2 shadow-lg border-2 border-gray-800 transform -translate-x-1/2 -translate-y-16"
          style={{ left: `${percentage}%` }}
        >
          <div className="text-2xl font-bold text-gray-900">{score}</div>
          <div className={`text-sm font-medium ${range.color.replace('bg-', 'text-')}`}>
            {range.label}
          </div>
        </div>
      </div>

      {/* Range labels */}
      <div className="absolute bottom-2 w-full flex justify-between px-4 text-xs text-gray-600">
        <span>300</span>
        <span>580</span>
        <span>670</span>
        <span>740</span>
        <span>800</span>
        <span>850</span>
      </div>
    </div>
  );
}

function CreditFactorCard({ factor, onUpdate }: { 
  factor: CreditFactor; 
  onUpdate: (name: string, value: number) => void;
}) {
  return (
    <div className="bg-white rounded-xl p-6 border border-gray-200 shadow-sm">
      <div className="flex justify-between items-start mb-4">
        <div>
          <h3 className="font-semibold text-gray-900">{factor.name}</h3>
          <p className="text-sm text-gray-600">{factor.weight}% of your score</p>
        </div>
        <div className="text-right">
          <div className="text-lg font-bold text-blue-600">{factor.current}%</div>
          <div className="text-xs text-gray-500">Current</div>
        </div>
      </div>

      <div className="mb-4">
        <div className="flex justify-between text-sm text-gray-600 mb-2">
          <span>Current: {factor.current}%</span>
          <span>Target: {factor.target}%</span>
        </div>
        <input
          type="range"
          min="0"
          max="100"
          value={factor.current}
          onChange={(e) => onUpdate(factor.name, parseInt(e.target.value))}
          className="w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer"
        />
      </div>

      <p className="text-sm text-gray-600 mb-3">{factor.description}</p>
      
      <div className="space-y-1">
        {factor.tips.slice(0, 2).map((tip, index) => (
          <div key={index} className="flex items-start gap-2">
            <CheckCircle className="h-4 w-4 text-green-500 mt-0.5 flex-shrink-0" />
            <span className="text-xs text-gray-600">{tip}</span>
          </div>
        ))}
      </div>
    </div>
  );
}

function CreditImprovementTimeline({ currentScore, targetScore }: {
  currentScore: number;
  targetScore: number;
}) {
  const scoreDiff = targetScore - currentScore;
  const estimatedMonths = Math.max(3, Math.ceil(scoreDiff / 10) * 3);
  
  const milestones = [
    { months: 1, improvement: Math.min(10, scoreDiff * 0.1), activity: "Pay all bills on time" },
    { months: 3, improvement: Math.min(25, scoreDiff * 0.3), activity: "Reduce credit utilization" },
    { months: 6, improvement: Math.min(50, scoreDiff * 0.6), activity: "Maintain good habits" },
    { months: 12, improvement: Math.min(scoreDiff, scoreDiff * 0.9), activity: "Build credit history" },
  ];

  return (
    <div className="bg-white rounded-xl p-6 border border-gray-200 shadow-sm">
      <h3 className="text-lg font-semibold text-gray-900 mb-6">
        📈 Improvement Timeline
      </h3>
      
      <div className="space-y-4">
        {milestones.map((milestone, index) => (
          <div key={index} className="flex items-center gap-4">
            <div className="flex-shrink-0 w-12 h-12 bg-blue-100 rounded-full flex items-center justify-center">
              <span className="text-sm font-semibold text-blue-600">
                {milestone.months}M
              </span>
            </div>
            <div className="flex-1">
              <div className="flex justify-between items-start">
                <div>
                  <div className="font-medium text-gray-900">{milestone.activity}</div>
                  <div className="text-sm text-gray-600">
                    Estimated score: {currentScore + Math.round(milestone.improvement)}
                  </div>
                </div>
                <div className="text-right">
                  <div className="text-sm font-semibold text-green-600">
                    +{Math.round(milestone.improvement)} points
                  </div>
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>

      <div className="mt-6 p-4 bg-blue-50 rounded-lg">
        <div className="flex items-center gap-2 mb-2">
          <Clock className="h-4 w-4 text-blue-600" />
          <span className="text-sm font-medium text-blue-900">
            Estimated Time to Reach {targetScore}: {estimatedMonths} months
          </span>
        </div>
        <p className="text-xs text-blue-700">
          Results may vary based on your specific situation and credit history.
        </p>
      </div>
    </div>
  );
}

function CreditBenefitsSection({ score }: { score: number }) {
  const benefits = [
    {
      icon: Home,
      title: "Home Loans",
      goodScore: "3.5% APR, $0 down payment options",
      badScore: "6.5%+ APR, 20% down payment required",
      savings: "$85,000+ over 30 years"
    },
    {
      icon: Car,
      title: "Auto Loans", 
      goodScore: "4.2% APR, best terms",
      badScore: "12%+ APR, limited options",
      savings: "$8,000+ over 5 years"
    },
    {
      icon: CreditCard,
      title: "Credit Cards",
      goodScore: "0% intro APR, premium rewards",
      badScore: "25%+ APR, limited options",
      savings: "$2,000+ annually in rewards"
    },
    {
      icon: Shield,
      title: "Insurance",
      goodScore: "Lower premiums, better coverage",
      badScore: "Higher premiums, deposits required", 
      savings: "$1,200+ annually"
    }
  ];

  const isGoodScore = score >= 670;

  return (
    <div className="bg-white rounded-xl p-6 border border-gray-200 shadow-sm">
      <div className="flex items-center gap-3 mb-6">
        <div className="bg-green-100 p-2 rounded-lg">
          <DollarSign className="h-6 w-6 text-green-600" />
        </div>
        <h2 className="text-xl font-bold text-gray-900">
          💰 Why Your Credit Score Matters
        </h2>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {benefits.map((benefit, index) => {
          const IconComponent = benefit.icon;
          return (
            <div key={index} className="border border-gray-200 rounded-lg p-4">
              <div className="flex items-center gap-3 mb-3">
                <IconComponent className="h-5 w-5 text-blue-600" />
                <h3 className="font-semibold text-gray-900">{benefit.title}</h3>
              </div>
              
              <div className="space-y-2">
                <div className={`p-2 rounded ${isGoodScore ? 'bg-green-50' : 'bg-gray-50'}`}>
                  <div className="text-xs text-gray-600">Good Credit (670+)</div>
                  <div className="text-sm font-medium text-green-700">{benefit.goodScore}</div>
                </div>
                
                <div className={`p-2 rounded ${!isGoodScore ? 'bg-red-50' : 'bg-gray-50'}`}>
                  <div className="text-xs text-gray-600">Poor Credit (&lt;670)</div>
                  <div className="text-sm font-medium text-red-700">{benefit.badScore}</div>
                </div>
                
                <div className="text-xs font-semibold text-blue-600 bg-blue-50 p-2 rounded">
                  💡 Potential Savings: {benefit.savings}
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {!isGoodScore && (
        <div className="mt-6 p-4 bg-orange-50 rounded-lg border border-orange-200">
          <div className="flex items-center gap-2 mb-2">
            <AlertCircle className="h-4 w-4 text-orange-600" />
            <span className="font-medium text-orange-900">
              You could save ${((85000 + 8000 + 2000 + 1200)).toLocaleString()}+ by improving your credit score!
            </span>
          </div>
          <p className="text-sm text-orange-700">
            Building good credit is one of the most important financial moves you can make.
          </p>
        </div>
      )}
    </div>
  );
}

function CreditCardRequirements() {
  const cardTypes = [
    {
      name: "Secured Credit Cards",
      minScore: 300,
      deposit: "$200-$5,000",
      features: ["Build credit history", "Low approval requirements", "Deposit becomes credit limit"],
      examples: ["Discover it® Secured", "Capital One Secured Mastercard®"]
    },
    {
      name: "Basic Credit Cards", 
      minScore: 580,
      deposit: "$0",
      features: ["Basic rewards", "Higher interest rates", "Lower credit limits"],
      examples: ["Capital One QuicksilverOne®", "Credit One Bank® Platinum Visa®"]
    },
    {
      name: "Rewards Credit Cards",
      minScore: 670,
      deposit: "$0", 
      features: ["Cash back or points", "Sign-up bonuses", "Better terms"],
      examples: ["Chase Freedom Flex®", "Discover it® Cash Back"]
    },
    {
      name: "Premium Credit Cards",
      minScore: 740,
      deposit: "$0",
      features: ["High rewards rates", "Premium benefits", "Travel perks"],
      examples: ["Chase Sapphire Preferred®", "American Express® Gold Card"]
    },
    {
      name: "Elite Credit Cards",
      minScore: 800,
      deposit: "$0",
      features: ["Luxury benefits", "Concierge service", "Airport lounges"],
      examples: ["Chase Sapphire Reserve®", "American Express® Platinum Card"]
    }
  ];

  return (
    <div className="bg-white rounded-xl p-6 border border-gray-200 shadow-sm">
      <div className="flex items-center gap-3 mb-6">
        <div className="bg-purple-100 p-2 rounded-lg">
          <CreditCard className="h-6 w-6 text-purple-600" />
        </div>
        <h2 className="text-xl font-bold text-gray-900">
          💳 Credit Card Requirements by Score
        </h2>
      </div>

      <div className="space-y-4">
        {cardTypes.map((cardType, index) => (
          <div key={index} className="border border-gray-200 rounded-lg p-4">
            <div className="flex justify-between items-start mb-3">
              <div>
                <h3 className="font-semibold text-gray-900">{cardType.name}</h3>
                <div className="flex items-center gap-2 mt-1">
                  <span className="text-sm text-gray-600">Min Score:</span>
                  <span className="text-sm font-semibold text-blue-600">{cardType.minScore}+</span>
                  <span className="text-sm text-gray-600">• Deposit:</span>
                  <span className="text-sm font-semibold text-green-600">{cardType.deposit}</span>
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <h4 className="text-sm font-medium text-gray-700 mb-2">Features:</h4>
                <ul className="space-y-1">
                  {cardType.features.map((feature, featureIndex) => (
                    <li key={featureIndex} className="flex items-start gap-2">
                      <CheckCircle className="h-3 w-3 text-green-500 mt-1 flex-shrink-0" />
                      <span className="text-xs text-gray-600">{feature}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div>
                <h4 className="text-sm font-medium text-gray-700 mb-2">Popular Cards:</h4>
                <ul className="space-y-1">
                  {cardType.examples.map((example, exampleIndex) => (
                    <li key={exampleIndex} className="text-xs text-blue-600 font-medium">
                      {example}
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

export default function CreditCardPage() {
  const [currentScore, setCurrentScore] = useState<string>('650');
  const [targetScore, setTargetScore] = useState<string>('750');
  const [isLoaded, setIsLoaded] = useState(false);

  const [factors, setFactors] = useState<CreditFactor[]>([
    {
      name: "Payment History",
      weight: 35,
      current: 80,
      target: 100,
      description: "Making all payments on time",
      tips: [
        "Set up automatic payments for at least minimum amounts",
        "Pay bills before due dates consistently"
      ]
    },
    {
      name: "Credit Utilization", 
      weight: 30,
      current: 45,
      target: 10,
      description: "Percentage of available credit you're using",
      tips: [
        "Keep utilization below 30%, ideally under 10%",
        "Pay down balances before statement closes"
      ]
    },
    {
      name: "Credit History Length",
      weight: 15, 
      current: 60,
      target: 80,
      description: "How long you've had credit accounts",
      tips: [
        "Keep old accounts open even if unused",
        "Don't close your first credit card"
      ]
    },
    {
      name: "Credit Mix",
      weight: 10,
      current: 70,
      target: 85,
      description: "Variety of credit types (cards, loans, etc.)",
      tips: [
        "Have a mix of credit cards and installment loans",
        "Don't open accounts just for mix - let it happen naturally"
      ]
    },
    {
      name: "New Credit Inquiries",
      weight: 10,
      current: 85,
      target: 95, 
      description: "Recent applications for new credit",
      tips: [
        "Limit credit applications to only when necessary",
        "Space out applications by at least 6 months"
      ]
    }
  ]);

  useEffect(() => {
    setIsLoaded(true);
  }, []);

  const updateFactor = (name: string, value: number) => {
    setFactors(prev => prev.map(factor => 
      factor.name === name ? { ...factor, current: value } : factor
    ));
  };

  const calculateProjectedScore = () => {
    let score = 300;
    factors.forEach(factor => {
      const contribution = (factor.current / 100) * factor.weight * 5.5; // Scale to contribute to 850 max
      score += contribution;
    });
    return Math.round(Math.min(850, score));
  };

  const projectedScore = calculateProjectedScore();
  const scoreToDisplay = parseInt(currentScore) || 650;
  const targetScoreNum = parseInt(targetScore) || 750;

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Hero Section */}
      <div className={`bg-gradient-to-r from-[#667eea] via-[#764ba2] to-[#f093fb] text-white py-16 px-4 sm:px-6 lg:px-8 transition-all duration-1000 transform relative overflow-hidden ${isLoaded ? 'translate-y-0 opacity-100' : 'translate-y-10 opacity-0'}`}>
        <div className="absolute inset-0 pointer-events-none">
          <div className="absolute top-20 left-20 text-2xl animate-bounce">💳</div>
          <div className="absolute top-32 right-32 text-xl animate-pulse">⭐</div>
          <div className="absolute bottom-20 left-32 text-lg animate-bounce" style={{ animationDelay: '0.5s' }}>📈</div>
          <div className="absolute bottom-32 right-20 text-xl animate-pulse" style={{ animationDelay: '1s' }}>💰</div>
        </div>
        
        <div className="max-w-7xl mx-auto text-center">
          <div className="flex items-center justify-center gap-3 mb-4">
            <CreditCard className="h-12 w-12" />
            <h1 className="text-4xl font-bold">Credit Score Builder 📊</h1>
          </div>
          <p className="text-xl opacity-90 mb-8">
            Build your credit score and unlock better financial opportunities 🚀
          </p>
          
          <div className="max-w-2xl mx-auto">
            <CreditScoreGauge score={scoreToDisplay} />
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Score Input Section */}
        <div className={`transition-all duration-1000 delay-300 transform ${isLoaded ? 'translate-y-0 opacity-100' : '-translate-y-20 opacity-0'}`}>
          <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-200 mb-8">
            <h2 className="text-xl font-semibold text-gray-900 mb-6 text-center">
              📊 Your Credit Score Details
            </h2>
            
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Current Credit Score
                </label>
                <input
                  type="number"
                  value={currentScore}
                  onChange={(e) => setCurrentScore(e.target.value)}
                  min="300"
                  max="850"
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  placeholder="650"
                />
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Target Credit Score
                </label>
                <input
                  type="number"
                  value={targetScore}
                  onChange={(e) => setTargetScore(e.target.value)}
                  min="300"
                  max="850"
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  placeholder="750"
                />
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Projected Score
                </label>
                <div className="w-full px-4 py-3 bg-gray-50 border border-gray-300 rounded-lg">
                  <span className="text-lg font-bold text-green-600">{projectedScore}</span>
                  <span className="text-sm text-gray-600 ml-2">
                    ({projectedScore > scoreToDisplay ? '+' : ''}{projectedScore - scoreToDisplay} points)
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Credit Factors Grid */}
        <div className={`transition-all duration-1000 delay-500 transform ${isLoaded ? 'translate-y-0 opacity-100' : 'translate-y-20 opacity-0'} mb-8`}>
          <div className="mb-6">
            <h2 className="text-2xl font-bold text-gray-900 mb-2">
              🎯 Credit Score Factors
            </h2>
            <p className="text-gray-600">
              Adjust these factors to see how they impact your credit score
            </p>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {factors.map((factor, index) => (
              <CreditFactorCard
                key={factor.name}
                factor={factor}
                onUpdate={updateFactor}
              />
            ))}
          </div>
        </div>

        {/* Timeline and Benefits Grid */}
        <div className={`grid grid-cols-1 lg:grid-cols-2 gap-8 mb-8 transition-all duration-1000 delay-700 transform ${isLoaded ? 'translate-y-0 opacity-100' : 'translate-y-20 opacity-0'}`}>
          <CreditImprovementTimeline 
            currentScore={scoreToDisplay}
            targetScore={targetScoreNum}
          />
          <CreditBenefitsSection score={scoreToDisplay} />
        </div>

        {/* Credit Card Requirements */}
        <div className={`transition-all duration-1000 delay-900 transform ${isLoaded ? 'translate-y-0 opacity-100' : 'translate-y-20 opacity-0'} mb-8`}>
          <CreditCardRequirements />
        </div>

        {/* Educational Tips */}
        <div className={`transition-all duration-1000 delay-1100 transform ${isLoaded ? 'translate-y-0 opacity-100' : 'translate-y-20 opacity-0'}`}>
          <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-200">
            <div className="flex items-center gap-3 mb-6">
              <div className="bg-blue-100 p-2 rounded-lg">
                <Zap className="h-6 w-6 text-blue-600" />
              </div>
              <h2 className="text-2xl font-bold text-gray-900">⚡ Quick Credit Building Tips</h2>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              <div className="bg-gradient-to-br from-green-50 to-emerald-50 p-4 rounded-lg">
                <h3 className="font-semibold text-gray-900 mb-2">🔄 Autopay Everything</h3>
                <p className="text-sm text-gray-600">
                  Set up automatic payments for all bills. Payment history is 35% of your score!
                </p>
              </div>
              
              <div className="bg-gradient-to-br from-blue-50 to-indigo-50 p-4 rounded-lg">
                <h3 className="font-semibold text-gray-900 mb-2">📉 Lower Utilization</h3>
                <p className="text-sm text-gray-600">
                  Keep credit card balances below 10% of your limit. Pay multiple times per month.
                </p>
              </div>
              
              <div className="bg-gradient-to-br from-purple-50 to-violet-50 p-4 rounded-lg">
                <h3 className="font-semibold text-gray-900 mb-2">🕐 Be Patient</h3>
                <p className="text-sm text-gray-600">
                  Credit building takes time. Good habits practiced consistently yield the best results.
                </p>
              </div>
              
              <div className="bg-gradient-to-br from-orange-50 to-red-50 p-4 rounded-lg">
                <h3 className="font-semibold text-gray-900 mb-2">📊 Monitor Regularly</h3>
                <p className="text-sm text-gray-600">
                  Check your credit report monthly for errors. Use free services like Credit Karma.
                </p>
              </div>
              
              <div className="bg-gradient-to-br from-teal-50 to-cyan-50 p-4 rounded-lg">
                <h3 className="font-semibold text-gray-900 mb-2">🎯 Strategic Applications</h3>
                <p className="text-sm text-gray-600">
                  Only apply for credit when you need it. Too many inquiries can hurt your score.
                </p>
              </div>
              
              <div className="bg-gradient-to-br from-pink-50 to-rose-50 p-4 rounded-lg">
                <h3 className="font-semibold text-gray-900 mb-2">🏠 Think Long-term</h3>
                <p className="text-sm text-gray-600">
                  A good credit score saves tens of thousands on mortgages and major purchases.
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
} 