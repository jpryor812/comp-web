
export function MessagePopupText({ text }: { text: string | null }) {
    if (!text) return null;
    return (
      <div
        style={{
          position: 'fixed',
          bottom: 130, // adjust as needed
          left: 30, // adjust as needed
          zIndex: 1000,
          pointerEvents: 'none',
        }}
        className="text-sm text-blue-700 font-semibold bg-blue-50 rounded shadow px-2 py-4 animate-fade-in"
      >
        {text}
      </div>
    );
  }