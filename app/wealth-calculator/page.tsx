'use client';

import { useState, useEffect, useMemo } from 'react';
import { Calculator, TrendingUp, DollarSign, Clock, Percent, Coffee, ShoppingBag, Utensils } from 'lucide-react';
import { LineChart as RechartsLine, Line, XAxis, YAxis, CartesianGrid, Tooltip, Area, ComposedChart, ResponsiveContainer, ReferenceLine, ReferenceDot, LabelList } from 'recharts';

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
  currentAge: string;
  years: number;
}

// Define life milestones with fun Gen Z language
const milestones = [
  { age: 22, emoji: "🎓", title: "College Grad", description: "Finessing post-grad life", color: "hsl(25 95% 53%)" },
  { age: 30, emoji: "🏠", title: "First Home", description: "House deposit secured", color: "hsl(217 91% 60%)" },
  { age: 50, emoji: "👨‍👩‍👧‍👦", title: "Kids' College", description: "Paying it forward", color: "hsl(158 64% 52%)" },
  { age: 65, emoji: "🏖️", title: "Retirement", description: "Living your best life", color: "hsl(25 95% 53%)" },
  { age: 80, emoji: "💰", title: "Grandkids Fund", description: "Generational wealth unlocked", color: "hsl(280 100% 70%)" }
];

function LineChart({ chartData, currentAge, years }: LineChartProps) {
  const formatCurrency = (amount: number) => {
    if (amount >= 1000000) return `$${(amount / 1000000).toFixed(1)}M`;
    if (amount >= 1000) return `$${(amount / 1000).toFixed(0)}k`;
    return `$${amount.toFixed(0)}`;
  };

  // Custom tooltip component
  const CustomTooltip = ({ active, payload, label }: any) => {
    if (active && payload && payload.length) {
      const data = payload[0].payload;
      const currentYear = new Date().getFullYear();
      const userCurrentAge = parseInt(currentAge) || 15;
      
      // For "Start Too Late" scenario, calculate age from 2035 (age 25)
      let age;
      if (userCurrentAge === 25) {
        age = 25 + (data.year - 2035);
      } else {
        age = userCurrentAge + (data.year - currentYear);
      }
      
      return (
        <div className="bg-white p-4 rounded-xl border border-gray-200 shadow-lg">
          <p className="font-semibold text-gray-900">{`Year ${label} (Age ${age})`}</p>
          <p className="text-sm text-blue-600">
            Total Principal: ${data.contributions.toLocaleString()}
          </p>
          <p className="text-sm text-green-600">
            Investment Returns: ${data.growth.toLocaleString()}
          </p>
          <p className="font-semibold text-gray-900">
            Total Value: ${data.value.toLocaleString()}
          </p>
        </div>
      );
    }
    return null;
  };

  // Calculate milestone data points with chart positioning
  const getMilestonePositions = () => {
    const currentYear = new Date().getFullYear();
    const userCurrentAge = parseInt(currentAge) || 15;
    
    return milestones.map(milestone => {
      let yearsUntilMilestone;
      let milestoneYear;
      
      // For "Start Too Late" scenario, calculate from 2035 (age 25)
      if (userCurrentAge === 25) {
        yearsUntilMilestone = milestone.age - 25;
        milestoneYear = 2035 + yearsUntilMilestone;
      } else {
        yearsUntilMilestone = milestone.age - userCurrentAge;
        milestoneYear = currentYear + yearsUntilMilestone;
      }
      
      if (yearsUntilMilestone < 0 || yearsUntilMilestone > years) return null;
      
      const dataPoint = chartData.find(d => d.year === milestoneYear);
      if (dataPoint) {
        return {
          ...milestone,
          year: dataPoint.year,
          value: dataPoint.value,
          dataPoint
        };
      }
      return null;
    }).filter((item): item is NonNullable<typeof item> => item !== null);
  };

  const milestonePositions = getMilestonePositions();

  // Custom dot component for milestones
  const MilestoneDot = (props: any) => {
    const { cx, cy, payload } = props;
    const milestone = milestonePositions.find(m => m.year === payload.year);
    
    if (!milestone) {
      // Return transparent dot for non-milestone points
      return <circle cx={cx} cy={cy} r="0" fill="transparent" />;
    }
    
    // Adjust callout position to avoid overlaps and chart boundaries
    const milestoneIndex = milestonePositions.findIndex(m => m.year === payload.year);
    let calloutY = cy - 60;
    let calloutX = cx;
    
    // Check if this is the Grandkids Fund milestone (age 80)
    const isGrandkidsFund = milestone.title === "Grandkids Fund";
    
    if (isGrandkidsFund) {
      // Position Grandkids Fund bubble to the left of the dot
      calloutX = cx - 120;
      calloutY = cy - 20; // Align more horizontally with the dot
    } else {
      // Normal positioning above the dot for all other milestones
      // Stagger heights to avoid overlaps
      if (milestoneIndex % 2 === 0) calloutY -= 20;
      if (milestoneIndex >= 2) calloutY -= 15;
    }
    
    return (
      <g>
        {/* Milestone dot */}
        <circle
          cx={cx}
          cy={cy}
          r="6"
          fill={milestone.color}
          stroke="white"
          strokeWidth="3"
        />
        
        {/* Connecting line to callout */}
        <line
          x1={cx}
          y1={cy}
          x2={isGrandkidsFund ? calloutX + 75 : calloutX}
          y2={isGrandkidsFund ? calloutY + 20 : calloutY + 20}
          stroke={milestone.color}
          strokeWidth="2"
          strokeDasharray="4,4"
          opacity={0.8}
        />
        
        {/* Callout bubble */}
        <rect
          x={calloutX - 75}
          y={calloutY}
          width="150"
          height="40"
          rx="20"
          fill={milestone.color}
          stroke="white"
          strokeWidth="2"
        />
        
        {/* Callout text */}
        <text
          x={calloutX}
          y={calloutY + 15}
          className="text-sm font-bold fill-white"
          textAnchor="middle"
        >
          {milestone.emoji} {milestone.title}
        </text>
        <text
          x={calloutX}
          y={calloutY + 30}
          className="text-sm fill-white font-semibold"
          textAnchor="middle"
        >
          {formatCurrency(milestone.value)}
        </text>
      </g>
    );
  };

  return (
    <div className="h-[28rem] w-full relative">
      <div className="h-[32rem] w-full">
        <ResponsiveContainer width="100%" height="100%">
          <ComposedChart data={chartData} margin={{ top: 20, right: 30, left: 20, bottom: 60 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
            <XAxis 
              dataKey="year" 
              tick={{ fontSize: 12, fill: '#6b7280' }}
              axisLine={{ stroke: '#374151', strokeWidth: 2 }}
              tickLine={false}
              interval="preserveStartEnd"
              tickFormatter={(value, index) => {
                // Show every 10 years: 2030, 2040, 2050, etc.
                if (value % 10 === 0 && value >= 2030) {
                  return value.toString();
                }
                return '';
              }}
            />
            <YAxis 
              tick={{ fontSize: 12, fill: '#6b7280' }}
              tickFormatter={(value) => formatCurrency(value)}
              axisLine={{ stroke: '#374151', strokeWidth: 2 }}
              tickLine={{ stroke: '#6b7280' }}
            />
            <Tooltip content={<CustomTooltip />} />
            
            {/* Principal Area */}
            <Area
              type="monotone"
              dataKey="contributions"
              stackId="1"
              stroke="#3b82f6"
              fill="#3b82f6"
              fillOpacity={0.4}
            />
            
            {/* Investment Returns Area */}
            <Area
              type="monotone"
              dataKey="growth"
              stackId="1"
              stroke="#22c55e"
              fill="#22c55e"
              fillOpacity={0.4}
            />
            
            {/* Total Value Line */}
            <Line
              type="monotone"
              dataKey="value"
              stroke="#22c55e"
              strokeWidth={4}
              dot={<MilestoneDot />}
              activeDot={{ r: 6, fill: '#22c55e', stroke: 'white', strokeWidth: 2 }}
            />
          </ComposedChart>
        </ResponsiveContainer>
      </div>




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
  const [initialAmount, setInitialAmount] = useState<string>('100');
  const [contributionAmount, setContributionAmount] = useState<string>('500');
  const [annualReturn, setAnnualReturn] = useState<string>('9');
  const [currentAge, setCurrentAge] = useState<string>('15');
  const [finalValue, setFinalValue] = useState<number>(0);
  const [totalContributions, setTotalContributions] = useState<number>(0);
  const [totalGrowth, setTotalGrowth] = useState<number>(0);
  const [isLoaded, setIsLoaded] = useState(false);
  const [collegeJobAge, setCollegeJobAge] = useState<number | null>(null);
  const [collegeJobAmount, setCollegeJobAmount] = useState<number>(0);
  const [activeScenario, setActiveScenario] = useState<string | null>(null);

  // Calculate years based on current age (target retirement at 80)
  // For "Start Too Late" scenario, we want age 25 to 80 (55 years)
  const years = activeScenario === 'start-too-late' ? 55 : 80 - (parseInt(currentAge) || 15);
  const contributionFrequency = 'annual'; // Always annual

  // Scenario functions that reset all values
  const setScenario = (scenario: string) => {
    console.log('Setting scenario:', scenario);
    setActiveScenario(scenario);
    
    switch (scenario) {
      case 'summer-job':
        console.log('Setting summer job scenario');
        setInitialAmount('100');
        setContributionAmount('2000');
        setAnnualReturn('9');
        setCurrentAge('15');
        setCollegeJobAge(18);
        setCollegeJobAmount(2000);
        break;
      case 'top-10-percent':
        console.log('Setting top 10% scenario');
        setInitialAmount('100');
        setContributionAmount('500');
        setAnnualReturn('12');
        setCurrentAge('15');
        setCollegeJobAge(null);
        setCollegeJobAmount(0);
        break;
      case 'college-job':
        console.log('Setting college job scenario');
        setInitialAmount('100');
        setContributionAmount('3000');
        setAnnualReturn('9');
        setCurrentAge('15');
        setCollegeJobAge(22);
        setCollegeJobAmount(3000);
        break;
      case 'part-time':
        console.log('Setting part-time scenario');
        setInitialAmount('100');
        setContributionAmount('1100');
        setAnnualReturn('9');
        setCurrentAge('15');
        setCollegeJobAge(16);
        setCollegeJobAmount(1000);
        break;
      case 'scholarship':
        console.log('Setting scholarship scenario');
        setInitialAmount('100');
        setContributionAmount('800');
        setAnnualReturn('9');
        setCurrentAge('15');
        setCollegeJobAge(null);
        setCollegeJobAmount(0);
        break;
      case 'start-too-late':
        console.log('Setting start too late scenario');
        setInitialAmount('100');
        setContributionAmount('500');
        setAnnualReturn('9');
        setCurrentAge('25');
        setCollegeJobAge(null);
        setCollegeJobAmount(0);
        break;
      default:
        console.log('Setting default scenario');
        // Reset to defaults
        setInitialAmount('100');
        setContributionAmount('500');
        setAnnualReturn('9');
        setCurrentAge('15');
        setCollegeJobAge(null);
        setCollegeJobAmount(0);
        setActiveScenario(null);
    }
  };

  useEffect(() => {
    setIsLoaded(true);
    console.log('useEffect triggered with values:', {
      initialAmount,
      contributionAmount,
      annualReturn,
      currentAge,
      collegeJobAge,
      collegeJobAmount,
      activeScenario
    });
    calculateWealth();
  }, [initialAmount, contributionAmount, annualReturn, currentAge, collegeJobAge, collegeJobAmount, activeScenario]);

  const calculateWealth = () => {
    // Use the same calculation method as generateChartData for consistency
    const chartData = generateChartData();
    const finalDataPoint = chartData[chartData.length - 1];
    
    if (finalDataPoint) {
      setFinalValue(finalDataPoint.value);
      setTotalContributions(finalDataPoint.contributions);
      setTotalGrowth(finalDataPoint.value - finalDataPoint.contributions);
    } else {
      setFinalValue(0);
      setTotalContributions(0);
      setTotalGrowth(0);
    }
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
    const timeYears = years;
    const periodsPerYear = 1; // Always annual
    const periodRate = rate / periodsPerYear;
    const currentYear = new Date().getFullYear();
    const userCurrentAge = parseInt(currentAge) || 15;

    // Special handling for "Start Too Late" scenario (age 25)
    // Start timeline in 2035 instead of 2025 to simulate waiting 10 years
    const startYear = userCurrentAge === 25 ? 2035 : currentYear;

    const data = [];
    let currentValue = initial;
    let totalContributed = initial;

    for (let year = 0; year <= timeYears; year++) {
      if (year === 0) {
        data.push({
          year: startYear,
          value: initial,
          contributions: initial,
          growth: 0
        });
        continue;
      }

      // Determine contribution amount for this year
      let yearlyContribution = contribution;
      
      // If college job scenario is active and user has reached that age
      if (collegeJobAge && collegeJobAmount > 0) {
        const ageThisYear = userCurrentAge + year;
        if (ageThisYear >= collegeJobAge) {
          yearlyContribution = collegeJobAmount;
        }
      }

      // Add contributions for the year and compound
      currentValue = (currentValue + yearlyContribution) * (1 + periodRate);
      totalContributed += yearlyContribution;

      data.push({
        year: startYear + year,
        value: currentValue,
        contributions: totalContributed,
        growth: currentValue - totalContributed
      });
    }

    return data;
  };

  const chartData = generateChartData();

  return (
    <div className="min-h-screen bg-gray-50">

      {/* Main Content Section */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
        <div className={`transition-all duration-1000 delay-300 transform ${isLoaded ? 'translate-y-0 opacity-100' : '-translate-y-20 opacity-0'}`}>
          
          {/* Investment Details and Chart Side by Side */}
          <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
            
            {/* Investment Details - Left Side */}
            <div className="lg:col-span-1">
              <div className="bg-gray-50 rounded-2xl p-6 shadow-sm border border-gray-200">
                <h2 className="text-xl font-semibold text-gray-900 mb-3 text-center">Investment details</h2>

                <div className="space-y-4">
                  {/* Initial Investment */}
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Initial investment
                    </label>
                    <input
                      type="text"
                      value={`$${initialAmount}`}
                      onChange={(e) => setInitialAmount(e.target.value.replace('$', '').replace(',', ''))}
                      className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent bg-white"
                      placeholder="$0"
                    />
                  </div>

                  {/* Current Age */}
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Current age
                    </label>
                    <div className="relative">
                      <input
                        type="number"
                        value={currentAge}
                        onChange={(e) => setCurrentAge(e.target.value)}
                        className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent bg-white"
                        placeholder="15"
                        min="1"
                        max="100"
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
                        className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent bg-white"
                        placeholder="7%"
                      />
                    </div>
                  </div>

                  {/* Annual Contribution */}
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Annual contribution
                    </label>
                    <input
                      type="text"
                      value={`$${contributionAmount}`}
                      onChange={(e) => setContributionAmount(e.target.value.replace('$', '').replace(',', ''))}
                      className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent bg-white"
                      placeholder="$500"
                    />
                  </div>
                </div>

                {/* Scenario Buttons */}
                <div className="mt-6">
                  <h3 className="text-lg font-semibold text-gray-900 mb-4 text-center">💰 Fun Scenarios</h3>
                  <div className="space-y-3">
                    <button
                      onClick={() => setScenario('top-10-percent')}
                      className={`w-full p-4 rounded-lg font-medium transition-all transform hover:scale-105 ${
                        activeScenario === 'top-10-percent'
                          ? 'bg-gradient-to-r from-purple-600 to-purple-700 text-white shadow-lg'
                          : 'bg-gradient-to-r from-purple-500 to-purple-600 text-white hover:from-purple-600 hover:to-purple-700'
                      }`}
                    >
                      🚀 Top 10% Investor
                    </button>
                    
                    <button
                      onClick={() => setScenario('summer-job')}
                      className={`w-full p-4 rounded-lg font-medium transition-all transform hover:scale-105 ${
                        activeScenario === 'summer-job'
                          ? 'bg-gradient-to-r from-blue-600 to-blue-700 text-white shadow-lg'
                          : 'bg-gradient-to-r from-blue-500 to-blue-600 text-white hover:from-blue-600 hover:to-blue-700'
                      }`}
                    >
                      ☀️ Summer Job Secured
                    </button>
                    
                    <button
                      onClick={() => setScenario('college-job')}
                      className={`w-full p-4 rounded-lg font-medium transition-all transform hover:scale-105 ${
                        activeScenario === 'college-job'
                          ? 'bg-gradient-to-r from-green-600 to-green-700 text-white shadow-lg'
                          : 'bg-gradient-to-r from-green-500 to-green-600 text-white hover:from-green-600 hover:to-green-700'
                      }`}
                    >
                      🎓 Great Job After College
                    </button>
                    
                    <button
                      onClick={() => setScenario('part-time')}
                      className={`w-full p-4 rounded-lg font-medium transition-all transform hover:scale-105 ${
                        activeScenario === 'part-time'
                          ? 'bg-gradient-to-r from-orange-600 to-orange-700 text-white shadow-lg'
                          : 'bg-gradient-to-r from-orange-500 to-orange-600 text-white hover:from-orange-600 hover:to-orange-700'
                      }`}
                    >
                      📈 Invest $50 More/Month
                    </button>
                    
                    <button
                      onClick={() => setScenario('start-too-late')}
                      className={`w-full p-4 rounded-lg font-medium transition-all transform hover:scale-105 ${
                        activeScenario === 'start-too-late'
                          ? 'bg-gradient-to-r from-red-600 to-red-700 text-white shadow-lg'
                          : 'bg-gradient-to-r from-red-500 to-red-600 text-white hover:from-red-600 hover:to-red-700'
                      }`}
                    >
                      ⏰ Start Too Late (Age 25)
                    </button>
                  </div>
                  
                  <div className="text-center mt-4">
                    <button
                      onClick={() => setScenario('default')}
                      className="px-6 py-3 bg-gray-500 text-white rounded-lg font-medium hover:bg-gray-600 transition-colors"
                    >
                      🔄 Reset to Defaults
                    </button>
                  </div>
                </div>
              </div>
            </div>

            {/* Chart Section - Right Side */}
            <div className="lg:col-span-3">
              <div className={`transition-all duration-1000 delay-500 transform ${isLoaded ? 'translate-y-0 opacity-100' : 'translate-y-20 opacity-0'}`}>
          <div className="bg-white rounded-2xl p-8 shadow-sm border border-gray-200">
            {/* Total Balance */}
            <div className="text-center mb-2">
              <h3 className="text-lg font-medium text-gray-900 mb-2">Total Balance by {new Date().getFullYear() + years}</h3>
              <div className="text-4xl font-bold text-green-600">{formatCurrency(finalValue)}</div>
            </div>

            {/* Chart */}
            <div className="relative">
              <LineChart chartData={chartData} currentAge={currentAge} years={years} />
            </div>

            {/* Legend */}
            <div className="flex justify-center items-center gap-6 mt-2 text-sm">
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
          </div>
        </div>

        {/* Fun Contribution Encouragement */}
        <div className={`mt-8 transition-all duration-1000 delay-600 transform ${isLoaded ? 'translate-y-0 opacity-100' : 'translate-y-20 opacity-0'}`}>
          <InvestmentEncouragement 
            currentContribution={parseFloat(contributionAmount) || 0}
            contributionFrequency="annual"
            annualReturn={parseFloat(annualReturn) || 9}
            years={years}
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
    </div>
  );
} 