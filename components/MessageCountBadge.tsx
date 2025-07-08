"use client";

import { useState, useEffect } from 'react';
import { getUnreadMessageCount } from '@/utils/supabase';

interface MessageCountBadgeProps {
  className?: string;
}

export default function MessageCountBadge({ className = '' }: MessageCountBadgeProps) {
  const [count, setCount] = useState(0);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadUnreadCount();
    
    // Set up polling to check for new messages every 30 seconds
    const interval = setInterval(loadUnreadCount, 30000);
    
    return () => clearInterval(interval);
  }, []);

  const loadUnreadCount = async () => {
    const result = await getUnreadMessageCount();
    if (result.success) {
      setCount(result.count || 0);
    }
    setLoading(false);
  };

  if (loading || count === 0) {
    return null;
  }

  return (
    <span className={`inline-flex items-center justify-center px-2 py-1 text-xs font-bold leading-none text-white bg-red-600 rounded-full ${className}`}>
      {count > 99 ? '99+' : count}
    </span>
  );
} 