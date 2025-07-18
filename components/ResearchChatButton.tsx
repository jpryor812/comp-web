'use client';

import { MessageCircle } from 'lucide-react';

interface ResearchChatButtonProps {
  onClick: () => void;
}

export default function ResearchChatButton({ onClick }: ResearchChatButtonProps) {
  return (
    <button
      onClick={onClick}
      className="fixed bottom-6 right-6 w-14 h-14 bg-gradient-to-r from-blue-500 to-purple-600 hover:from-blue-600 hover:to-purple-700 text-white rounded-full shadow-lg hover:shadow-xl transition-all duration-200 z-40 flex items-center justify-center group"
      title="Open Research Assistant"
    >
      <MessageCircle className="h-6 w-6 group-hover:scale-110 transition-transform" />
    </button>
  );
} 