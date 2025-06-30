
export function MessageCountBadge({ count }: { count: number }) {
    if (count === 0) return null;
    return (
      <div
        style={{
          position: 'fixed',
          bottom: 110, // adjust as needed
          left: 30, // adjust as needed
          zIndex: 1000,
          pointerEvents: 'none',
        }}
      >
        <div className="flex items-center gap-2 bg-white rounded-xl shadow px-1 py-1">
          <span className="w-5 h-5 rounded-full bg-purple-700 text-white flex items-center justify-center font-bold text-xs">
            {count}
          </span>
        </div>
      </div>
    );
  } 