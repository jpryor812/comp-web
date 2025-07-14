import { useState, useEffect } from 'react';
import { generateJobMatchScore, getJobMatchScore } from '@/utils/supabase';

interface MatchScoreButtonProps {
  jobId: string;
  initialScore?: number | null;
  initialSummary?: string | null;
  className?: string;
}

export default function MatchScoreButton({ jobId, initialScore = null, initialSummary = null, className = '' }: MatchScoreButtonProps) {
  const [loading, setLoading] = useState(false);
  const [score, setScore] = useState<number | null>(initialScore);
  const [summary, setSummary] = useState<string | null>(initialSummary);
  const [revealed, setRevealed] = useState(!!initialScore);
  const [error, setError] = useState<string | null>(null);
  const [fetchingExisting, setFetchingExisting] = useState(false);

  // Fetch existing match score when component mounts
  useEffect(() => {
    const fetchExistingScore = async () => {
      // Skip if we already have initial score/summary or if we're loading
      if (initialScore !== null || loading) return;
      
      setFetchingExisting(true);
      try {
        const result = await getJobMatchScore(jobId);
        if (result.success && result.score) {
          setScore(result.score.overall_score);
          setSummary(result.score.summary);
          setRevealed(true);
        }
      } catch (err) {
        // Silently fail - user can still generate new score
        console.warn('Could not fetch existing match score:', err);
      } finally {
        setFetchingExisting(false);
      }
    };

    fetchExistingScore();
  }, [jobId, initialScore, loading]);

  const handleClick = async () => {
    setLoading(true);
    setError(null);
    try {
      const result = await generateJobMatchScore(jobId);
      setScore(result.score.overall_score);
      setSummary(result.score.summary);
      setRevealed(true);
    } catch (err: any) {
      setError(err?.message || 'Failed to generate match score.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className={`flex flex-col items-end gap-1 ${className}`}>
      {/* Show score inline if it exists, otherwise show button */}
      {revealed && score !== null ? (
        <div className="flex items-center gap-2 animate-fade-in">
          <div className="text-right">
            <div className="text-lg font-bold text-purple-600">{score}%</div>
            {summary && <div className="text-xs text-gray-500 max-w-[120px] truncate">{summary}</div>}
          </div>
          <button
            onClick={handleClick}
            disabled={loading}
            className={`px-2 py-1 rounded text-xs font-medium transition-colors bg-purple-100 text-purple-700 hover:bg-purple-200 ${loading ? 'opacity-60 cursor-not-allowed' : ''}`}
            title="Regenerate match score"
          >
            {loading ? '...' : '↻'}
          </button>
        </div>
      ) : (
        <button
          onClick={handleClick}
          disabled={loading || fetchingExisting}
          className={`px-3 py-1.5 rounded-lg font-medium transition-colors text-xs bg-purple-100 text-purple-700 hover:bg-purple-200 ${(loading || fetchingExisting) ? 'opacity-60 cursor-not-allowed' : ''}`}
        >
          {loading ? 'Calculating...' : fetchingExisting ? 'Loading...' : 'Match Score'}
        </button>
      )}
      {error && <div className="text-red-500 text-xs mt-1 max-w-[140px]">{error}</div>}
    </div>
  );
}

// Add a simple fade-in animation
// In your global CSS or component CSS module, add:
// .animate-fade-in { animation: fadeIn 0.7s ease; }
// @keyframes fadeIn { from { opacity: 0; transform: translateY(10px); } to { opacity: 1; transform: none; } } 