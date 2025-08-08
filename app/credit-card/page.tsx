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



function CompCreditBuilderProgram() {
  return (
    <div className="bg-gradient-to-r from-blue-600 to-purple-600 rounded-2xl p-8 text-white shadow-lg">
      <div className="flex items-center gap-3 mb-6">
        <div className="bg-white/20 p-3 rounded-lg">
          <CreditCard className="h-8 w-8 text-white" />
        </div>
        <div>
          <h2 className="text-2xl font-bold">🏦 Comp Credit Builder Program</h2>
          <p className="text-blue-100">Exclusive credit building opportunity for students</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-8">
        <div>
          <h3 className="text-lg font-semibold mb-4">🎯 Program Benefits</h3>
          <div className="space-y-3">
            <div className="flex items-start gap-3">
              <CheckCircle className="h-5 w-5 text-green-300 mt-0.5 flex-shrink-0" />
              <div>
                <div className="font-medium">Low Credit Limit Card</div>
                <div className="text-sm text-blue-100">Start with a manageable $500-$1,000 limit</div>
              </div>
            </div>
            <div className="flex items-start gap-3">
              <CheckCircle className="h-5 w-5 text-green-300 mt-0.5 flex-shrink-0" />
              <div>
                <div className="font-medium">No Credit History Required</div>
                <div className="text-sm text-blue-100">Perfect for students building credit from scratch</div>
              </div>
            </div>
            <div className="flex items-start gap-3">
              <CheckCircle className="h-5 w-5 text-green-300 mt-0.5 flex-shrink-0" />
              <div>
                <div className="font-medium">Employment-Based Approval</div>
                <div className="text-sm text-blue-100">Secure a part-time or summer job to qualify</div>
              </div>
            </div>
            <div className="flex items-start gap-3">
              <CheckCircle className="h-5 w-5 text-green-300 mt-0.5 flex-shrink-0" />
              <div>
                <div className="font-medium">Credit Education Included</div>
                <div className="text-sm text-blue-100">Free resources to help you build credit responsibly</div>
              </div>
            </div>
          </div>
        </div>

        <div>
          <h3 className="text-lg font-semibold mb-4">📋 Eligibility Requirements</h3>
          <div className="space-y-3">
            <div className="flex items-start gap-3">
              <div className="bg-white/20 rounded-full w-6 h-6 flex items-center justify-center text-sm font-bold">1</div>
              <div>
                <div className="font-medium">Current Student Status</div>
                <div className="text-sm text-blue-100">Enrolled in an accredited college or university</div>
              </div>
            </div>
            <div className="flex items-start gap-3">
              <div className="bg-white/20 rounded-full w-6 h-6 flex items-center justify-center text-sm font-bold">2</div>
              <div>
                <div className="font-medium">Part-Time or Summer Job</div>
                <div className="text-sm text-blue-100">Minimum 10 hours per week employment</div>
              </div>
            </div>
            <div className="flex items-start gap-3">
              <div className="bg-white/20 rounded-full w-6 h-6 flex items-center justify-center text-sm font-bold">3</div>
              <div>
                <div className="font-medium">Income Verification</div>
                <div className="text-sm text-blue-100">Proof of employment and income</div>
              </div>
            </div>
            <div className="flex items-start gap-3">
              <div className="bg-white/20 rounded-full w-6 h-6 flex items-center justify-center text-sm font-bold">4</div>
              <div>
                <div className="font-medium">Responsible Credit Use</div>
                <div className="text-sm text-blue-100">Commitment to building good credit habits</div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <button className="bg-white text-blue-600 px-6 py-4 rounded-xl font-semibold hover:bg-gray-50 transition-colors duration-200 flex items-center justify-center gap-2">
          <Shield className="h-5 w-5" />
          Verify Employment Status & Apply for Card
        </button>
        <button className="bg-white/10 text-white border border-white/30 px-6 py-4 rounded-xl font-semibold hover:bg-white/20 transition-colors duration-200 flex items-center justify-center gap-2">
          <TrendingUp className="h-5 w-5" />
          Browse Comp Job Board
        </button>
      </div>

      <div className="mt-6 p-4 bg-white/10 rounded-lg">
        <div className="flex items-center gap-2 mb-2">
          <Info className="h-4 w-4 text-blue-200" />
          <span className="text-sm font-medium text-blue-100">Program Details</span>
        </div>
        <p className="text-sm text-blue-100">
          This program is designed specifically for students who want to build credit while working. 
          The low credit limit helps you learn responsible credit use without the risk of high debt.
        </p>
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
    <div className="min-h-screen ">
      {/* Hero Section */}
        
        <div className="max-w-7xl mx-auto text-center">
          <div className="flex items-center justify-center mt-4 gap-3 mb-4">
            <CreditCard className="h-12 w-12 text-purple-600 " />
            <h1 className="text-3xl md:text-4xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-purple-600 via-blue-500 to-purple-600">
              Credit Score Builder 
            </h1>
          </div>
          <p className="text-xl opacity-90 mb-8">
            Build your credit score and unlock better financial opportunities 🚀
          </p>
        </div>

              <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">

          {/* What is a Credit Score and Why Should You Care? */}
          <div className={`transition-all duration-1000 delay-300 transform ${isLoaded ? 'translate-y-0 opacity-100' : 'translate-y-20 opacity-0'} mb-8`}>
            <div className="bg-white rounded-2xl p-8 shadow-sm border border-gray-200">
              <div className="flex items-center gap-3 mb-6">
                <div className="bg-blue-100 p-3 rounded-lg">
                  <CreditCard className="h-8 w-8 text-blue-600" />
                </div>
                <h2 className="text-3xl font-bold text-gray-900">What is a Credit Score and Why Should You Care?</h2>
              </div>
              
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                <div>
                  <h3 className="text-xl font-semibold text-gray-900 mb-4">📊 What is a Credit Score?</h3>
                  <p className="text-gray-700 mb-4">
                    A credit score is a three-digit number (typically 300-850) that represents your creditworthiness - essentially, 
                    how likely you are to pay back borrowed money. Think of it as your financial report card that lenders use to 
                    decide whether to approve you for loans, credit cards, and other financial products.
                  </p>
                  <p className="text-gray-700 mb-4">
                    Your credit score is calculated based on five main factors: payment history (35%), credit utilization (30%), 
                    length of credit history (15%), credit mix (10%), and new credit inquiries (10%). The higher your score, 
                    the better financial opportunities you'll have access to.
                  </p>
                  <div className="bg-blue-50 p-4 rounded-lg border border-blue-200">
                    <div className="flex items-center gap-2 mb-2">
                      <Info className="h-5 w-5 text-blue-600" />
                      <span className="font-semibold text-blue-900">Quick Fact</span>
                    </div>
                    <p className="text-sm text-blue-800">
                      Most people start with no credit score at all. Building credit from scratch takes time and consistent good habits.
                    </p>
                  </div>
                </div>
                
                <div>
                  <h3 className="text-xl font-semibold text-gray-900 mb-4">💡 Why Should You Care?</h3>
                  <p className="text-gray-700 mb-4">
                    Your credit score affects almost every major financial decision in your life. A good credit score (670+) can save you 
                    tens of thousands of dollars over your lifetime through lower interest rates on loans, better insurance premiums, 
                    and access to premium financial products.
                  </p>
                  <p className="text-gray-700 mb-4">
                    Beyond just money, your credit score can impact where you can live (apartment approvals), what you can drive 
                    (car loan rates), and even your job prospects (many employers check credit for finance-related positions). 
                    Building good credit early gives you a significant advantage in life.
                  </p>
                  <div className="bg-green-50 p-4 rounded-lg border border-green-200">
                    <div className="flex items-center gap-2 mb-2">
                      <CheckCircle className="h-5 w-5 text-green-600" />
                      <span className="font-semibold text-green-900">The Bottom Line</span>
                    </div>
                    <p className="text-sm text-green-800">
                      Starting to build credit at age 15-16 gives you a 6-7 year head start over your peers. 
                      By the time you graduate college, you'll have established credit history and access to the best rates.
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Why Build Your Credit Score Early */}
        <div className={`transition-all duration-1000 delay-1100 transform ${isLoaded ? 'translate-y-0 opacity-100' : 'translate-y-20 opacity-0'} mb-8`}>
          <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-200">

            <div className="overflow-x-auto">
              <table className="w-full border-collapse border border-gray-200 rounded-lg overflow-hidden">
                <thead>
                  <tr className="bg-gray-50">
                    <th className="border border-gray-200 px-4 py-3 text-left font-semibold text-gray-900">Category</th>
                    <th className="border border-gray-200 px-4 py-3 text-left font-semibold text-gray-900">550 Credit Score</th>
                    <th className="border border-gray-200 px-4 py-3 text-left font-semibold text-gray-900">750 Credit Score</th>
                  </tr>
                </thead>
                <tbody>
                  <tr className="hover:bg-gray-50">
                    <td className="border border-gray-200 px-4 py-3 font-medium text-gray-900">Auto Loan (5-year loan)</td>
                    <td className="border border-gray-200 px-4 py-3 text-gray-700">
                      ~15% interest → $23,800 total cost on a $17,000 used car
                    </td>
                    <td className="border border-gray-200 px-4 py-3 text-gray-700">
                      ~4% interest → $18,750 total cost on the same $17,000 car
                    </td>
                  </tr>
                  <tr className="hover:bg-gray-50">
                    <td className="border border-gray-200 px-4 py-3 font-medium text-gray-900">Mortgage (30-year, $300K loan)</td>
                    <td className="border border-gray-200 px-4 py-3 text-gray-700">
                      ~8% interest → ~$660,000 total paid
                    </td>
                    <td className="border border-gray-200 px-4 py-3 text-gray-700">
                      ~6.5% interest → ~$550,000 total paid
                    </td>
                  </tr>
                  <tr className="hover:bg-gray-50">
                    <td className="border border-gray-200 px-4 py-3 font-medium text-gray-900">Credit Card APR</td>
                    <td className="border border-gray-200 px-4 py-3 text-gray-700">
                      ~28% APR on average
                    </td>
                    <td className="border border-gray-200 px-4 py-3 text-gray-700">
                      ~14–20% APR (many 0% offers)
                    </td>
                  </tr>
                  <tr className="hover:bg-gray-50">
                    <td className="border border-gray-200 px-4 py-3 font-medium text-gray-900">Credit Card Rewards</td>
                    <td className="border border-gray-200 px-4 py-3 text-gray-700">
                      Likely none (or annual fees + no rewards)
                    </td>
                    <td className="border border-gray-200 px-4 py-3 text-gray-700">
                      Up to 2–5% cashback, sign-up bonuses, points/miles
                    </td>
                  </tr>
                  <tr className="hover:bg-gray-50">
                    <td className="border border-gray-200 px-4 py-3 font-medium text-gray-900">Car Insurance (monthly)</td>
                    <td className="border border-gray-200 px-4 py-3 text-gray-700">
                      $180–$220/month (high-risk profile)
                    </td>
                    <td className="border border-gray-200 px-4 py-3 text-gray-700">
                      $100–$130/month (low-risk profile)
                    </td>
                  </tr>
                  <tr className="hover:bg-gray-50">
                    <td className="border border-gray-200 px-4 py-3 font-medium text-gray-900">Apartment Rental</td>
                    <td className="border border-gray-200 px-4 py-3 text-gray-700">
                      May require co-signer or 1–2 months' rent as deposit
                    </td>
                    <td className="border border-gray-200 px-4 py-3 text-gray-700">
                      Easily approved with minimal deposit
                    </td>
                  </tr>
                  <tr className="hover:bg-gray-50">
                    <td className="border border-gray-200 px-4 py-3 font-medium text-gray-900">Phone Financing</td>
                    <td className="border border-gray-200 px-4 py-3 text-gray-700">
                      May require $200–$400 upfront + high interest
                    </td>
                    <td className="border border-gray-200 px-4 py-3 text-gray-700">
                      Often $0 down and 0% interest over time
                    </td>
                  </tr>
                  <tr className="hover:bg-gray-50">
                    <td className="border border-gray-200 px-4 py-3 font-medium text-gray-900">Job Screening</td>
                    <td className="border border-gray-200 px-4 py-3 text-gray-700">
                      Red flag in finance-related roles
                    </td>
                    <td className="border border-gray-200 px-4 py-3 text-gray-700">
                      Viewed as responsible & trustworthy
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>

            <div className="mt-6 p-4 bg-gradient-to-r from-purple-50 to-blue-50 rounded-lg border border-purple-200">
              <div className="flex items-center gap-2 mb-2">
                <DollarSign className="h-5 w-5 text-purple-600" />
                <span className="font-semibold text-purple-900">The Bottom Line</span>
              </div>
              <p className="text-sm text-purple-800">
                A good credit score can save you <span className="font-bold">$100,000+</span> over your lifetime through lower interest rates, 
                better insurance rates, and access to premium financial products. Start building credit early to maximize these savings!
              </p>
            </div>
          </div>
        </div>

        {/* Credit Score Factors Weighted Display */}
        <div className={`transition-all duration-1000 delay-1200 transform ${isLoaded ? 'translate-y-0 opacity-100' : 'translate-y-20 opacity-0'}`}>
          <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-200">
            <div className="flex items-center gap-3 mb-6">
              <div className="bg-blue-100 p-2 rounded-lg">
                <Zap className="h-6 w-6 text-blue-600" />
              </div>
              <h2 className="text-2xl font-bold text-gray-900">⚡ Credit Score Factors by Weight</h2>
            </div>

            <div className="space-y-4">
              {/* Payment History - 35% */}
              <div className="relative">
                <div 
                  className="bg-gradient-to-r from-green-300 to-emerald-300 h-20 rounded-lg p-4 text-white flex items-center justify-between"
                  style={{ width: '87.5%' }}
                >
                  <div className="flex items-center gap-3">
                    <div className="text-2xl">🔄</div>
                    <div>
                      <h3 className="font-semibold text-lg">Payment History</h3>
                      <p className="text-sm opacity-90">Set up automatic payments for all bills</p>
                    </div>
                  </div>
                  <div className="text-right">
                    <div className="text-2xl font-bold">35%</div>
                    <div className="text-xs opacity-90">Most Important</div>
                  </div>
                </div>
              </div>

              {/* Credit Utilization - 30% */}
              <div className="relative">
                <div 
                  className="bg-gradient-to-r from-blue-300 to-indigo-300 h-20 rounded-lg p-4 text-white flex items-center justify-between"
                  style={{ width: '75%' }}
                >
                  <div className="flex items-center gap-3">
                    <div className="text-2xl">📉</div>
                    <div>
                      <h3 className="font-semibold text-lg">Credit Utilization</h3>
                      <p className="text-sm opacity-90">Keep balances below 10% of your limit</p>
                    </div>
                  </div>
                  <div className="text-right">
                    <div className="text-2xl font-bold">30%</div>
                    <div className="text-xs opacity-90">Very Important</div>
                  </div>
                </div>
              </div>

              {/* Credit History Length - 15% */}
              <div className="relative">
                <div 
                  className="bg-gradient-to-r from-purple-300 to-violet-300 h-20 rounded-lg p-4 text-white flex items-center justify-between"
                  style={{ width: '52.5%' }}
                >
                  <div className="flex items-center gap-3">
                    <div className="text-2xl">🕐</div>
                    <div>
                      <h3 className="font-semibold text-lg">Credit History Length</h3>
                      <p className="text-sm opacity-90">Keep old accounts open, be patient</p>
                    </div>
                  </div>
                  <div className="text-right">
                    <div className="text-2xl font-bold">15%</div>
                    <div className="text-xs opacity-90">Important</div>
                  </div>
                </div>
              </div>

              {/* Credit Mix - 10% */}
              <div className="relative">
                <div 
                  className="bg-gradient-to-r from-orange-300 to-red-300 h-20 rounded-lg p-4 text-white flex items-center justify-between"
                  style={{ width: '35%' }}
                >
                  <div className="flex items-center gap-3">
                    <div className="text-2xl">🎯</div>
                    <div>
                      <h3 className="font-semibold text-lg">Credit Mix</h3>
                      <p className="text-sm opacity-90">Have a mix of credit cards and loans</p>
                    </div>
                  </div>
                  <div className="text-right">
                    <div className="text-2xl font-bold">10%</div>
                    <div className="text-xs opacity-90">Moderate</div>
                  </div>
                </div>
              </div>

              {/* New Credit Inquiries - 10% */}
              <div className="relative">
                <div 
                  className="bg-gradient-to-r from-teal-300 to-cyan-300 h-20 rounded-lg p-4 text-white flex items-center justify-between"
                  style={{ width: '35%' }}
                >
                  <div className="flex items-center gap-3">
                    <div className="text-2xl">📊</div>
                    <div>
                      <h3 className="font-semibold text-lg">New Credit Inquiries</h3>
                      <p className="text-sm opacity-90">Limit applications, space them out</p>
                    </div>
                  </div>
                  <div className="text-right">
                    <div className="text-2xl font-bold">10%</div>
                    <div className="text-xs opacity-90">Moderate</div>
                  </div>
                </div>
              </div>
            </div>

            <div className="mt-6 p-4 bg-gray-50 rounded-lg">
              <div className="flex items-center gap-2 mb-2">
                <Info className="h-4 w-4 text-gray-600" />
                <span className="font-medium text-gray-900">Understanding Credit Score Weights</span>
              </div>
              <p className="text-sm text-gray-600">
                These percentages represent how much each factor impacts your FICO credit score. 
                Focus on the highest-weighted factors first for maximum impact on your credit score.
              </p>
            </div>
          </div>
        </div>


        {/* Road to 700 */}
        <div className={`transition-all duration-1000 delay-1000 transform ${isLoaded ? 'translate-y-0 opacity-100' : 'translate-y-20 opacity-0'} mb-8`}>
          <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-200">
            <div className="flex items-center gap-3 mb-8">
              <div className="bg-green-100 p-2 rounded-lg">
                <TrendingUp className="h-6 w-6 text-green-600" />
              </div>
              <h2 className="text-2xl font-bold text-gray-900">🛣️ Road to 700: Your Credit Journey</h2>
            </div>

            <div className="relative">
              {/* Road Path */}
              <div className="absolute left-8 top-0 bottom-0 w-1 bg-gradient-to-b from-green-400 via-blue-400 to-purple-400 rounded-full"></div>
              
              {/* Milestone 1: Age 15 */}
              <div className="relative mb-12 ml-16">
                <div className="absolute -left-8 top-4 w-4 h-4 bg-green-500 rounded-full border-4 border-white shadow-lg"></div>
                <div className="bg-gradient-to-r from-green-50 to-emerald-50 p-6 rounded-xl border border-green-200 shadow-sm">
                  <div className="flex items-center gap-3 mb-3">
                    <div className="bg-green-500 text-white p-2 rounded-lg text-sm font-bold">15</div>
                    <div className="text-lg font-semibold text-gray-900">Start Your Journey</div>
                    <div className="ml-auto bg-green-100 px-3 py-1 rounded-full text-sm font-medium text-green-700">600</div>
                  </div>
                  <p className="text-gray-700 mb-3">
                    Get a part-time job, sign up for Comp Credit, and start building your credit foundation.
                  </p>
                  <div className="flex items-center gap-2 text-sm text-green-600">
                    <CheckCircle className="h-4 w-4" />
                    <span>First credit card with low limit</span>
                  </div>
                </div>
              </div>

              {/* Milestone 2: Age 16-17 */}
              <div className="relative mb-12 ml-16">
                <div className="absolute -left-8 top-4 w-4 h-4 bg-blue-500 rounded-full border-4 border-white shadow-lg"></div>
                <div className="bg-gradient-to-r from-blue-50 to-indigo-50 p-6 rounded-xl border border-blue-200 shadow-sm">
                  <div className="flex items-center gap-3 mb-3">
                    <div className="bg-blue-500 text-white p-2 rounded-lg text-sm font-bold">16-17</div>
                    <div className="text-lg font-semibold text-gray-900">Build Good Habits</div>
                    <div className="ml-auto bg-blue-100 px-3 py-1 rounded-full text-sm font-medium text-blue-700">650</div>
                  </div>
                  <p className="text-gray-700 mb-3">
                    Work hard, pay off your balance each month, use your cash back for investing.
                  </p>
                  <div className="flex items-center gap-2 text-sm text-blue-600">
                    <CheckCircle className="h-4 w-4" />
                    <span>Consistent on-time payments</span>
                  </div>
                </div>
              </div>

              {/* Milestone 3: Age 18 */}
              <div className="relative mb-12 ml-16">
                <div className="absolute -left-8 top-4 w-4 h-4 bg-purple-500 rounded-full border-4 border-white shadow-lg"></div>
                <div className="bg-gradient-to-r from-purple-50 to-violet-50 p-6 rounded-xl border border-purple-200 shadow-sm">
                  <div className="flex items-center gap-3 mb-3">
                    <div className="bg-purple-500 text-white p-2 rounded-lg text-sm font-bold">18</div>
                    <div className="text-lg font-semibold text-gray-900">Expand Your Credit</div>
                    <div className="ml-auto bg-purple-100 px-3 py-1 rounded-full text-sm font-medium text-purple-700">670</div>
                  </div>
                  <p className="text-gray-700 mb-3">
                    Apply for a higher limit credit card and keep practicing good spending habits to continue building your score.
                  </p>
                  <div className="flex items-center gap-2 text-sm text-purple-600">
                    <CheckCircle className="h-4 w-4" />
                    <span>Higher credit limits & better terms</span>
                  </div>
                </div>
              </div>

              {/* Milestone 4: Age 22 */}
              <div className="relative ml-16">
                <div className="absolute -left-8 top-4 w-4 h-4 bg-orange-500 rounded-full border-4 border-white shadow-lg"></div>
                <div className="bg-gradient-to-r from-orange-50 to-red-50 p-6 rounded-xl border border-orange-200 shadow-sm">
                  <div className="flex items-center gap-3 mb-3">
                    <div className="bg-orange-500 text-white p-2 rounded-lg text-sm font-bold">22</div>
                    <div className="text-lg font-semibold text-gray-900">Graduate with Strong Credit</div>
                    <div className="ml-auto bg-orange-100 px-3 py-1 rounded-full text-sm font-medium text-orange-700">700</div>
                  </div>
                  <p className="text-gray-700 mb-3">
                    Graduate college with a strong credit score to work towards getting low rates for your next car, house, apartment, and insurance premiums.
                  </p>
                  <div className="flex items-center gap-2 text-sm text-orange-600">
                    <CheckCircle className="h-4 w-4" />
                    <span>Access to best rates & terms</span>
                  </div>
                </div>
              </div>
            </div>

            <div className="mt-8 p-4 bg-gradient-to-r from-green-50 to-blue-50 rounded-lg border border-green-200">
              <div className="flex items-center gap-2 mb-2">
                <Star className="h-5 w-5 text-green-600" />
                <span className="font-semibold text-green-900">Your Advantage</span>
              </div>
              <p className="text-sm text-green-800">
                Starting early gives you a 7-year head start on building credit. By the time you graduate college, 
                you'll have established credit history and be ready for major financial decisions with the best rates available.
              </p>
            </div>
          </div>
        </div>

        {/* Comp Credit Builder Program */}
        <div className={`transition-all duration-1000 delay-1100 transform ${isLoaded ? 'translate-y-0 opacity-100' : 'translate-y-20 opacity-0'} mb-8`}>
          <CompCreditBuilderProgram />
        </div>


      </div>
    </div>
  );
} 