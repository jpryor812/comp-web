'use client';

import { useState, useEffect } from 'react';
import { Calculator, TrendingUp, DollarSign, Clock, Percent, Coffee, ShoppingBag, Utensils } from 'lucide-react';

interface InvestmentEncouragementProps {
  currentContribution: number;
  contributionFrequency: 'monthly' | 'annual';
  annualReturn: number;
  years: number;
}

interface LineChartProps {
  chartData: Array<{
    year: number;
    value: number;
    contributions: number;
    growth: number;
  }>;
  maxValue: number;
}

function LineChart({ chartData, maxValue }: LineChartProps) {
  const formatCurrency = (amount: number) => {
    if (amount >= 1000000) return `$${(amount / 1000000).toFixed(1)}M`;
    if (amount >= 1000) return `$${(amount / 1000).toFixed(0)}k`;
    return `$${amount.toFixed(0)}`;
  };

  const startingAge = 15; // Assume user starts investing at 15
  const currentYear = new Date().getFullYear();
  
  // Define life milestones with fun Gen Z language
  const milestones = [
    { age: 22, emoji: "🎓", title: "College Grad", description: "Finessing post-grad life", color: "#f59e0b" },
    { age: 30, emoji: "🏠", title: "First Home", description: "House deposit secured", color: "#06b6d4" },
    { age: 50, emoji: "👨‍👩‍👧‍👦", title: "Kids' College", description: "Paying it forward", color: "#10b981" },
    { age: 65, emoji: "🏖️", title: "Retirement", description: "Living your best life", color: "#f97316" },
    { age: 80, emoji: "💰", title: "Grandkids Fund", description: "Generational wealth unlocked", color: "#8b5cf6" }
  ];

  // Calculate milestone data points
  const getMilestoneData = () => {
    return milestones.map(milestone => {
      const yearsFromStart = milestone.age - startingAge;
      const dataPoint = chartData.find(d => d.year >= yearsFromStart);
      if (dataPoint && yearsFromStart >= 0) {
        return {
          ...milestone,
          year: yearsFromStart,
          value: dataPoint.value,
          x: 60 + ((yearsFromStart / Math.max(...chartData.map(d => d.year))) * 680),
          y: 450 - 60 - ((dataPoint.value / maxValue) * 330)
        };
      }
      return null;
    }).filter((item): item is NonNullable<typeof item> => item !== null);
  };

  const milestoneData = getMilestoneData();
  
  // Create points for the lines
  const createPath = (data: number[], isArea = false) => {
    const width = 800;
    const height = 450;
    const padding = 60;
    
    const points = data.map((value, index) => {
      const x = padding + (index / (data.length - 1)) * (width - 2 * padding);
      const y = height - padding - ((value / maxValue) * (height - 2 * padding));
      return `${x},${y}`;
    });
    
    if (isArea) {
      const areaPoints = [
        `${padding},${height - padding}`,
        ...points,
        `${width - padding},${height - padding}`
      ];
      return `M ${areaPoints.join(' L ')} Z`;
    }
    
    return `M ${points.join(' L ')}`;
  };

  const principalData = chartData.map(d => d.contributions);
  const totalData = chartData.map(d => d.value);

  return (
    <div className="w-full h-[32rem] relative">
      <svg viewBox="0 0 800 500" className="w-full h-full">
        {/* Gradient definitions */}
        <defs>
          <linearGradient id="principalGradient" x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="rgba(59, 130, 246, 0.4)" />
            <stop offset="100%" stopColor="rgba(59, 130, 246, 0.1)" />
          </linearGradient>
          <linearGradient id="returnGradient" x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="rgba(34, 197, 94, 0.4)" />
            <stop offset="100%" stopColor="rgba(34, 197, 94, 0.1)" />
          </linearGradient>
          <filter id="glow" x="-50%" y="-50%" width="200%" height="200%">
            <feGaussianBlur stdDeviation="3" result="coloredBlur"/>
            <feMerge> 
              <feMergeNode in="coloredBlur"/>
              <feMergeNode in="SourceGraphic"/>
            </feMerge>
          </filter>
        </defs>
        
        {/* Grid background */}
        <rect width="800" height="500" fill="rgba(248, 250, 252, 0.5)" />
        
        {/* Y-axis labels */}
        {[0, 0.25, 0.5, 0.75, 1].map((ratio, index) => {
          const value = maxValue * ratio;
          const y = 390 - (ratio * 330) + 60;
          return (
            <text
              key={index}
              x="45"
              y={y + 5}
              className="text-sm fill-gray-600 font-medium"
              textAnchor="end"
            >
              {formatCurrency(value)}
            </text>
          );
        })}
        
        {/* X-axis labels */}
        <text x="60" y="470" className="text-sm fill-gray-600 font-medium" textAnchor="middle">
          {currentYear} (Age {startingAge})
        </text>
        <text x="400" y="470" className="text-sm fill-gray-600 font-medium" textAnchor="middle">
          {currentYear + Math.floor(chartData[chartData.length - 1].year / 2)}
        </text>
        <text x="740" y="470" className="text-sm fill-gray-600 font-medium" textAnchor="middle">
          2090 (Age 80)
        </text>
        
        {/* Investment return area */}
        <path
          d={createPath(totalData, true)}
          fill="url(#returnGradient)"
          stroke="none"
        />
        
        {/* Principal area */}
        <path
          d={createPath(principalData, true)}
          fill="url(#principalGradient)"
          stroke="none"
        />
        
        {/* Investment return line */}
        <path
          d={createPath(totalData)}
          fill="none"
          stroke="#22c55e"
          strokeWidth="4"
          strokeLinecap="round"
          strokeLinejoin="round"
          filter="url(#glow)"
        />
        
        {/* Principal line */}
        <path
          d={createPath(principalData)}
          fill="none"
          stroke="#3b82f6"
          strokeWidth="4"
          strokeLinecap="round"
          strokeLinejoin="round"
          filter="url(#glow)"
        />

        {/* Milestone markers */}
        {milestoneData.map((milestone, index) => (
          <g key={milestone.age}>
            {/* Connecting line to popup */}
            <line
              x1={milestone.x}
              y1={milestone.y - 8}
              x2={milestone.x}
              y2={milestone.y - 75}
              stroke={milestone.color}
              strokeWidth="3"
              strokeDasharray="5,5"
            />
            
            {/* Milestone dot */}
            <circle
              cx={milestone.x}
              cy={milestone.y}
              r="8"
              fill={milestone.color}
              stroke="#ffffff"
              strokeWidth="3"
            />
            
            {/* Permanent popup bubble */}
            <rect
              x={milestone.x - 85}
              y={milestone.y - 125}
              width="170"
              height="50"
              rx="15"
              fill={milestone.color}
              stroke="#ffffff"
              strokeWidth="3"
              className="drop-shadow-xl"
            />
            
            {/* Popup text */}
            <text
              x={milestone.x}
              y={milestone.y - 105}
              className="text-sm font-bold fill-white"
              textAnchor="middle"
            >
              {milestone.emoji} {milestone.title}
            </text>
            <text
              x={milestone.x}
              y={milestone.y - 85}
              className="text-sm fill-white font-semibold"
              textAnchor="middle"
            >
              {formatCurrency(milestone.value)}
            </text>
          </g>
        ))}
      </svg>
    </div>
  );
}

function InvestmentEncouragement({ currentContribution, contributionFrequency, annualReturn, years }: InvestmentEncouragementProps) {
  const [encouragementAmount, setEncouragementAmount] = useState(25);
  
  const calculateAdditionalWealth = (additionalAmount: number) => {
    const rate = annualReturn / 100;
    const periodsPerYear = contributionFrequency === 'monthly' ? 12 : 1;
    const totalPeriods = years * periodsPerYear;
    const periodRate = rate / periodsPerYear;
    
    const additionalMonthlyAmount = contributionFrequency === 'monthly' ? additionalAmount : additionalAmount / 12;
    
    // Future value of additional contributions (annuity)
    const futureValueAdditional = additionalMonthlyAmount * 12 * 
      ((Math.pow(1 + periodRate, totalPeriods) - 1) / periodRate);
    
    return futureValueAdditional;
  };

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    }).format(amount);
  };

  const getComparison = (amount: number) => {
    if (amount <= 15) {
      return {
        text: `Skip one Starbucks coffee per month ☕`,
        icon: Coffee,
        color: 'from-amber-100 to-orange-100'
      };
    } else if (amount <= 30) {
      return {
        text: `Skip two Starbucks visits per month ☕☕`,
        icon: Coffee,
        color: 'from-amber-100 to-orange-100'
      };
    } else if (amount <= 50) {
      return {
        text: `One less lunch out per month 🍕`,
        icon: Utensils,
        color: 'from-red-100 to-pink-100'
      };
    } else if (amount <= 100) {
      return {
        text: `Skip one shopping impulse buy per month 🛍️`,
        icon: ShoppingBag,
        color: 'from-purple-100 to-violet-100'
      };
    } else {
      return {
        text: `Less than your streaming subscriptions 📺`,
        icon: DollarSign,
        color: 'from-blue-100 to-indigo-100'
      };
    }
  };

  const additionalWealth = calculateAdditionalWealth(encouragementAmount);
  const comparison = getComparison(encouragementAmount);
  const IconComponent = comparison.icon;

  return (
    <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-200">
      <div className="text-center mb-6">
        <h2 className="text-2xl font-bold text-gray-900 mb-2">
          How inexpensive is investing more really?
        </h2>
        <p className="text-gray-600">Small changes today = big wealth tomorrow</p>
      </div>

      {/* Interactive Amount Selector */}
      <div className="bg-gray-50 rounded-xl p-6 mb-6">
        <div className="text-center mb-4">
          <div className="text-sm font-medium text-gray-700 mb-3">
            Add just this much per month:
          </div>
          <div className="text-4xl font-bold text-blue-600 mb-4">
            ${encouragementAmount}
          </div>
          
          {/* Slider */}
          <div className="relative max-w-xs mx-auto">
            <input
              type="range"
              min="5"
              max="200"
              step="5"
              value={encouragementAmount}
              onChange={(e) => setEncouragementAmount(parseInt(e.target.value))}
              className="w-full h-3 bg-gradient-to-r from-orange-200 via-blue-300 to-purple-300 rounded-lg appearance-none cursor-pointer slider"
              style={{
                background: `linear-gradient(to right, #fed7aa 0%, #93c5fd ${(encouragementAmount - 5) / 195 * 100}%, #e2e8f0 ${(encouragementAmount - 5) / 195 * 100}%, #e2e8f0 100%)`
              }}
            />
            <div 
              className="absolute w-6 h-6 bg-blue-600 rounded-full border-2 border-white shadow-lg transform -translate-x-1/2 -translate-y-1/2 top-1/2"
              style={{ left: `${(encouragementAmount - 5) / 195 * 100}%` }}
            />
          </div>
          
          <div className="flex justify-between text-xs text-gray-500 mt-2 max-w-xs mx-auto">
            <span>$5</span>
            <span>$200</span>
          </div>
        </div>
      </div>

      {/* Results */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Left side - Monthly cost comparison */}
        <div className={`bg-gradient-to-br ${comparison.color} p-6 rounded-xl text-center`}>
          <div className="flex items-center justify-center mb-4">
            <IconComponent className="h-12 w-12 text-gray-700" />
          </div>
          <div className="text-lg font-semibold text-gray-900 mb-2">
            Your monthly cost
          </div>
          <div className="text-3xl font-bold text-gray-900 mb-3">
            ${encouragementAmount}
          </div>
          <div className="text-sm text-gray-700 font-medium">
            {comparison.text}
          </div>
        </div>

        {/* Right side - Future wealth */}
        <div className="bg-gradient-to-br from-green-100 to-emerald-100 p-6 rounded-xl text-center">
          <div className="flex items-center justify-center mb-4">
            <TrendingUp className="h-12 w-12 text-green-600" />
          </div>
          <div className="text-lg font-semibold text-gray-900 mb-2">
            Extra wealth in {years} years
          </div>
          <div className="text-3xl font-bold text-green-600 mb-3">
            {formatCurrency(additionalWealth)}
          </div>
          <div className="text-sm text-gray-700 font-medium">
            That's {Math.round(additionalWealth / encouragementAmount / 12)}x your monthly sacrifice! 🚀
          </div>
        </div>
      </div>

      {/* Bottom encouragement */}
      <div className="mt-6 text-center">
        <div className="bg-gradient-to-r from-purple-50 to-blue-50 rounded-lg p-4">
          <div className="text-sm text-gray-700">
            💡 <strong>Pro tip:</strong> You probably won't even notice ${encouragementAmount} missing from your budget, 
            but you'll definitely notice {formatCurrency(additionalWealth)} in your investment account!
          </div>
        </div>
      </div>
    </div>
  );
}

export default function WealthCalculatorPage() {
  const [initialAmount, setInitialAmount] = useState<string>('10000');
  const [contributionAmount, setContributionAmount] = useState<string>('500');
  const [contributionFrequency, setContributionFrequency] = useState<'monthly' | 'annual'>('monthly');
  const [annualReturn, setAnnualReturn] = useState<string>('7');
  const [years, setYears] = useState<string>('65');
  const [finalValue, setFinalValue] = useState<number>(0);
  const [totalContributions, setTotalContributions] = useState<number>(0);
  const [totalGrowth, setTotalGrowth] = useState<number>(0);
  const [isLoaded, setIsLoaded] = useState(false);

  useEffect(() => {
    setIsLoaded(true);
    calculateWealth();
  }, [initialAmount, contributionAmount, contributionFrequency, annualReturn, years]);

  const calculateWealth = () => {
    const initial = parseFloat(initialAmount) || 0;
    const contribution = parseFloat(contributionAmount) || 0;
    const rate = (parseFloat(annualReturn) || 0) / 100;
    const timeYears = parseFloat(years) || 0;

    if (timeYears === 0 || rate < 0) {
      setFinalValue(initial);
      setTotalContributions(initial);
      setTotalGrowth(0);
      return;
    }

    // Calculate compound interest with regular contributions
    const periodsPerYear = contributionFrequency === 'monthly' ? 12 : 1;
    const totalPeriods = timeYears * periodsPerYear;
    const periodRate = rate / periodsPerYear;
    
    // Future value of initial amount
    const futureValueInitial = initial * Math.pow(1 + periodRate, totalPeriods);
    
    // Future value of regular contributions (annuity)
    const futureValueContributions = contribution * 
      ((Math.pow(1 + periodRate, totalPeriods) - 1) / periodRate);
    
    const finalAmount = futureValueInitial + futureValueContributions;
    const totalContributionsAmount = initial + (contribution * totalPeriods);
    const totalGrowthAmount = finalAmount - totalContributionsAmount;

    setFinalValue(finalAmount);
    setTotalContributions(totalContributionsAmount);
    setTotalGrowth(totalGrowthAmount);
  };

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    }).format(amount);
  };

  const generateChartData = () => {
    const initial = parseFloat(initialAmount) || 0;
    const contribution = parseFloat(contributionAmount) || 0;
    const rate = (parseFloat(annualReturn) || 0) / 100;
    const timeYears = parseFloat(years) || 0;
    const periodsPerYear = contributionFrequency === 'monthly' ? 12 : 1;
    const periodRate = rate / periodsPerYear;

    const data = [];
    let currentValue = initial;
    let totalContributed = initial;

    for (let year = 0; year <= timeYears; year++) {
      if (year === 0) {
        data.push({
          year,
          value: currentValue,
          contributions: totalContributed,
          growth: 0
        });
        continue;
      }

      // Add contributions for the year and compound
      for (let period = 0; period < periodsPerYear; period++) {
        currentValue = (currentValue + contribution) * (1 + periodRate);
        totalContributed += contribution;
      }

      data.push({
        year,
        value: currentValue,
        contributions: totalContributed,
        growth: currentValue - totalContributed
      });
    }

    return data;
  };

  const chartData = generateChartData();
  const maxValue = Math.max(...chartData.map(d => d.value));

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Hero Section */}
      <div className={`bg-gradient-to-r from-[#6C5CE7] via-[#8B75F2] to-[#A855F7] text-white py-16 px-4 sm:px-6 lg:px-8 transition-all duration-1000 transform relative overflow-hidden ${isLoaded ? 'translate-y-0 opacity-100' : 'translate-y-10 opacity-0'}`}>
        {/* Floating sparkle effects */}
        <div className="absolute inset-0 pointer-events-none">
          <div className="absolute top-20 left-20 text-2xl animate-bounce">💎</div>
          <div className="absolute top-32 right-32 text-xl animate-pulse">⭐</div>
          <div className="absolute bottom-20 left-32 text-lg animate-bounce" style={{ animationDelay: '0.5s' }}>💸</div>
          <div className="absolute bottom-32 right-20 text-xl animate-pulse" style={{ animationDelay: '1s' }}>🚀</div>
        </div>
        <div className="max-w-7xl mx-auto text-center">
          <div className="flex items-center justify-center gap-3 mb-4">
            <Calculator className="h-12 w-12" />
            <h1 className="text-4xl font-bold">Wealth Builder 💸</h1>
          </div>
          <p className="text-xl opacity-90">
            Watch your money grow and hit life milestones 🚀 ✨
          </p>
          
          {/* Quick Stats */}
          <div className="grid grid-cols-3 gap-4 mt-8 max-w-2xl mx-auto">
            <div className="bg-white/10 rounded-xl p-4">
              <div className="text-2xl font-bold">{formatCurrency(finalValue)}</div>
              <div className="text-sm opacity-75">Final Value</div>
            </div>
            <div className="bg-white/10 rounded-xl p-4">
              <div className="text-2xl font-bold">{formatCurrency(totalContributions)}</div>
              <div className="text-sm opacity-75">Total Invested</div>
            </div>
            <div className="bg-white/10 rounded-xl p-4">
              <div className="text-2xl font-bold">{formatCurrency(totalGrowth)}</div>
              <div className="text-sm opacity-75">Growth</div>
            </div>
          </div>
        </div>
      </div>

      {/* Calculator Input Section */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className={`transition-all duration-1000 delay-300 transform ${isLoaded ? 'translate-y-0 opacity-100' : '-translate-y-20 opacity-0'}`}>
          <div className="bg-gray-50 rounded-2xl p-8 shadow-sm border border-gray-200">
            <h2 className="text-xl font-semibold text-gray-900 mb-6 text-center">Investment details</h2>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-6 gap-6">
              {/* Initial Investment */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Initial investment
                </label>
                <input
                  type="text"
                  value={`$${initialAmount}`}
                  onChange={(e) => setInitialAmount(e.target.value.replace('$', '').replace(',', ''))}
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent bg-white"
                  placeholder="$10,000"
                />
              </div>

              {/* Years */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Years of growth
                </label>
                <div className="relative">
                  <input
                    type="number"
                    value={years}
                    onChange={(e) => setYears(e.target.value)}
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent bg-white"
                    placeholder="65"
                    max="65"
                  />
                  <span className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 text-sm">Years</span>
                </div>
              </div>

              {/* Rate of Return */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Annual return
                </label>
                <div className="relative">
                  <input
                    type="text"
                    value={`${annualReturn}%`}
                    onChange={(e) => setAnnualReturn(e.target.value.replace('%', ''))}
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent bg-white"
                    placeholder="7%"
                  />
                </div>
              </div>

              {/* Compound Frequency */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Compound frequency
                </label>
                <select 
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent bg-white appearance-none"
                  defaultValue="annually"
                >
                  <option value="annually">Annually</option>
                  <option value="monthly">Monthly</option>
                  <option value="quarterly">Quarterly</option>
                </select>
              </div>

              {/* Recurring Investment Amount */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Monthly contribution
                </label>
                <input
                  type="text"
                  value={`$${contributionAmount}`}
                  onChange={(e) => setContributionAmount(e.target.value.replace('$', '').replace(',', ''))}
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent bg-white"
                  placeholder="$500"
                />
              </div>

              {/* Recurring Investment Frequency */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Frequency
                </label>
                <div className="flex gap-1">
                  <button
                    onClick={() => setContributionFrequency('monthly')}
                    className={`flex-1 py-3 px-2 rounded-lg font-medium transition-colors border text-sm ${
                      contributionFrequency === 'monthly'
                        ? 'bg-blue-600 text-white border-blue-600'
                        : 'bg-white text-gray-700 border-gray-300 hover:bg-gray-50'
                    }`}
                  >
                    Monthly
                  </button>
                  <button
                    onClick={() => setContributionFrequency('annual')}
                    className={`flex-1 py-3 px-2 rounded-lg font-medium transition-colors border text-sm ${
                      contributionFrequency === 'annual'
                        ? 'bg-blue-600 text-white border-blue-600'
                        : 'bg-white text-gray-700 border-gray-300 hover:bg-gray-50'
                    }`}
                  >
                    Annual
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Results and Chart Section */}
        <div className={`mt-8 transition-all duration-1000 delay-500 transform ${isLoaded ? 'translate-y-0 opacity-100' : 'translate-y-20 opacity-0'}`}>
          <div className="bg-white rounded-2xl p-8 shadow-sm border border-gray-200">
            {/* Total Balance */}
            <div className="text-center mb-8">
              <h3 className="text-lg font-medium text-gray-900 mb-2">Total Balance by 2090</h3>
              <div className="text-4xl font-bold text-green-600">{formatCurrency(finalValue)}</div>
            </div>

            {/* Chart */}
            <div className="relative">
              <LineChart chartData={chartData} maxValue={maxValue} />
            </div>

            {/* Legend */}
            <div className="flex justify-center items-center gap-6 mt-6 text-sm">
              <div className="flex items-center gap-2">
                <div className="w-4 h-4 bg-blue-500 rounded"></div>
                <span className="text-gray-600">Total principal</span>
              </div>
              <div className="flex items-center gap-2">
                <div className="w-4 h-4 bg-green-500 rounded"></div>
                <span className="text-gray-600">Investment return</span>
              </div>
            </div>
          </div>
        </div>

        {/* Fun Contribution Encouragement */}
        <div className={`mt-8 transition-all duration-1000 delay-600 transform ${isLoaded ? 'translate-y-0 opacity-100' : 'translate-y-20 opacity-0'}`}>
          <InvestmentEncouragement 
            currentContribution={parseFloat(contributionAmount) || 0}
            contributionFrequency={contributionFrequency}
            annualReturn={parseFloat(annualReturn) || 7}
            years={parseFloat(years) || 65}
          />
        </div>

        {/* Educational Tips */}
        <div className={`mt-8 transition-all duration-1000 delay-700 transform ${isLoaded ? 'translate-y-0 opacity-100' : 'translate-y-20 opacity-0'}`}>
          <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-200">
            <div className="flex items-center gap-3 mb-6">
              <div className="bg-yellow-100 p-2 rounded-lg">
                <Percent className="h-6 w-6 text-yellow-600" />
              </div>
              <h2 className="text-2xl font-bold text-gray-900">Investment Tips</h2>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div className="bg-gradient-to-br from-blue-50 to-indigo-50 p-4 rounded-lg">
                <h3 className="font-semibold text-gray-900 mb-2">Start Early</h3>
                <p className="text-sm text-gray-600">
                  Time is your greatest asset. Starting early gives compound interest more time to work its magic.
                </p>
              </div>
              <div className="bg-gradient-to-br from-green-50 to-emerald-50 p-4 rounded-lg">
                <h3 className="font-semibold text-gray-900 mb-2">Consistency Matters</h3>
                <p className="text-sm text-gray-600">
                  Regular contributions, even small ones, can lead to significant wealth over time.
                </p>
              </div>
              <div className="bg-gradient-to-br from-purple-50 to-violet-50 p-4 rounded-lg">
                <h3 className="font-semibold text-gray-900 mb-2">Diversify Wisely</h3>
                <p className="text-sm text-gray-600">
                  A diversified portfolio can help manage risk while pursuing long-term growth.
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
} 