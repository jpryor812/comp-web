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
          particleCount: 200, // Further reduced for better performance
          spread: 70,
          origin: { y: 0.6 },
          colors: ['#ff6b6b', '#4ecdc4', '#45b7d1', '#96ceb4', '#feca57'],
          disableForReducedMotion: true // Respect user preferences
        });
      }, 600); // Start confetti 200ms after badge appears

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
      {/* Backdrop with minimal blur for performance */}
      <div 
        className="absolute inset-0 backdrop-blur-[1px]"
        onClick={onClose}
        style={{
          animation: 'fadeIn 0.2s ease-out forwards'
        }}
      ></div>
      
      {/* Badge Image with simplified animation */}
      <div className="relative z-10">
        <img
          src="/fin-ratio-easy-final.svg"
          alt="Financial Ratios Easy Badge"
          className="w-100 h-108"
          style={{
            animation: 'badgePopIn 0.6s ease-out forwards',
            willChange: 'transform, opacity',
            transform: 'translate3d(0, 0, 0)' // Force GPU acceleration
          }}
        />
      </div>
    </div>
  );
} 