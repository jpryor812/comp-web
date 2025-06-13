'use client';

import { useState } from 'react';
import { 
  Newspaper, 
  ChevronRight, 
  X, 
  TrendingUp, 
  Clock 
} from 'lucide-react';

interface NewsItem {
  id: string;
  headline: string;
  summary: string;
  content: string;
  timestamp: string;
  category: 'market' | 'crypto' | 'economy' | 'stocks';
  impact: 'high' | 'medium' | 'low';
}

interface AINewsSectionProps {
  className?: string;
}

const AINewsSection: React.FC<AINewsSectionProps> = ({ className }) => {
  const [isExpanded, setIsExpanded] = useState(false);
  
  // Mock news data - in real app this would come from AI news API
  const newsItems: NewsItem[] = [
    {
      id: '1',
      headline: 'Federal Reserve Signals Potential Rate Cut in Q2',
      summary: 'Fed officials hint at possible rate reduction amid cooling inflation...',
      content: 'Federal Reserve officials indicated today that they may consider cutting interest rates in the second quarter of 2024, citing cooling inflation trends and economic stability concerns. The announcement comes after three consecutive months of declining inflation rates, with core CPI falling to 3.2% in the latest reading.\n\nFed Chair Jerome Powell stated during the press conference that "economic conditions are evolving in a way that suggests our monetary policy stance may need adjustment." This marks a significant shift from the hawkish tone maintained throughout 2023.\n\nMarket analysts predict this could lead to:\n• Increased investment in growth stocks\n• Rising bond prices\n• Potential dollar weakening\n• Boost to real estate markets\n\nThe decision will ultimately depend on upcoming employment data and Q1 GDP figures, which are expected to be released next month.',
      timestamp: '2 hours ago',
      category: 'economy',
      impact: 'high'
    },
    {
      id: '2',
      headline: 'Tech Stocks Rally on AI Revenue Surge',
      summary: 'Major tech companies report record AI-driven earnings...',
      content: 'Technology stocks experienced their largest single-day gain in six months following exceptional quarterly earnings driven by artificial intelligence revenue streams. Leading companies including Microsoft, Google, and NVIDIA reported AI-related revenue growth exceeding 40% year-over-year.\n\nKey highlights include:\n• Microsoft\'s AI services revenue up 45%\n• Google Cloud AI products growing 60%\n• NVIDIA data center revenue hits record $18.4B\n\nThe surge reflects accelerating enterprise adoption of AI technologies across industries. Investment firm Goldman Sachs raised price targets on major tech stocks, citing "sustainable AI monetization trends."\n\nSector rotation into technology is expected to continue as more companies demonstrate profitable AI implementations.',
      timestamp: '4 hours ago',
      category: 'stocks',
      impact: 'high'
    },
    {
      id: '3',
      headline: 'Bitcoin ETFs See Record Inflows This Week',
      summary: 'Institutional demand drives cryptocurrency ETF growth...',
      content: 'Bitcoin exchange-traded funds recorded their highest weekly inflows since launch, with over $2.1 billion in new investments. The surge follows increased institutional adoption and clearer regulatory frameworks from the SEC.\n\nBlackRock\'s IBIT led the inflows with $800 million, while Fidelity\'s FBTC added $650 million. This institutional interest is driving Bitcoin prices toward new yearly highs.\n\nAnalysts attribute the growth to:\n• Corporate treasury allocation increases\n• Pension fund approvals\n• Retail investor FOMO\n• Improved market infrastructure\n\nThe momentum suggests sustained institutional cryptocurrency adoption beyond speculative trading.',
      timestamp: '6 hours ago',
      category: 'crypto',
      impact: 'medium'
    },
    {
      id: '4',
      headline: 'Oil Prices Drop on Strategic Reserve Release',
      summary: 'Energy markets react to government intervention...',
      content: 'Crude oil prices fell 3.2% in early trading following the Department of Energy\'s announcement of a 30 million barrel strategic petroleum reserve release. The move aims to stabilize energy costs amid geopolitical tensions.\n\nWTI crude dropped to $78.45 per barrel, while Brent crude declined to $82.10. Energy sector stocks followed suit, with major oil companies experiencing 2-4% declines.\n\nThe release schedule spans three months and represents the largest non-emergency SPR deployment since 2022. Market participants are monitoring for potential OPEC+ production responses.\n\nEnergy analysts suggest this could provide temporary price relief but long-term fundamentals remain tight due to limited spare capacity globally.',
      timestamp: '8 hours ago',
      category: 'market',
      impact: 'medium'
    }
  ];

  const topNewsItem = newsItems[0];

  const getCategoryColor = (category: string) => {
    switch (category) {
      case 'market': return 'text-emerald-600';
      case 'crypto': return 'text-amber-500';
      case 'economy': return 'text-purple-600';
      case 'stocks': return 'text-blue-500';
      default: return 'text-gray-500';
    }
  };

  const getCategoryBgColor = (category: string) => {
    switch (category) {
      case 'market': return 'bg-emerald-50';
      case 'crypto': return 'bg-amber-50';
      case 'economy': return 'bg-purple-50';
      case 'stocks': return 'bg-blue-50';
      default: return 'bg-gray-50';
    }
  };

  const getImpactIcon = (impact: string) => {
    switch (impact) {
      case 'high': return '🔴';
      case 'medium': return '🟡';
      case 'low': return '🟢';
      default: return '⚪';
    }
  };

  return (
    <>
      <div className={`mb-6 ${className}`}>
        <div className="flex justify-between items-center mb-3">
          <div className="flex items-center">
            <Newspaper className="h-5 w-5 text-purple-600" />
            <h2 className="text-lg font-semibold text-gray-800 ml-2">AI Market News</h2>
          </div>
          <span className="text-xs text-gray-400 font-medium">{topNewsItem.timestamp}</span>
        </div>
        
        <button 
          className="w-full bg-white rounded-2xl p-4 flex items-center shadow-sm border border-gray-100 hover:shadow-md transition-shadow"
          onClick={() => setIsExpanded(true)}
        >
          <div className="flex-1">
            <div className={`inline-block px-2 py-1 rounded-lg ${getCategoryBgColor(topNewsItem.category)} mb-2`}>
              <span className={`text-xs font-semibold tracking-wider ${getCategoryColor(topNewsItem.category)}`}>
                {topNewsItem.category.toUpperCase()}
              </span>
            </div>
            <h3 className="text-base font-semibold text-gray-800 mb-1.5 line-clamp-2">
              {topNewsItem.headline}
            </h3>
            <p className="text-sm text-gray-500 line-clamp-2">
              {topNewsItem.summary}
            </p>
          </div>
          
          <div className="ml-3 p-2">
            <ChevronRight className="h-5 w-5 text-purple-600" />
          </div>
        </button>
      </div>

      {/* Full News Modal */}
      {isExpanded && (
        <div className="fixed inset-0 bg-white z-50">
          <div className="sticky top-0 bg-white border-b border-gray-100 px-5 py-4 flex justify-between items-center">
            <div className="flex items-center">
              <Newspaper className="h-6 w-6 text-purple-600" />
              <h2 className="text-xl font-semibold text-gray-800 ml-2">AI Market News</h2>
            </div>
            <button 
              className="p-2 rounded-full bg-gray-50 hover:bg-gray-100 transition-colors"
              onClick={() => setIsExpanded(false)}
            >
              <X className="h-6 w-6 text-gray-500" />
            </button>
          </div>

          <div className="px-5 py-4 overflow-y-auto max-h-[calc(100vh-64px)]">
            {newsItems.map((item) => (
              <div key={item.id} className="py-5">
                <div className="flex justify-between items-start mb-3">
                  <div className="flex-1">
                    <div className={`inline-block px-2 py-1 rounded-lg ${getCategoryBgColor(item.category)} mb-2`}>
                      <span className={`text-xs font-semibold tracking-wider ${getCategoryColor(item.category)}`}>
                        {item.category.toUpperCase()}
                      </span>
                    </div>
                    <p className="text-xs text-gray-400 font-medium">
                      {getImpactIcon(item.impact)} {item.impact.toUpperCase()} IMPACT
                    </p>
                  </div>
                  <div className="flex items-center">
                    <Clock className="h-3.5 w-3.5 text-gray-400" />
                    <span className="text-xs text-gray-400 ml-1">{item.timestamp}</span>
                  </div>
                </div>
                
                <h3 className="text-lg font-semibold text-gray-800 mb-3 leading-relaxed">
                  {item.headline}
                </h3>
                <div className="text-gray-600 leading-relaxed whitespace-pre-line">
                  {item.content}
                </div>
                
                {item.id !== newsItems[newsItems.length - 1].id && (
                  <div className="h-px bg-gray-100 mt-5" />
                )}
              </div>
            ))}
          </div>
        </div>
      )}
    </>
  );
};

export default AINewsSection; 