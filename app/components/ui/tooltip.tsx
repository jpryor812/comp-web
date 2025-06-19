import { ReactNode } from 'react';

interface TooltipProps {
  children: ReactNode;
  content: string;
}

export function Tooltip({ children, content }: TooltipProps) {
  return (
    <div className="relative group">
      {children}
      <div className="absolute z-10 invisible group-hover:visible opacity-0 group-hover:opacity-100 transition-all duration-300
                    bottom-full left-1/2 transform -translate-x-1/2 mb-2 px-3 py-2
                    bg-gray-900 text-white text-sm rounded-lg shadow-lg
                    max-w-xs whitespace-normal text-center">
        {content}
        {/* Arrow */}
        <div className="absolute top-full left-1/2 transform -translate-x-1/2 -mt-2
                      border-8 border-transparent border-t-gray-900" />
      </div>
    </div>
  );
}