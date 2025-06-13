'use client';

import { TrendingUp } from 'lucide-react';

interface EarningsProgressCardProps {
  currentEarnings: number;
  targetEarnings: number;
}

export default function EarningsProgressCard({
  currentEarnings,
  targetEarnings
}: EarningsProgressCardProps) {
  const percentage = Math.min((currentEarnings / targetEarnings) * 100, 100);
  const remaining = targetEarnings - currentEarnings;

  return (
    <div 
      className="rounded-[20px] p-5 mb-5 shadow-lg"
      style={{
        background: 'linear-gradient(135deg, #8B5CF6, #A855F7)',
        boxShadow: '0 4px 12px rgba(0, 0, 0, 0.15)'
      }}
    >
      <div className="flex justify-between items-center mb-2">
        <h3 className="text-base font-medium text-white/90">Total Earnings Potential</h3>
        <TrendingUp className="h-6 w-6 text-white" />
      </div>
      
      <p className="text-[36px] font-bold text-white mb-4">
        ${targetEarnings.toFixed(2)}
      </p>
      
      <div className="mb-4">
        <div className="h-2 bg-white/30 rounded-full overflow-hidden">
          <div 
            className="h-full bg-emerald-500 rounded-full"
            style={{ width: `${percentage}%` }}
          />
        </div>
      </div>
      
      <div className="flex justify-between mb-3">
        <div className="flex-1">
          <p className="text-sm font-medium text-white/90">
            Earned: ${currentEarnings.toFixed(2)}
          </p>
        </div>
        <div className="flex-1">
          <p className="text-sm font-medium text-white/90">
            Remaining: ${remaining.toFixed(2)}
          </p>
        </div>
      </div>
      
      <p className="text-sm text-white/80 text-center">
        Complete modules to unlock your earnings!
      </p>
    </div>
  );
} 