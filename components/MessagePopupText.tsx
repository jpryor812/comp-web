
export function MessagePopupText({ text }: { text: string | null }) {
    if (!text) return null;
    return (
      <div
        style={{
          position: 'fixed',
          bottom: 140, // adjust as needed
          left: 30, // adjust as needed
          zIndex: 1000,
          pointerEvents: 'none',
        }}
        className="text-sm text-white font-semibold bg-purple-600 rounded-xl shadow px-2 py-2 animate-fade-in"
      >
        {text}
      </div>
    );
  }