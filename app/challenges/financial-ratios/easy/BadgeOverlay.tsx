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
      // Trigger confetti animation
      confetti({
        particleCount: 100,
        spread: 70,
        origin: { y: 0.6 }
      });

      // Auto-hide after 3 seconds
      const timer = setTimeout(() => {
        onClose();
      }, 3000);

      return () => clearTimeout(timer);
    }
  }, [isVisible, onClose]);

  if (!isVisible) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center">
      {/* Backdrop with blur */}
      <div 
        className="absolute inset-0 bg-opacity-30 backdrop-blur-sm backdrop-fade-in"
        onClick={onClose}
      ></div>
      
      {/* Badge Image */}
      <div className="relative z-10">
        <img
          src="/fin-ratio-easy-final.svg"
          alt="Financial Ratios Easy Badge"
          className="w-108 h-116"
          style={{
            animation: 'imageScaleIn 1.2s cubic-bezier(0.34, 1.56, 0.64, 1) forwards'
          }}
        />
      </div>
    </div>
  );
} 