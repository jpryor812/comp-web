import React from 'react';

export function MessagePopupOverlay({ count, text }: { count: number, text: string | null }) {
  if (count === 0) return null;
  return (
    <div style={{
      position: 'fixed',
      bottom: 90,
      left: 30,
      zIndex: 1000,
      display: 'flex',
      flexDirection: 'column',
      alignItems: 'flex-end',
      pointerEvents: 'none'
    }}>
      {text && (
        <div className="text-xs text-blue-700 font-semibold bg-white rounded shadow px-3 py-1 mb-2 animate-fade-in">
          {text}
        </div>
      )}
      <div className="flex items-center gap-2 bg-white rounded-xl shadow px-1 py-1">
        <span className="w-5 h-5 rounded-full bg-red-500 text-white flex items-center justify-center font-bold text-xs">
          {count}
        </span>
      </div>
    </div>
  );
}
