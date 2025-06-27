'use client';

import { useState, useEffect, useRef } from 'react';
import { MessageCircle, TrendingUp, TrendingDown, Calendar, User, ChevronDown, ChevronUp, Send } from 'lucide-react';

interface Comment {
  id: number;
  author: string;
  text: string;
  date: string;
}

interface Thesis {
  id: number;
  author: {
    name: string;
    avatar: string;
  };
  company: {
    name: string;
    symbol: string;
    currentPrice: number;
    logo: string;
    priceAtPosting: number;
  };
  thesis: {
    title: string;
    summary: string;
    valuationTarget: number;
    isBullish: boolean;
    publishedDate: string;
  };
  comments: Comment[];
}

interface InvestmentThesisCardProps {
  thesis: Thesis;
  userType: 'student' | 'recruiter';
  onAddComment: (thesisId: number, comment: string) => void;
  onMessageStudent: (authorName: string) => void;
  animateNumbers?: boolean;
  onAnimationEnd?: () => void;
}

export function InvestmentThesisCard({ thesis, userType, onAddComment, onMessageStudent, animateNumbers = false, onAnimationEnd }: InvestmentThesisCardProps) {
  const [showComments, setShowComments] = useState(false);
  const [newComment, setNewComment] = useState('');

  const { author, company, thesis: thesisData, comments } = thesis;
  
  const priceDifference = thesisData.valuationTarget - company.currentPrice;
  const priceDifferencePercent = (priceDifference / company.currentPrice) * 100;

  // Calculate progress toward target
  const isBullish = thesisData.isBullish;
  const priceAtPosting = company.priceAtPosting;
  const currentPrice = company.currentPrice;
  const targetPrice = thesisData.valuationTarget;
  let progress = 0;
  if (isBullish) {
    progress = (currentPrice - priceAtPosting) / (targetPrice - priceAtPosting);
  } else {
    progress = (priceAtPosting - currentPrice) / (priceAtPosting - targetPrice);
  }
  // Clamp progress
  progress = Math.max(0, Math.min(progress, 1));
  const percentToTarget = ((currentPrice - priceAtPosting) / Math.abs(targetPrice - priceAtPosting)) * 100;
  const targetHit = (isBullish && currentPrice >= targetPrice) || (!isBullish && currentPrice <= targetPrice);

  // Difficulty calculation
  const targetChange = ((targetPrice - priceAtPosting) / priceAtPosting) * 100;
  let difficulty = 'C';
  if (isBullish) {
    if (targetChange >= 60) difficulty = 'S';
    else if (targetChange >= 40) difficulty = 'A';
    else if (targetChange >= 20) difficulty = 'B';
  } else {
    if (targetChange <= -40) difficulty = 'S';
    else if (targetChange <= -20) difficulty = 'A';
    else if (targetChange <= -10) difficulty = 'B';
  }

  // Animated numbers state
  const [animValues, setAnimValues] = useState<{current: number, percent: number, change: number, done?: boolean} | null>(null);
  const animFrame = useRef<number | null>(null);
  useEffect(() => {
    if (!animateNumbers) return;
    // Animation duration
    const duration = 1500;
    const start = performance.now();
    const fromCurrent = priceAtPosting;
    const toCurrent = targetPrice;
    const fromPercent = 0;
    const toPercent = 100;
    const fromChange = 0;
    const toChange = 100;
    function animate(now: number) {
      const elapsed = now - start;
      const t = Math.min(elapsed / duration, 1);
      // Ease out cubic
      const ease = 1 - Math.pow(1 - t, 3);
      setAnimValues({
        current: fromCurrent + (toCurrent - fromCurrent) * ease,
        percent: fromPercent + (toPercent - fromPercent) * ease,
        change: fromChange + (toChange - fromChange) * ease,
        done: t === 1
      });
      if (t < 1) {
        animFrame.current = requestAnimationFrame(animate);
      } else {
        onAnimationEnd && onAnimationEnd();
      }
    }
    animFrame.current = requestAnimationFrame(animate);
    return () => {
      if (animFrame.current) cancelAnimationFrame(animFrame.current);
    };
  }, [animateNumbers, priceAtPosting, targetPrice, onAnimationEnd]);

  const handleSubmitComment = () => {
    if (newComment.trim()) {
      onAddComment(thesis.id, newComment.trim());
      setNewComment('');
    }
  };

  return (
    <div className={`bg-white rounded-2xl shadow-sm border border-gray-200 overflow-hidden hover:shadow-lg transition-shadow duration-300 ${targetHit ? 'border-4 border-green-400' : ''}`}>
      {/* Accurate Report badge */}
      {targetHit && (
        <div className="absolute top-4 right-4 flex items-center space-x-2 z-10">
          <span className="bg-green-500 text-white px-2 py-1 rounded-full text-xs font-semibold flex items-center">
            <svg className="w-4 h-4 mr-1" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" /></svg>
            Accurate Report
          </span>
        </div>
      )}
      <div className="p-6 border-b border-gray-100">
        <div className="flex items-start justify-between mb-1">
          <div className="flex items-center space-x-3">
            <div className="w-10 h-10 rounded-full bg-gradient-to-br from-purple-400 to-blue-500 flex items-center justify-center">
              <User className="h-5 w-5 text-white" />
            </div>
            <div>
              <h3 className="font-semibold text-gray-900">{author.name}</h3>
              <p className="text-sm text-gray-500">Student Analyst</p>
            </div>
          </div>
          
          {/* Price cards in the same row */}
          <div className="flex items-center space-x-3">
            {/* Price at Posting */}
            <div className="bg-purple-100 rounded-lg p-3 min-w-[120px] text-center">
              <p className="text-xs text-purple-500 uppercase tracking-wide mb-1">Price at Posting</p>
              <p className="text-lg font-bold text-purple-500">${priceAtPosting.toFixed(2)}</p>
            </div>
            {/* Current */}
            <div className={`rounded-lg p-3 min-w-[120px] text-center ${currentPrice > priceAtPosting ? 'bg-green-50' : currentPrice < priceAtPosting ? 'bg-red-50' : 'bg-green-100'}`}>
              <p className="text-xs text-green-700 uppercase tracking-wide mb-1">Current Price</p>
              <div className="flex items-center justify-center mb-1">
                <p className={`text-lg font-bold ${currentPrice > priceAtPosting ? 'text-green-700' : currentPrice < priceAtPosting ? 'text-red-700' : 'text-green-700'}`}>${(animValues ? animValues.current : currentPrice).toFixed(2)}</p>
                {currentPrice > priceAtPosting ? (
                  <TrendingUp className="h-4 w-4 text-green-600 ml-1" />
                ) : currentPrice < priceAtPosting ? (
                  <TrendingDown className="h-4 w-4 text-red-600 ml-1" />
                ) : null}
                <p className={`text-sm font-semibold ml-1 ${currentPrice > priceAtPosting ? 'text-green-600' : currentPrice < priceAtPosting ? 'text-red-600' : 'text-green-700'}`}>{(animValues ? animValues.percent : ((currentPrice - priceAtPosting) / priceAtPosting * 100)).toFixed(1)}%</p>
              </div>
            </div>
            {/* Target */}
            <div className="bg-blue-50 rounded-lg p-3 min-w-[120px] text-center flex items-center justify-between">
              {/* Left: Target label and price */}
              <div className="flex flex-col items-start text-left">
                <p className="text-xs text-blue-700 uppercase tracking-wide">Target Price</p>
                <p className="text-lg font-bold text-blue-700">${targetPrice.toFixed(2)}</p>
              </div>
              {/* Right: Vertical progress bar */}
              <div className="flex flex-col items-center ml-2" style={{height: '48px'}}>
                <div className="relative flex flex-col items-center justify-end h-8 w-3 bg-blue-100 rounded-full overflow-hidden">
                  <div
                    className={
                      `${animValues ? (animValues.done && progress >= 1 ? 'bg-green-500' : 'bg-blue-500 bar-fill-animate') : progress >= 1 ? 'bg-green-500' : progress > 0 ? 'bg-blue-500' : 'bg-gray-300'}`
                    }
                    style={{
                      position: 'absolute',
                      left: 0,
                      bottom: isBullish ? 0 : undefined,
                      top: !isBullish ? 0 : undefined,
                      width: '100%',
                      height: `${animValues ? 100 : Math.abs(progress * 100)}%`,
                      borderRadius: '6px',
                      transition: 'height 0.3s',
                    }}
                  ></div>
                </div>
                <span className="text-xs text-blue-700 mt-1 whitespace-nowrap">{animValues ? (animValues.done && progress >= 1 ? 'Hit!' : '100%') : (progress >= 1 ? 'Hit!' : `${Math.round(progress * 100)}%`)}</span>
              </div>
            </div>
            {/* Difficulty */}
            <div className="bg-gray-50 rounded-lg p-3 min-w-[80px] text-center flex flex-col items-center justify-center ml-2">
              <p className="text-xs text-gray-500 uppercase tracking-wide mb-1">Difficulty</p>
              <span className={`text-lg font-bold ${difficulty === 'S' ? 'text-purple-700' : difficulty === 'A' ? 'text-blue-700' : difficulty === 'B' ? 'text-yellow-600' : 'text-gray-700'}`}>{difficulty}</span>
            </div>
            {/* Targeted Change */}
            <div className="bg-gray-50 rounded-lg p-3 min-w-[100px] text-center flex flex-col items-center justify-center ml-2">
              <p className="text-xs text-gray-500 uppercase tracking-wide mb-1">Targeted Change</p>
              <span className={`text-lg font-bold ${targetChange >= 0 ? 'text-green-700' : 'text-red-700'}`}>{targetChange >= 0 ? '+' : ''}{(animValues ? animValues.change : targetChange).toFixed(1)}%</span>
            </div>
            
            {/* Message button for recruiters */}
            {userType === 'recruiter' && (
              <button
                onClick={() => onMessageStudent(author.name)}
                className="p-2 text-gray-400 hover:text-blue-600 hover:bg-blue-50 rounded-full transition-colors"
                title="Message student about opportunities"
              >
                <MessageCircle className="h-5 w-5" />
              </button>
            )}
          </div>
        </div>

        {/* Company and thesis info */}
        <div className="mb-1">
          <div className="flex items-center justify-between mb-1">
            <div className="flex items-center space-x-2">
              <img 
                src={company.logo} 
                alt={company.name}
                className="w-6 h-6 rounded"
                onError={(e) => {
                  const target = e.target as HTMLImageElement;
                  target.style.display = 'none';
                }}
              />
              <h2 className="text-xl font-bold text-gray-900">{company.name}</h2>
            </div>
            <div className="flex items-center space-x-3">
              <span className="text-sm font-mono text-gray-600">{company.symbol}</span>
              <div className={`px-3 py-1 rounded-full text-xs font-semibold ${
              thesisData.isBullish 
                ? 'bg-green-100 text-green-700' 
                : 'bg-red-100 text-red-700'
            }`}>
              {thesisData.isBullish ? 'BULLISH' : 'BEARISH'}
            </div>
            </div>
          </div>
          <h3 className="text-lg font-semibold text-gray-800 mb-2">{thesisData.title}</h3>
          <p className="text-sm text-gray-700 leading-relaxed mb-2">{thesisData.summary}</p>
          
          {/* Date and sentiment */}
          <div className="flex items-center justify-between">
            <div className="flex items-center text-sm text-gray-500">
              <Calendar className="h-4 w-4 mr-1" />
              {new Date(thesisData.publishedDate).toLocaleDateString()}
            </div>
            <button
              onClick={() => window.open(`/thesis/${thesis.id}`, '_blank')}
              className="px-4 py-1 bg-blue-500 text-white rounded-lg text-sm font-semibold hover:bg-purple-700 transition-colors"
            >
              VIEW REPORT
            </button>
          </div>
        </div>
      </div>

      {/* Comments section */}
      <div className="border-t border-gray-100">
        <button
          onClick={() => setShowComments(!showComments)}
          className="w-full px-6 py-3 flex items-center justify-between text-sm font-medium text-gray-700 hover:bg-gray-50 transition-colors"
        >
          <span>{comments.length} comment{comments.length !== 1 ? 's' : ''}</span>
          {showComments ? <ChevronUp className="h-4 w-4" /> : <ChevronDown className="h-4 w-4" />}
        </button>

        {showComments && (
          <div className="px-6 pb-6">
            {/* Comments list */}
            <div className="space-y-3 mb-4">
              {comments.map((comment) => (
                <div key={comment.id} className="bg-white border border-gray-200 shadow-sm rounded-lg p-2">
                  <div className="flex items-center justify-between mb-1">
                    <span className="text-sm font-medium text-gray-900">{comment.author}</span>
                    <span className="text-xs text-gray-500">{new Date(comment.date).toLocaleDateString()}</span>
                  </div>
                  <p className="text-sm text-gray-700">{comment.text}</p>
                </div>
              ))}
            </div>

            {/* Add comment form */}
            <div className="flex space-x-2">
              <input
                type="text"
                value={newComment}
                onChange={(e) => setNewComment(e.target.value)}
                placeholder="Add a comment..."
                className="flex-1 px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                onKeyPress={(e) => e.key === 'Enter' && handleSubmitComment()}
              />
              <button
                onClick={handleSubmitComment}
                disabled={!newComment.trim()}
                className="px-4 py-2 bg-purple-600 text-white rounded-lg text-sm font-medium hover:bg-purple-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
              >
                <Send className="h-4 w-4" />
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
} 