'use client';

import React, { useEffect } from 'react';
import confetti from 'canvas-confetti';

interface BadgeOverlayProps {
  isVisible: boolean;
  onClose: () => void;
}

export default function BadgeOverlay({ isVisible, onClose }: BadgeOverlayProps) {
  useEffect(() => {
    if (isVisible) {
      // Delay confetti to start after badge animation begins
      const confettiTimer = setTimeout(() => {
        confetti({
          particleCount: 200,
          spread: 70,
          origin: { y: 0.6 },
          colors: ['#3B82F6', '#8B5CF6', '#10B981', '#F59E0B', '#EF4444'],
          disableForReducedMotion: true
        });
      }, 600);

      // Auto-hide after 3 seconds
      const hideTimer = setTimeout(() => {
        onClose();
      }, 3600);

      return () => {
        clearTimeout(confettiTimer);
        clearTimeout(hideTimer);
      };
    }
  }, [isVisible, onClose]);

  if (!isVisible) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center">
      {/* Backdrop */}
      <div 
        className="absolute inset-0 backdrop-blur-[1px]"
        onClick={onClose}
        style={{
          animation: 'fadeIn 0.2s ease-out forwards'
        }}
      ></div>
      
      {/* Badge Content */}
      <div className="relative z-10 text-center">
        <div
          className="w-32 h-32 mx-auto mb-4 bg-gradient-to-br from-blue-500 to-purple-600 rounded-full flex items-center justify-center shadow-2xl"
          style={{
            animation: 'badgePopIn 0.6s ease-out forwards',
            willChange: 'transform, opacity',
            transform: 'translate3d(0, 0, 0)'
          }}
        >
          <div className="text-5xl">🧮</div>
        </div>
        <h2 className="text-3xl font-bold text-white bg-black bg-opacity-50 rounded-lg px-4 py-2">
          Mental Math Master!
        </h2>
      </div>
    </div>
  );
} 