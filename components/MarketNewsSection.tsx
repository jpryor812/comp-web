'use client';

import { useState, useEffect } from 'react';
import { TrendingUp, TrendingDown, Clock, Newspaper } from 'lucide-react';

interface MarketSummary {
  id: number;
  date: string;
  summary_type: 'morning' | 'evening';
  content: string;
  created_at: string;
}

export default function MarketNewsSection() {
  const [summaries, setSummaries] = useState<MarketSummary[]>([]);
  const [loading, setLoading] = useState(true);
  const [currentTime, setCurrentTime] = useState(new Date());

  useEffect(() => {
    fetchMarketSummaries();
    
    // Update current time every minute
    const timer = setInterval(() => {
      setCurrentTime(new Date());
    }, 60000);

    return () => clearInterval(timer);
  }, []);

  const fetchMarketSummaries = async () => {
    try {
      const today = new Date().toISOString().split('T')[0];
      const response = await fetch(`/api/market-summaries?date=${today}`);
      const data = await response.json();
      
      if (data.summaries) {
        setSummaries(data.summaries);
      }
    } catch (error) {
      console.error('Error fetching market summaries:', error);
    } finally {
      setLoading(false);
    }
  };

  const getCurrentSummary = (): { summary: MarketSummary | null; isMarketHours: boolean; timeToNext: string } => {
    const now = currentTime;
    const hour = now.getHours();
    const minute = now.getMinutes();
    
    // Market hours: 9:30 AM - 4:00 PM EST (adjust for your timezone)
    const isMarketHours = (hour > 9 || (hour === 9 && minute >= 30)) && hour < 16;
    
    let relevantSummary: MarketSummary | null = null;
    let timeToNext = '';

    if (hour >= 8 && (hour < 16 || (hour === 16 && minute < 30))) {
      // Show morning summary from 8 AM until 4:30 PM
      relevantSummary = summaries.find(s => s.summary_type === 'morning') || null;
      const closeTime = new Date();
      closeTime.setHours(16, 0, 0, 0);
      const timeUntilClose = closeTime.getTime() - now.getTime();
      if (timeUntilClose > 0) {
        const hoursUntilClose = Math.ceil(timeUntilClose / (1000 * 60 * 60));
        timeToNext = `Market closes in ${hoursUntilClose} hours`;
      } else {
        timeToNext = 'Market closed';
      }
    } else {
      // Show evening summary from 4:30 PM onward
      relevantSummary = summaries.find(s => s.summary_type === 'evening') || null;
      const openTime = new Date();
      // If it's past 4:30 PM, show tomorrow's open time
      if (hour > 16 || (hour === 16 && minute >= 30)) {
        openTime.setDate(openTime.getDate() + 1);
      }
      openTime.setHours(9, 30, 0, 0);
      const timeUntilOpen = openTime.getTime() - now.getTime();
      const hoursUntilOpen = Math.ceil(timeUntilOpen / (1000 * 60 * 60));
      timeToNext = `Market opens in ${hoursUntilOpen} hours`;
    }

    return { summary: relevantSummary, isMarketHours, timeToNext };
  };

  const formatContent = (content: string) => {
    // Split content into sections and format with emojis and better styling
    return content.split('\n').map((line, index) => {
      const trimmedLine = line.trim();
      
      if (trimmedLine.startsWith('**') && trimmedLine.endsWith('**')) {
        // Bold headers with emojis and better colored text
        const headerText = trimmedLine.replace(/\*\*/g, '');
        let emoji = '📊';
        let textColor = 'text-slate-700';
        
        // Add specific emojis and colors for different sections
        if (headerText.toLowerCase().includes('headline') || headerText.toLowerCase().includes('recap')) {
          emoji = '📈';
          textColor = 'text-emerald-600';
        } else if (headerText.toLowerCase().includes('watch') || headerText.toLowerCase().includes('outlook')) {
          emoji = '👀';
          textColor = 'text-violet-600';
        } else if (headerText.toLowerCase().includes('sentiment')) {
          emoji = '🎯';
          textColor = 'text-amber-600';
        }
        
        return (
          <h4 key={index} className={`font-bold text-lg ${textColor} flex items-center gap-2 mt-5 mb-3 first:mt-2`}>
            <span className="text-xl">{emoji}</span>
            {headerText}
          </h4>
        );
      } else if (trimmedLine.startsWith('•')) {
        // Enhanced bullet points with better formatting
        const bulletText = trimmedLine.replace(/^•\s*/, '');
        let bulletEmoji = '▸';
        
        // Add specific indicators for different types of content
        if (bulletText.includes('**') || bulletText.includes(':')) {
          bulletEmoji = '🔸';
        }
        
        return (
          <div key={index} className="ml-4 mb-2 flex items-start gap-2">
            <span className="text-blue-500 mt-1 text-sm font-bold">{bulletEmoji}</span>
            <p className="text-gray-700 leading-relaxed flex-1">
              {bulletText.split('**').map((part, i) => 
                i % 2 === 1 ? <strong key={i} className="font-semibold text-gray-900">{part}</strong> : part
              )}
            </p>
          </div>
        );
      } else if (trimmedLine.startsWith('*')) {
        // Regular bullet points
        return (
          <div key={index} className="ml-4 mb-2 flex items-start gap-2">
            <span className="text-gray-400 mt-1">•</span>
            <p className="text-gray-700 leading-relaxed">
              {trimmedLine.replace(/^\*\s*/, '')}
            </p>
          </div>
        );
      } else if (trimmedLine) {
        // Regular paragraphs with enhanced formatting
        return (
          <p key={index} className="text-gray-700 mb-3 leading-relaxed">
            {trimmedLine.split('**').map((part, i) => 
              i % 2 === 1 ? <strong key={i} className="font-semibold text-gray-900">{part}</strong> : part
            )}
          </p>
        );
      }
      return null;
    });
  };

  if (loading) {
    return (
      <section className="mb-12">
        <div className="bg-white rounded-xl p-6 shadow-sm">
          <div className="flex items-center mb-4">
            <div className="animate-pulse flex space-x-4 w-full">
              <div className="rounded-lg bg-gray-200 h-12 w-12"></div>
              <div className="flex-1 space-y-2">
                <div className="h-4 bg-gray-200 rounded w-1/4"></div>
                <div className="h-3 bg-gray-200 rounded w-1/3"></div>
              </div>
            </div>
          </div>
          <div className="space-y-3">
            <div className="h-4 bg-gray-200 rounded w-full"></div>
            <div className="h-4 bg-gray-200 rounded w-3/4"></div>
            <div className="h-4 bg-gray-200 rounded w-5/6"></div>
          </div>
        </div>
      </section>
    );
  }

  const { summary, isMarketHours, timeToNext } = getCurrentSummary();

  if (!summary) {
    return (
      <section className="mb-12">
        <div className="bg-white rounded-xl p-6 shadow-sm">
          <div className="flex items-center mb-4">
            <div className="p-3 bg-blue-100 rounded-lg mr-4">
              <Newspaper className="h-6 w-6 text-blue-600" />
            </div>
            <div>
              <h3 className="font-semibold text-gray-900">Market News</h3>
              <p className="text-sm text-gray-500">Daily market insights powered by AI</p>
            </div>
          </div>
          <div className="text-center py-8">
            <Clock className="h-12 w-12 text-gray-400 mx-auto mb-4" />
            <p className="text-gray-500">Market summary will be available soon</p>
            <p className="text-sm text-gray-400 mt-1">{timeToNext}</p>
          </div>
        </div>
      </section>
    );
  }

  return (
    <section className="mb-12">
      <div className="bg-white rounded-xl p-6 shadow-sm">
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center">
            <div className={`p-3 rounded-lg mr-4 ${
              isMarketHours 
                ? 'bg-green-100' 
                : 'bg-blue-100'
            }`}>
              {isMarketHours ? (
                <TrendingUp className="h-6 w-6 text-green-600" />
              ) : (
                <TrendingDown className="h-6 w-6 text-blue-600" />
              )}
            </div>
            <div>
              <h3 className="font-semibold text-gray-900">
                {summary.summary_type === 'morning' ? 'Market Open Briefing' : 'Market Close Wrap-up'}
              </h3>
              <p className="text-sm text-gray-500">
                {new Date(summary.created_at).toLocaleDateString()} • {timeToNext}
              </p>
            </div>
          </div>
          <div className={`px-3 py-1 rounded-full text-xs font-medium ${
            isMarketHours 
              ? 'bg-green-50 text-green-900' 
              : 'bg-gray-50 text-gray-800'
          }`}>
            {isMarketHours ? 'Market Open' : 'Market Closed'}
          </div>
        </div>

        <div className="prose prose-sm max-w-none">
          {formatContent(summary.content)}
        </div>

        <div className="mt-6 pt-4 border-t border-gray-100">
          <p className="text-xs text-gray-400 flex items-center">
            <Newspaper className="h-3 w-3 mr-1" />
            Powered by Perplexity Sonar with real-time market analysis
          </p>
        </div>
      </div>
    </section>
  );
} 