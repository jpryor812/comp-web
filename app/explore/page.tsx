'use client';

import { useState, useEffect } from 'react';
import { MessageCircle, TrendingUp, TrendingDown, Calendar, User, ChevronUp, ChevronDown } from 'lucide-react';
import { InvestmentThesisCard } from '@/components/InvestmentThesisCard';
import { symbolToDomain } from '@/data/companyDomains';
import { MessagePopupText } from '@/components/MessagePopupText';
import { MessageCountBadge } from '@/components/MessageCountBadge';

// Fake data for investment theses
const fakeTheses = [
  {
    id: 1,
    author: {
      name: 'Sarah Chen',
      avatar: '/profile_picture.jpg'
    },
    company: {
      name: 'Apple Inc.',
      symbol: 'AAPL',
      currentPrice: 160.00,
      priceAtPosting: 160.00,
      logo: 'https://logo.clearbit.com/apple.com'
    },
    thesis: {
      title: 'Apple\'s Services Ecosystem: The Hidden Growth Engine',
      summary: 'Apple\'s services revenue is growing 20% YoY and now represents 25% of total revenue. With 1.2B active devices, the monetization potential is enormous.',
      valuationTarget: 235.00,
      isBullish: true,
      publishedDate: '2025-01-15'
    },
    comments: [
      { id: 1, author: 'Mike Johnson', text: 'Did you price in the risk of Apple having to move their operations out of China? If so, how did that affect your valuation?', date: '2025-01-16' },
      { id: 2, author: 'Selena Chakraborty', text: 'My target price was a little higher at $245. Are you expecting accelerated iPhone sales growth once the OpenAI partnership is in effect?', date: '2025-01-17' }
    ]
  },
  {
    id: 2,
    author: {
      name: 'Alex Rodriguez',
      avatar: '/profile_picture.jpg'
    },
    company: {
      name: 'Tesla Inc.',
      symbol: 'TSLA',
      currentPrice: 222.54,
      priceAtPosting: 242.54,
      logo: 'https://logo.clearbit.com/tesla.com'
    },
    thesis: {
      title: 'Tesla\'s Valuation Bubble: Time to Short',
      summary: 'Tesla trades at 60x P/E while competitors trade at 15x. Market share declining in key markets. Regulatory scrutiny increasing.',
      valuationTarget: 180.00,
      isBullish: false,
      publishedDate: '2024-01-14'
    },
    comments: [
      { id: 3, author: 'David Kim', text: 'Interesting bear case, but what about FSD progress?', date: '2024-01-15' }
    ]
  },
  {
    id: 3,
    author: {
      name: 'Emily Watson',
      avatar: '/profile_picture.jpg'
    },
    company: {
      name: 'Microsoft Corporation',
      symbol: 'MSFT',
      currentPrice: 378.85,
      priceAtPosting: 328.85,
      logo: 'https://logo.clearbit.com/microsoft.com'
    },
    thesis: {
      title: 'Microsoft\'s AI Leadership: Azure\'s Dominance',
      summary: 'Microsoft\'s Azure AI services are capturing 40% market share. OpenAI partnership gives them first-mover advantage in enterprise AI.',
      valuationTarget: 560.00,
      isBullish: true,
      publishedDate: '2024-01-13'
    },
    comments: []
  },
  {
    id: 4,
    author: {
      name: 'James Wilson',
      avatar: '/profile_picture.jpg'
    },
    company: {
      name: 'Netflix Inc.',
      symbol: 'NFLX',
      currentPrice: 445.09,
      priceAtPosting: 415.09,
      logo: 'https://logo.clearbit.com/netflix.com'
    },
    thesis: {
      title: 'Netflix\'s Content Spending Problem',
      summary: 'Content costs rising 15% annually while subscriber growth slows. Password sharing crackdown may not offset declining margins.',
      valuationTarget: 350.00,
      isBullish: false,
      publishedDate: '2024-01-12'
    },
    comments: [
      { id: 4, author: 'Rachel Green', text: 'But their international growth is strong!', date: '2024-01-13' },
      { id: 5, author: 'Tom Brown', text: 'Agreed, content quality has declined recently.', date: '2024-01-14' }
    ]
  },
  {
    id: 5,
    author: {
      name: 'Maria Garcia',
      avatar: '/profile_picture.jpg'
    },
    company: {
      name: 'Apple Inc.',
      symbol: 'AAPL',
      currentPrice: 175.43,
      priceAtPosting: 160.00,
      logo: 'https://logo.clearbit.com/apple.com'
    },
    thesis: {
      title: 'Apple\'s iPhone 15 Pro: Supply Chain Analysis',
      summary: 'Supply chain disruptions resolved. Component costs down 8%. Strong demand in emerging markets driving growth.',
      valuationTarget: 195.00,
      isBullish: true,
      publishedDate: '2024-01-11'
    },
    comments: []
  },
  {
    id: 6,
    author: {
      name: 'David Kim',
      avatar: '/profile_picture.jpg'
    },
    company: {
      name: 'Microsoft Corporation',
      symbol: 'MSFT',
      currentPrice: 378.85,
      priceAtPosting: 368.85,
      logo: 'https://logo.clearbit.com/microsoft.com'
    },
    thesis: {
      title: 'Microsoft\'s Gaming Division: Xbox Game Pass Success',
      summary: 'Game Pass subscriber growth exceeding expectations. Cloud gaming infrastructure investments paying off.',
      valuationTarget: 400.00,
      isBullish: true,
      publishedDate: '2024-01-10'
    },
    comments: []
  }
];

// Helper functions for stats
const getTopCompanies = (theses: typeof fakeTheses) => {
  const companyCounts = theses.reduce((acc, thesis) => {
    acc[thesis.company.symbol] = (acc[thesis.company.symbol] || 0) + 1;
    return acc;
  }, {} as Record<string, number>);
  
  return Object.entries(companyCounts)
    .map(([symbol, count]) => ({
      symbol,
      name: theses.find(t => t.company.symbol === symbol)?.company.name || symbol,
      logo: theses.find(t => t.company.symbol === symbol)?.company.logo || '',
      count
    }))
    .sort((a, b) => b.count - a.count)
    .slice(0, 5);
};

const getRecentCompanies = (theses: typeof fakeTheses) => {
  const uniqueCompanies = theses
    .sort((a, b) => new Date(b.thesis.publishedDate).getTime() - new Date(a.thesis.publishedDate).getTime())
    .reduce((acc, thesis) => {
      if (!acc.find(c => c.symbol === thesis.company.symbol)) {
        acc.push({
          symbol: thesis.company.symbol,
          name: thesis.company.name,
          logo: thesis.company.logo,
          date: thesis.thesis.publishedDate
        });
      }
      return acc;
    }, [] as Array<{symbol: string, name: string, logo: string, date: string}>)
    .slice(0, 5);
  
  return uniqueCompanies;
};

const messageSequence = [
  'new message from JP Morgan',
  'new message from Morgan Stanley',
  'new message from Citibank',
  'new message from Goldman Sachs',
];

export default function ExplorePage() {
  const [theses, setTheses] = useState(fakeTheses);
  const [userType, setUserType] = useState<'student' | 'recruiter'>('student'); // This would come from auth
  const [sortBy, setSortBy] = useState<'date' | 'difficulty' | 'comments'>('date');
  const [sortDirection, setSortDirection] = useState<'asc' | 'desc'>('desc');
  const [search, setSearch] = useState('');
  const [isLoaded, setIsLoaded] = useState(false);
  const [animateNumbers, setAnimateNumbers] = useState(false);
  const [messageCount, setMessageCount] = useState(0);
  const [messageText, setMessageText] = useState<string | null>(null);

  // Trigger animation on mount
  useEffect(() => {
    setIsLoaded(true);
    // Start number animation after entrance animation (1.2s) + pause (0.3s)
    const timer = setTimeout(() => setAnimateNumbers(true), 4000);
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
          setTimeout(nextMessage, 1100);
        } else {
          // End animation after last message
          setTimeout(() => {
            setMessageCount(0);
            setMessageText(null);
          }, 1200);
        }
      }
      nextMessage();
    }, 1500 + 1500); // 1.5s for card + 1.5s for number anim
    return () => {
      setMessageCount(0);
      setMessageText(null);
    };
  }, [animateNumbers]);

  // Helper for difficulty rank
  const getDifficultyRank = (thesis: typeof fakeTheses[0]) => {
    const isBullish = thesis.thesis.isBullish;
    const priceAtPosting = thesis.company.priceAtPosting;
    const targetPrice = thesis.thesis.valuationTarget;
    const targetChange = ((targetPrice - priceAtPosting) / priceAtPosting) * 100;
    let rank = 3; // C
    if (isBullish) {
      if (targetChange >= 60) rank = 0; // S
      else if (targetChange >= 40) rank = 1; // A
      else if (targetChange >= 20) rank = 2; // B
    } else {
      if (targetChange <= -30) rank = 0; // S
      else if (targetChange <= -20) rank = 1; // A
      else if (targetChange <= -10) rank = 2; // B
    }
    return rank;
  };

  // Sort theses
  const sortedTheses = [...theses].sort((a, b) => {
    if (sortBy === 'date') {
      const dateA = new Date(a.thesis.publishedDate).getTime();
      const dateB = new Date(b.thesis.publishedDate).getTime();
      return sortDirection === 'asc' ? dateA - dateB : dateB - dateA;
    } else if (sortBy === 'difficulty') {
      const rankA = getDifficultyRank(a);
      const rankB = getDifficultyRank(b);
      if (rankA !== rankB) return sortDirection === 'asc' ? rankA - rankB : rankB - rankA;
      // tiebreaker: targeted change
      const changeA = Math.abs(((a.thesis.valuationTarget - a.company.priceAtPosting) / a.company.priceAtPosting) * 100);
      const changeB = Math.abs(((b.thesis.valuationTarget - b.company.priceAtPosting) / b.company.priceAtPosting) * 100);
      return sortDirection === 'asc' ? changeA - changeB : changeB - changeA;
    } else if (sortBy === 'comments') {
      const countA = a.comments.length;
      const countB = b.comments.length;
      return sortDirection === 'asc' ? countA - countB : countB - countA;
    }
    return 0;
  });

  // Filter by search
  const filteredTheses = sortedTheses.filter(thesis =>
    thesis.author.name.toLowerCase().includes(search.toLowerCase())
  );

  const handleAddComment = (thesisId: number, comment: string) => {
    setTheses(prev => prev.map(thesis => {
      if (thesis.id === thesisId) {
        return {
          ...thesis,
          comments: [...thesis.comments, {
            id: Math.random(),
            author: 'Current User',
            text: comment,
            date: new Date().toISOString().split('T')[0]
          }]
        };
      }
      return thesis;
    }));
  };

  const handleMessageStudent = (authorName: string) => {
    // This would open a messaging interface
    console.log(`Message ${authorName} about job opportunities`);
  };

  return (
    <div className="min-h-screen flex">
      <MessagePopupText text={messageText} />
      <MessageCountBadge count={messageCount} />
      <div className="flex-1">
        <div className="min-h-screen">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-6 py-4">
            {/* Header */}
            <div className="mb-4">
              <h1 className="text-4xl font-bold text-gray-900 mb-2">
                Investment Thesis Forum
              </h1>
              <p className="text-lg text-gray-600">
                Discover student investment analysis and connect with emerging talent
              </p>
            </div>

            {/* Stats */}
            <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
              {/* Filter Card */}
              <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-200 flex flex-col justify-between">
                <h3 className="font-semibold text-gray-900 mb-1">Filter Theses</h3>
                <div className="mb-1">
                  <label className="block text-xs font-medium text-gray-600 mb-1">Sentiment</label>
                  <select className="w-full border border-gray-300 rounded px-2 py-1 text-sm" onChange={() => {}}>
                    <option value="">All</option>
                    <option value="bullish">Bullish</option>
                    <option value="bearish">Bearish</option>
                  </select>
                </div>
                <div className="mb-1">
                  <label className="block text-xs font-medium text-gray-600 mb-1">Industry</label>
                  <select className="w-full border border-gray-300 rounded px-2 py-1 text-sm" onChange={() => {}}>
                    <option value="">All</option>
                    <option value="tech">Tech</option>
                    <option value="auto">Auto</option>
                    <option value="media">Media</option>
                    {/* Add more industries as needed */}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-medium text-gray-600 mb-1">Company</label>
                  <select className="w-full border border-gray-300 rounded px-2 py-1 text-sm" onChange={() => {}}>
                    <option value="">All</option>
                    {Array.from(new Set(theses.map(t => t.company.symbol))).map(symbol => (
                      <option key={symbol} value={symbol}>{symbol}</option>
                    ))}
                  </select>
                </div>
              </div>

              {/* Sort By Card */}
              <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-200 flex flex-col justify-between">
                <h3 className="font-semibold text-gray-900 mb-1">Sort By</h3>
                <div>
                  <button
                    className={`flex items-center justify-between w-full py-1 px-2 rounded hover:bg-gray-100 ${sortBy === 'date' ? 'font-bold text-blue-700' : 'text-gray-700'}`}
                    onClick={() => {
                      if (sortBy === 'date') setSortDirection(d => d === 'asc' ? 'desc' : 'asc');
                      setSortBy('date');
                    }}
                  >
                    <span>Date</span>
                    {sortBy === 'date' ? (
                      sortDirection === 'asc' ? <ChevronUp className="w-4 h-4 ml-1" /> : <ChevronDown className="w-4 h-4 ml-1" />
                    ) : null}
                  </button>
                  <button
                    className={`flex items-center justify-between w-full py-1 px-2 rounded hover:bg-gray-100 ${sortBy === 'difficulty' ? 'font-bold text-blue-700' : 'text-gray-700'}`}
                    onClick={() => {
                      if (sortBy === 'difficulty') setSortDirection(d => d === 'asc' ? 'desc' : 'asc');
                      setSortBy('difficulty');
                    }}
                  >
                    <span>Difficulty</span>
                    {sortBy === 'difficulty' ? (
                      sortDirection === 'asc' ? <ChevronUp className="w-4 h-4 ml-1" /> : <ChevronDown className="w-4 h-4 ml-1" />
                    ) : null}
                  </button>
                  <button
                    className={`flex items-center justify-between w-full py-1 px-2 rounded hover:bg-gray-100 ${sortBy === 'comments' ? 'font-bold text-blue-700' : 'text-gray-700'}`}
                    onClick={() => {
                      if (sortBy === 'comments') setSortDirection(d => d === 'asc' ? 'desc' : 'asc');
                      setSortBy('comments');
                    }}
                  >
                    <span>Comments</span>
                    {sortBy === 'comments' ? (
                      sortDirection === 'asc' ? <ChevronUp className="w-4 h-4 ml-1" /> : <ChevronDown className="w-4 h-4 ml-1" />
                    ) : null}
                  </button>
                </div>
                {/* Search bar */}
                <div className="mt-4">
                  <input
                    type="text"
                    value={search}
                    onChange={e => setSearch(e.target.value)}
                    placeholder="Search by analyst name..."
                    className="w-full border border-gray-300 rounded px-2 py-1 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>
              </div>

              {/* Top Companies Card */}
              <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-200">
                <div className="mb-3">
                  <div className="flex items-center mb-2">
                    <MessageCircle className="h-6 w-6 text-blue-600 mr-2" />
                    <h3 className="font-semibold text-gray-900">Top Companies</h3>
                  </div>
                  <p className="text-xs text-gray-500">Most analyzed</p>
                </div>
                <div className="space-y-2">
                  {getTopCompanies(theses).map((company, index) => (
                    <div key={company.symbol} className="flex items-center justify-between">
                      <div className="flex items-center space-x-2">
                        <span className="text-xs font-medium text-gray-500">#{index + 1}</span>
                        <img 
                          src={company.logo} 
                          alt={company.name}
                          className="w-4 h-4 rounded"
                          onError={(e) => {
                            const target = e.target as HTMLImageElement;
                            target.style.display = 'none';
                          }}
                        />
                        <span className="text-xs font-medium text-gray-900">{company.symbol}</span>
                      </div>
                      <span className="text-xs text-gray-600">{company.count} theses</span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Recent Coverage Card */}
              <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-200">
                <div className="mb-3">
                  <div className="flex items-center mb-2">
                    <Calendar className="h-6 w-6 text-purple-600 mr-2" />
                    <h3 className="font-semibold text-gray-900">Recent Coverage</h3>
                  </div>
                  <p className="text-xs text-gray-500">Latest companies</p>
                </div>
                <div className="space-y-2">
                  {getRecentCompanies(theses).map((company) => (
                    <div key={company.symbol} className="flex items-center justify-between">
                      <div className="flex items-center space-x-2">
                        <img 
                          src={company.logo} 
                          alt={company.name}
                          className="w-4 h-4 rounded"
                          onError={(e) => {
                            const target = e.target as HTMLImageElement;
                            target.style.display = 'none';
                          }}
                        />
                        <span className="text-xs font-medium text-gray-900">{company.symbol}</span>
                      </div>
                      <span className="text-xs text-gray-500">
                        {new Date(company.date).toLocaleDateString()}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* Theses Grid */}
            <div className="grid grid-cols-1 gap-6">
              {filteredTheses.map((thesis, index) => (
                <div
                  key={thesis.id}
                  className={index === 0 && isLoaded ? 'card-drop-animation' : ''}
                >
                  <InvestmentThesisCard
                    thesis={thesis}
                    userType={userType}
                    onAddComment={handleAddComment}
                    onMessageStudent={handleMessageStudent}
                    animateNumbers={index === 0 && animateNumbers}
                    onAnimationEnd={index === 0 ? () => setAnimateNumbers(false) : undefined}
                  />
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
