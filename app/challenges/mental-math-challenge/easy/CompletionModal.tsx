'use client';

import React, { useEffect, useState } from 'react';

interface CompletionModalProps {
  isOpen: boolean;
  onClose: () => void;
  correctCount: number;
  totalQuestions: number;
  livesLeft: number;
}

export default function CompletionModal({ 
  isOpen, 
  onClose, 
  correctCount, 
  totalQuestions, 
  livesLeft 
}: CompletionModalProps) {
  const [confetti, setConfetti] = useState<Array<{ id: number; left: number; delay: number }>>([]);

  useEffect(() => {
    if (isOpen) {
      // Generate confetti pieces
      const confettiPieces = Array.from({ length: 50 }, (_, i) => ({
        id: i,
        left: Math.random() * 100,
        delay: Math.random() * 2
      }));
      setConfetti(confettiPieces);

      // Clean up confetti after animation
      const timer = setTimeout(() => {
        setConfetti([]);
      }, 3000);

      return () => clearTimeout(timer);
    }
  }, [isOpen]);

  if (!isOpen) return null;

  return (
    <>
      {/* Confetti */}
      {confetti.map((piece) => (
        <div
          key={piece.id}
          className="confetti"
          style={{
            left: `${piece.left}%`,
            animationDelay: `${piece.delay}s`
          }}
        />
      ))}

      {/* Modal Overlay */}
      <div className="fixed inset-0 z-50 flex items-center justify-center completion-modal">
        <div className="absolute inset-0 bg-black bg-opacity-50"></div>
        
        {/* Modal Content */}
        <div className="relative bg-white rounded-3xl p-8 max-w-md w-full mx-4 text-center shadow-2xl">
          {/* Close Button */}
          <button
            onClick={onClose}
            className="absolute top-4 right-4 text-gray-400 hover:text-gray-600 text-2xl font-bold w-8 h-8 flex items-center justify-center rounded-full hover:bg-gray-100 transition-colors"
          >
            ×
          </button>

          {/* Completion Image */}
          <div className="mb-6">
            <div className="w-32 h-32 mx-auto bg-gradient-to-br from-blue-500 to-purple-600 rounded-full flex items-center justify-center shadow-lg completion-image">
              <div className="text-6xl">🧮</div>
            </div>
          </div>

          {/* Success Message */}
          <h2 className="text-3xl font-bold text-blue-600 mb-4">
            Mental Math Complete! 🎉
          </h2>

          {/* Stats */}
          <div className="space-y-2 mb-6">
            <p className="text-lg">
              You got <span className="font-bold text-blue-600">{correctCount}</span> out of <span className="font-bold">{totalQuestions}</span> correct!
            </p>
            <p className="text-lg">
              Lives remaining: <span className="font-bold text-red-500">{livesLeft}</span>
            </p>
            <p className="text-lg">
              Score: <span className="font-bold text-green-600">{Math.round((correctCount / totalQuestions) * 100)}%</span>
            </p>
          </div>

          {/* Close Button */}
          <button
            onClick={onClose}
            className="w-full bg-blue-500 text-white font-bold py-3 px-6 rounded-xl hover:bg-blue-600 transition-colors text-lg"
          >
            Close
          </button>
        </div>
      </div>
    </>
  );
} 