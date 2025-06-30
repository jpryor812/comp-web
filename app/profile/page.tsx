'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { 
  Settings, 
  Bell, 
  Shield, 
  CreditCard, 
  HelpCircle, 
  LogOut, 
  ChevronRight,
  ChevronLeft,
  User,
  Trophy,
  Target,
  TrendingUp,
  BookOpen,
  Star,
  Edit
} from 'lucide-react';
import { BadgeGrid } from './components/BadgeGrid';
import { BadgeData } from './components/BadgeGrid';
import { Badge } from './components/Badge';
import { MessagePopupText } from '@/components/MessagePopupText';
import { MessageCountBadge } from '@/components/MessageCountBadge';

const TABS = [
  { key: 'applicant', label: 'Applicant Info' },
  { key: 'applications', label: 'Applications' },
  { key: 'settings', label: 'Settings' },
];

const messageSequence = [
  'New message from JP Morgan',
  'New message from Morgan Stanley',
  'New message from Citibank',
  'New message from Goldman Sachs',
  'New message from BlackRock',
  'New message from Capital One',
  'New message from Citadel',
  'New message from D.E. Shaw',
  'New message from Deutsche Bank',
  'New message from Wells Fargo',
  'New message from Charles Schwab',
  'New message from PNC Bank',
];

export default function ProfilePage() {
  const router = useRouter();
  const [pushNotifications, setPushNotifications] = useState(true);
  const [emailNotifications, setEmailNotifications] = useState(false);
  const [biometricAuth, setBiometricAuth] = useState(true);
  const [activeTab, setActiveTab] = useState('applicant');
  const [isLoaded, setIsLoaded] = useState(false);
  const [animateNumbers, setAnimateNumbers] = useState(false);
  const [messageCount, setMessageCount] = useState(0);
  const [messageText, setMessageText] = useState<string | null>(null);

  // Trigger animation on mount
  useEffect(() => {
    setIsLoaded(true);
    // Start number animation after entrance animation (1.2s) + pause (0.3s)
    const timer = setTimeout(() => setAnimateNumbers(true), 5000);
    return () => clearTimeout(timer);
  }, []);

  // After card animation, trigger sidebar message animation
  useEffect(() => {
    if (!animateNumbers) return;
    // Wait for card animation to finish, then 1s pause
    const timer = setTimeout(() => {
      let i = 0;
      function nextMessage() {
        if (i < messageSequence.length) {
          setMessageCount(i + 1);
          setMessageText(messageSequence[i]);
          i++;
          // After the 4th message, flash every 100ms, otherwise use 600ms
          const delay = i >= 4 ? 100 : 600;
          setTimeout(nextMessage, delay);
        } else {
          // End animation after last message
          setTimeout(() => {
            setMessageCount(0);
            setMessageText(null);
          }, 600);
        }
      }
      nextMessage();
    }, 1000 + 1000); // 1.5s for card + 1.5s for number anim
    return () => {
      setMessageCount(0);
      setMessageText(null);
    };
  }, [animateNumbers]);

  // User stats
  const userStats = {
    level: 8,
    totalEarnings: 193,
    completedLessons: 24,
    streakDays: 7,
    rank: 'Advanced Investor'
  };

  // Achievement data
  const achievements = [
    { name: "First Investment", progress: 100, icon: "🚀", completed: true, description: "Purchase a stock and become an official investor!" },
    { name: "Investing Basics", progress: 80, icon: "📚", completed: false, description: "Complete the Investing Fundamentals education module" },
    { name: "Market Pro", progress: 60, icon: "📈", completed: false, description: "Publish five reports on stocks you purchased and sold" },
    { name: "Risk Master", progress: 40, icon: "🛡️", completed: false, description: "Complete the Risk Management education module" },
    { name: "Options Wizard", progress: 20, icon: "✨", completed: false, description: "Successfully execute your first options trade" },
  ];

  const completedAchievements = achievements.filter(a => a.completed).length;

  // Example module data
  const modules = [
    { name: "Chapter 1: What is Investing?", completed: true },
    { name: "Chapter 2: Intro to The Stock Market", completed: true },
    { name: "Chapter 3: Personal Finance", completed: true },
    { name: "Chapter 4: Interpreting Financial Statements", completed: true },
    { name: "Chapter 5: Financial Ratios", completed: true },
    { name: "Chapter 6: Intro to Valuation", completed: false },
    { name: "Chapter 7: Intro to Microeconomics", completed: false },
    { name: "Chapter 8: Intro to Macroeconomics", completed: false },
    { name: "Chapter 9: Stock Valuation", completed: false },
    // ...add more as needed
  ];

  // Example challenge data
  const challenges = [
    { name: "Excel Formulas (Hard)", difficulty: "easy", completed: true },
    { name: "Mental Math Challenge (Medium)", difficulty: "medium", completed: true },
    { name: "Build-a-DCF", difficulty: "hard", completed: false },
    { name: "Market Analysis", difficulty: "medium", completed: false },
    { name: "Financial Ratios (Easy)", difficulty: "hard", completed: true },
  ];

  // Badge data
  const badges: BadgeData[] = [
    {
      icon: "🏆",
      name: "Market Master",
      description: "Beat the S&P500 in a quarter",
      variant: "gold" as const,
      earned: true
    },
    {
      icon: "📈",
      name: "Streak Champion",
      description: "Complete at least one challenge a day for a week",
      variant: "silver" as const,
      earned: true
    },
    {
      icon: "🎯",
      name: "Sharp Shooter",
      description: "Make 5 successful trades with over 20% profit",
      variant: "gold" as const,
      earned: false
    },
    {
      icon: "📚",
      name: "Knowledge Seeker",
      description: "Complete all basic education modules",
      variant: "bronze" as const,
      earned: true
    },
    {
      icon: "⭐",
      name: "Rising Star",
      description: "Featured in the top 10 performers of the month",
      variant: "special" as const,
      earned: false
    },
    {
      icon: "🔥",
      name: "Hot Streak",
      description: "Maintain a winning streak of 10 trades",
      variant: "gold" as const,
      earned: false
    }
  ];

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="relative bg-gradient-to-r from-purple-100 to-blue-100 h-40 rounded-b-3xl flex items-end">
        <div className="absolute left-8 bottom-2 flex items-center">
          <div className="w-24 h-24 rounded-full bg-white border-4 border-purple-200 flex items-center justify-center shadow-lg">
            <User className="w-12 h-12 text-purple-500" />
          </div>
          <div className="ml-6">
            <div className="text-2xl font-bold text-gray-800">Jane Doe</div>
            <div className="text-sm text-gray-500">Lvl. 12</div>
          </div>
        </div>
        <button className="absolute right-8 top-8 bg-purple-600 text-white px-4 py-2 rounded-xl font-semibold shadow hover:bg-purple-700 flex items-center gap-2">
          <Edit className="w-4 h-4" /> Edit Profile
        </button>
      </div>

      {/* Tabs */}
      <div className="mt-4 px-8">
        <div className="flex border-b border-gray-200 mb-6">
          {TABS.map(tab => (
            <button
              key={tab.key}
              className={`px-6 py-3 font-semibold text-lg transition ${
                activeTab === tab.key
                  ? 'border-b-4 border-purple-600 text-purple-700'
                  : 'text-gray-500'
              }`}
              onClick={() => setActiveTab(tab.key)}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {/* Tab Content */}
        {activeTab === 'comp' && (
          <div className="grid grid-cols-2 gap-6">

            {/* Education Modules Completed */}
            <div className="bg-white rounded-2xl p-6 shadow flex flex-col">
              <div className="text-lg font-bold mb-">Education Modules Completed</div>
              <div className="space-y-4">
                <div className="flex items-center justify-between mt-6 mb-2">
                  <span className="text-sm text-gray-700 font-semibold">48/80 Lessons Completed</span>
                  <span className="text-sm text-purple-600 font-bold">60% Complete</span>
                </div>
                <div className="w-full h-3 bg-gray-200 rounded-full mb-6">
                  <div className="h-3 bg-purple-500 rounded-full transition-all duration-300" style={{ width: '60%' }} />
                </div>
              </div>
              <div className="space-y-3">
                {modules.map((mod, idx) => (
                  <div
                    key={idx}
                    className={`relative flex items-center px-6 py-2 rounded-2xl shadow-sm transition
                      ${mod.completed ? 'bg-purple-100' : 'bg-gray-100'}
                    `}
                  >
                    <span className="text-xl mr-4">📖</span>
                    <span className={`font-bold text-md
                      ${mod.completed ? 'text-purple-700' : 'text-gray-400'}
                    `}>
                      {mod.name}
                    </span>
                    {mod.completed && (
                      <span className="absolute top-2 right-4 text-green-600 text-lg font-semibold">✔️</span>
                    )}
                  </div>
                ))}
              </div>
            </div>
            {/* Challenges Completed */}
            <div className="bg-white rounded-2xl p-6 shadow flex flex-col">
              <div className="text-lg font-bold mb-4">Challenges Completed</div>
              <div className="space-y-3">
                {challenges.map((chal, idx) => {
                  let bg = 'bg-gray-100';
                  let text = 'text-gray-400';
                  if (chal.completed) {
                    if (chal.difficulty === 'easy') {
                      bg = 'bg-yellow-100';
                      text = 'text-yellow-800';
                    } else if (chal.difficulty === 'medium') {
                      bg = 'bg-gray-200';
                      text = 'text-gray-700';
                    } else if (chal.difficulty === 'hard') {
                      bg = 'bg-yellow-200';
                      text = 'text-yellow-900';
                    }
                  }
                  return (
                    <div
                      key={idx}
                      className={`relative flex items-center px-6 py-2 rounded-2xl shadow-sm transition ${bg}`}
                    >
                      <span className={`font-bold text-md ${text}`}>{chal.name}</span>
                      {chal.completed && (
                        <svg className="absolute top-2 right-4 h-5 w-5 text-green-500" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" /></svg>
                      )}
                    </div>
                  );
                })}
              </div>
              <div className="flex items-center justify-between mt-6 mb-2">
                <span className="text-sm text-gray-700 font-semibold">
                  {challenges.filter(c => c.completed).length}/{challenges.length} Challenges Completed
                </span>
              </div>
            </div>
            {/* Badges */}
            <div className="bg-white rounded-2xl p-6 shadow col-span-4 md:col-span-4">
              <div className="flex justify-between items-center mb-4">
                <div className="text-lg font-bold">Badges</div>
                <button className="text-purple-600 text-sm font-semibold hover:text-purple-700">See More</button>
              </div>
              <div className="overflow-x-auto pb-6 pt-2 px-4">
                <div className="flex gap-12 min-w-max">
                  {badges.slice(0, 4).map((badge, index) => (
                    <Badge
                      key={index}
                      icon={badge.icon}
                      name={badge.name}
                      description={badge.description}
                      variant={badge.variant}
                      earned={badge.earned}
                    />
                  ))}
                </div>
              </div>
            </div>
                        {/* Competitions */}
            <div className="bg-white rounded-2xl p-6 shadow col-span-2 md:col-span-2">
              <div className="flex justify-between items-center mb-2">
                <div className="text-lg font-bold">Competitions</div>
                <span className="text-xs text-gray-400">Active: 2 • Next: Stock Wars (starts in 3 days)</span>
              </div>
              <div className="text-gray-700">You are currently ranked 5th in "Stock Wars".</div>
            </div>
            {/* Level Progress */}
            <div className="bg-white rounded-2xl p-6 shadow col-span-2 md:col-span-2">
              <div className="flex justify-between items-center mb-2">
                <div className="text-lg font-bold">Level</div>
                <span className="text-sm text-gray-500">Level 8</span>
              </div>
              <div className="w-full h-3 bg-gray-200 rounded-full mt-2">
                <div className="h-3 bg-purple-500 rounded-full" style={{ width: '65%' }} />
              </div>
              <div className="text-xs text-gray-400 mt-1">65% to Level 9</div>
            </div>
          </div>
        )}

        {activeTab === 'applicant' && (
          <div className="bg-white rounded-2xl p-8 shadow flex flex-col gap-8">
            {/* Summary */}
            <div>
              <h2 className="text-xl font-bold mb-2">Summary</h2>
              <p className="text-gray-700">Motivated finance student with a passion for investment analysis, financial modeling, and technology-driven solutions. Seeking opportunities to apply analytical and quantitative skills in a dynamic team environment.</p>
            </div>

            {/* Education */}
            <div>
              <h2 className="text-xl font-bold mb-2">Education</h2>
              <div className="mb-2">
                <div className="flex justify-between items-center">
                  <span className="font-semibold text-gray-900">Carnegie Mellon University</span>
                  <span className="text-gray-500 text-sm">2021 – 2025</span>
                </div>
                <div className="text-gray-700 text-sm italic">B.A. in Economics, Minor in Computer Science</div>
                <ul className="list-disc list-inside text-gray-600 text-sm mt-1">
                  <li>GPA: 3.8/4.0</li>
                  <li>Relevant Coursework: Corporate Finance, Financial Accounting, Data Science</li>
                </ul>
              </div>
            </div>

            {/* Professional Experience */}
            <div>
              <h2 className="text-xl font-bold mb-2">Professional Experience</h2>
              <div className="mb-4">
                <div className="flex justify-between items-center">
                  <span className="font-semibold text-gray-900">Equity Research Intern, Goldman Sachs</span>
                  <span className="text-gray-500 text-sm">Summer 2024</span>
                </div>
                <ul className="list-disc list-inside text-gray-600 text-sm mt-1">
                  <li>Built financial models and performed valuation analysis for S&P 500 companies.</li>
                  <li>Presented investment theses to senior analysts and portfolio managers.</li>
                </ul>
              </div>
              <div>
                <div className="flex justify-between items-center">
                  <span className="font-semibold text-gray-900">Investment Analyst Intern, BlackRock</span>
                  <span className="text-gray-500 text-sm">Summer 2023</span>
                </div>
                <ul className="list-disc list-inside text-gray-600 text-sm mt-1">
                  <li>Assisted in portfolio management and risk analysis for multi-asset funds.</li>
                  <li>Automated Excel reporting processes, reducing manual work by 30%.</li>
                </ul>
              </div>
            </div>

            {/* Projects */}
            <div>
              <h2 className="text-xl font-bold mb-2">Projects</h2>
              <div className="mb-2">
                <div className="flex justify-between items-center">
                  <span className="font-semibold text-gray-900">Stock Screener App</span>
                  <span className="text-gray-500 text-sm">2024</span>
                </div>
                <ul className="list-disc list-inside text-gray-600 text-sm mt-1">
                  <li>Developed a React/Next.js app to filter and analyze stocks using financial ratios.</li>
                  <li>Integrated real-time data from Yahoo Finance API.</li>
                </ul>
              </div>
              <div>
                <div className="flex justify-between items-center">
                  <span className="font-semibold text-gray-900">Portfolio Tracker</span>
                  <span className="text-gray-500 text-sm">2023</span>
                </div>
                <ul className="list-disc list-inside text-gray-600 text-sm mt-1">
                  <li>Built a dashboard to track investment performance and visualize returns.</li>
                </ul>
              </div>
            </div>

            {/* Extracurricular/Volunteering */}
            <div>
              <h2 className="text-xl font-bold mb-2">Extracurricular & Volunteering</h2>
              <div className="mb-2">
                <div className="flex justify-between items-center">
                  <span className="font-semibold text-gray-900">Finance Club, Carnegie Mellon University</span>
                  <span className="text-gray-500 text-sm">2022 – Present</span>
                </div>
                <ul className="list-disc list-inside text-gray-600 text-sm mt-1">
                  <li>Organized weekly workshops on stock analysis and portfolio management.</li>
                </ul>
              </div>
              <div>
                <div className="flex justify-between items-center">
                  <span className="font-semibold text-gray-900">Volunteer, Junior Achievement</span>
                  <span className="text-gray-500 text-sm">2021 – 2022</span>
                </div>
                <ul className="list-disc list-inside text-gray-600 text-sm mt-1">
                  <li>Taught financial literacy to high school students in Pittsburgh.</li>
                </ul>
              </div>
            </div>

            {/* Skills */}
            <div>
              <h2 className="text-xl font-bold mb-2">Skills</h2>
              <ul className="flex flex-wrap gap-2 mt-1">
                <li className="bg-purple-100 text-purple-700 px-3 py-1 rounded-full text-sm font-semibold">Financial Modeling</li>
                <li className="bg-purple-100 text-purple-700 px-3 py-1 rounded-full text-sm font-semibold">Excel</li>
                <li className="bg-purple-100 text-purple-700 px-3 py-1 rounded-full text-sm font-semibold">Python</li>
                <li className="bg-purple-100 text-purple-700 px-3 py-1 rounded-full text-sm font-semibold">Valuation</li>
                <li className="bg-purple-100 text-purple-700 px-3 py-1 rounded-full text-sm font-semibold">Data Analysis</li>
              </ul>
            </div>
            <div>
              <h2 className="text-xl font-bold mb-2">Industries of Interest</h2>
              <ul className="flex flex-wrap gap-2 mt-1">
                <li className="bg-blue-100 text-blue-700 px-3 py-1 rounded-full text-sm font-semibold">Technology</li>
                <li className="bg-blue-100 text-blue-700 px-3 py-1 rounded-full text-sm font-semibold">Healthcare</li>
                <li className="bg-blue-100 text-blue-700 px-3 py-1 rounded-full text-sm font-semibold">Retail</li>
              </ul>
            </div>
            <h2 className="text-xl font-bold mb-1 mt-2">Comp Achievements</h2>
            {/* Chapters */}
            <div className="mb-2">
              <h3 className="text-lg font-semibold text-gray-800 mb-2">Chapters Completed:</h3>
              <div className="ml-4 space-y-2">
                {modules.slice(0, 5).map((mod, idx) => (
                  <div
                    key={idx}
                    className="flex items-center px-4 py-1.5 rounded-xl bg-purple-50 text-purple-700"
                  >
                    <span className="text-sm mr-2">📖</span>
                    <span className="text-sm font-medium">{mod.name}</span>
                    {mod.completed && (
                      <span className="ml-auto text-green-600">✔️</span>
                    )}
                  </div>
                ))}
              </div>
            </div>

            {/* Challenges */}
            <div className="mb-4">
              <h3 className="text-lg font-semibold text-gray-800 mb-2">Challenges Completed:</h3>
              <div className="ml-4 space-y-2">
                {challenges.filter(c => c.completed).map((chal, idx) => (
                  <div
                    key={idx}
                    className={`flex items-center px-4 py-1.5 rounded-xl ${
                      chal.difficulty === 'easy' 
                        ? 'bg-yellow-50 text-yellow-700'
                        : chal.difficulty === 'medium'
                        ? 'bg-gray-50 text-gray-700'
                        : 'bg-orange-50 text-orange-700'
                    }`}
                  >
                    <span className="text-sm mr-2">🏆</span>
                    <span className="text-sm font-medium">{chal.name}</span>
                    <span className="ml-auto text-green-600">✔️</span>
                  </div>
                ))}
              </div>
            </div>

            {/* Competitions */}
            <div className="mb-4">
              <h3 className="text-lg font-semibold text-gray-800 mb-2">Competition Results:</h3>
              <div className="ml-4 space-y-2">
                <div className="flex items-center px-4 py-1.5 rounded-xl bg-blue-50 text-blue-700">
                  <div className="flex flex-col flex-1">
                    <div className="flex items-center">
                      <span className="text-sm mr-2">🏅</span>
                      <span className="text-sm text-blue-500 font-semibold">Comp Quarterly Push (Q1 2025)</span>
                    </div>
                    <ul className="list-disc list-inside text-blue-800 text-sm ml-7 mt-1">
                      <li>8.2% Return</li>
                      <li>Top 10% finisher</li>
                      <li>2,200 participants</li>
                    </ul>
                  </div>
                  <button 
                    className="ml-6 px-3 py-1 text-xs font-semibold bg-blue-100 hover:bg-blue-200 text-blue-700 rounded-lg transition-colors"
                    onClick={() => router.push('/competitions/stock-wars')}
                  >
                    View Standings
                  </button>
                </div>
                <div className="flex items-center px-4 py-1.5 rounded-xl bg-blue-50 text-blue-700">
                  <div className="flex flex-col flex-1">
                    <div className="flex items-center">
                      <span className="text-sm mr-2">🏅</span>
                      <span className="text-sm font-semibold text-blue-500">Comp Annual Competition (2025)</span>
                    </div>
                    <ul className="list-disc list-inside text-blue-800 text-sm ml-7 mt-1">
                      <li>12.5% Return</li>
                      <li>Currently top 5%</li>
                      <li>6,130 participants</li>
                    </ul>
                  </div>
                  <button 
                    className="ml-6 px-3 py-1 text-xs font-semibold bg-blue-100 hover:bg-blue-200 text-blue-700 rounded-lg transition-colors"
                    onClick={() => router.push('/competitions/stock-wars')}
                  >
                    View Standings
                  </button>
                </div>
              </div>
            </div>

            {/* Investment Theses */}
            <div className="mb-4">
              <h3 className="text-lg font-semibold text-gray-800 mb-2">Investment Theses Written:</h3>
              <div className="ml-4 space-y-2">
                {/* Apple Valuation (short) */}
                <div className="flex items-center px-4 py-1.5 rounded-xl bg-green-50 text-green-700">
                  <div className="flex flex-col flex-1">
                    <div className="flex items-center">
                      <span className="text-sm mr-2">📊</span>
                      <span className="text-sm font-semibold text-green-600">Apple Valuation (Short)</span>
                    </div>
                    <ul className="list-disc list-inside text-green-800 text-sm ml-7 mt-1">
                      <li>$250 current price → $200 price target</li>
                      <li>Valuation written on 12/14/2024 </li>
                      <li>Price target reached on 4/4/2025 ✅</li>
                    </ul>
                  </div>
                  <button 
                    className="ml-6 px-3 py-1 text-xs font-semibold bg-green-100 hover:bg-green-200 text-green-700 rounded-lg transition-colors"
                    onClick={() => router.push('/competitions/stock-wars')}
                  >
                    View Report
                  </button>
                </div>
                {/* Uber Valuation (long) */}
                <div className="flex items-center px-4 py-1.5 rounded-xl bg-green-50 text-green-700">
                  <div className="flex flex-col flex-1">
                    <div className="flex items-center">
                      <span className="text-sm mr-2">📊</span>
                      <span className="text-sm font-semibold text-green-600">Uber Valuation (Long)</span>
                    </div>
                    <ul className="list-disc list-inside text-green-800 text-sm ml-7 mt-1">
                      <li>$65 current price → $90 price target</li>
                      <li>Valuation written on 5/24/2024 </li>
                      <li>Price target reached on 5/16/2025 ✅</li>
                    </ul>
                  </div>
                  <button 
                    className="ml-6 px-3 py-1 text-xs font-semibold bg-green-100 hover:bg-green-200 text-green-700 rounded-lg transition-colors"
                    onClick={() => router.push('/competitions/stock-wars')}
                  >
                    View Report
                  </button>
                </div>
                {/* Google Valuation (long) */}
                <div className="flex items-center px-4 py-1.5 rounded-xl bg-green-50 text-green-700">
                  <div className="flex flex-col flex-1">
                    <div className="flex items-center">
                      <span className="text-sm mr-2">📊</span>
                      <span className="text-sm font-semibold text-green-600">Google Valuation (Long)</span>
                    </div>
                    <ul className="list-disc list-inside text-green-800 text-sm ml-7 mt-1">
                      <li>$154 current price → $200 price target</li>
                      <li>Valuation written on 4/22/2025 </li>
                      <li>Price target reached on ⏳</li>
                    </ul>
                  </div>
                  <button 
                    className="ml-6 px-3 py-1 text-xs font-semibold bg-green-100 hover:bg-green-200 text-green-700 rounded-lg transition-colors"
                    onClick={() => router.push('/competitions/stock-wars')}
                  >
                    View Report
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}

        {activeTab === 'applications' && (
          <div className="grid grid-cols-1 gap-6">
            {/* Jobs Applied For */}
            <div className="bg-white rounded-2xl p-6 shadow">
              <div className="text-lg font-bold mb-2">Jobs Applied For</div>
              <ul className="space-y-2">
                <li className="flex justify-between items-center">
                  <span>Investment Analyst Intern @ BlackRock</span>
                  <span className="text-xs text-green-600">Interview</span>
                </li>
                <li className="flex justify-between items-center">
                  <span>Equity Research Intern @ Goldman Sachs</span>
                  <span className="text-xs text-yellow-600">Message Sent</span>
                </li>
                <li className="flex justify-between items-center">
                  <span>Private Markets Analyst @ NYSIF</span>
                  <span className="text-xs text-gray-400">No Response</span>
                </li>
              </ul>
            </div>
          </div>
        )}

        {activeTab === 'settings' && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Preferences */}
            <div className="bg-white rounded-2xl p-6 shadow">
              <div className="text-lg font-bold mb-2">Preferences</div>
              <div className="text-gray-700">Notification, theme, and privacy settings here.</div>
            </div>
            {/* Account */}
            <div className="bg-white rounded-2xl p-6 shadow">
              <div className="text-lg font-bold mb-2">Account</div>
              <div className="text-gray-700">Change password, email, and manage account.</div>
            </div>
          </div>
        )}
      </div>

      {/* Message Animation Components */}
      <MessageCountBadge count={messageCount} />
      <MessagePopupText text={messageText} />
    </div>
  );
} 