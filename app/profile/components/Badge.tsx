import { ReactNode } from 'react';
import { Tooltip } from '@/app/components/ui/tooltip';

interface BadgeProps {
  icon: ReactNode;
  name: string;
  description: string;
  variant?: 'gold' | 'silver' | 'bronze' | 'special';
  earned?: boolean;
}

export function Badge({ icon, name, description, variant = 'gold', earned = true }: BadgeProps) {
  const variants = {
    gold: 'from-amber-200 to-yellow-400 border-yellow-600',
    silver: 'from-gray-200 to-gray-400 border-gray-500',
    bronze: 'from-orange-200 to-orange-400 border-orange-600',
    special: 'from-purple-200 to-purple-400 border-purple-600'
  };

  return (
    <Tooltip content={description}>
      <div className={`relative group cursor-help`}>
        {/* Main Badge Circle */}
        <div
          className={`
            w-16 h-16 rounded-full 
            bg-gradient-to-br ${variants[variant]}
            border-2 
            flex items-center justify-center
            shadow-lg
            ${!earned && 'opacity-50 grayscale'}
            transition-all duration-300
            hover:scale-105
            relative
          `}
        >
          <div className="text-2xl">{icon}</div>
          
          {/* Shine Effect */}
          <div className="absolute inset-0 rounded-full bg-gradient-to-tr from-white/0 via-white/30 to-white/0 opacity-0 group-hover:opacity-100 transition-opacity" />
        </div>

        {/* Badge Name */}
        <div className="absolute -bottom-6 left-1/2 transform -translate-x-1/2 w-max">
          <p className="text-xs font-medium text-gray-600 whitespace-nowrap">
            {name}
          </p>
        </div>

        {/* Achievement Status */}
        {earned && (
          <div className="absolute -top-1 -right-1 w-5 h-5 bg-green-500 rounded-full border-2 border-white flex items-center justify-center">
            <svg className="w-3 h-3 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M5 13l4 4L19 7" />
            </svg>
          </div>
        )}
      </div>
    </Tooltip>
  );
}