import { useState, useEffect } from 'react';
import { generateJobMatchScore, getJobMatchScore } from '@/utils/supabase';

interface MatchScoreButtonProps {
  jobId: string;
  initialScore?: number | null;
  initialSummary?: string | null;
  className?: string;
  variant?: 'compact' | 'full' | 'circle-only'; // Add circle-only variant
  onScoreUpdate?: (score: number | null, summary: string | null) => void; // Add callback prop
}

interface MatchScoreSummaryProps {
  summary: string | null;
  className?: string;
}

// Export MatchScoreSummary as a separate component
export function MatchScoreSummary({ summary, className = '' }: MatchScoreSummaryProps) {
  if (!summary) return null;
  
  return (
    <div className={`bg-gray-50 p-4 rounded-lg ${className}`}>
      <h4 className="font-semibold text-gray-800 mb-2">Why you should apply:</h4>
      <p className="text-sm text-gray-600 leading-relaxed">{summary}</p>
    </div>
  );
}

export default function MatchScoreButton({ 
  jobId, 
  initialScore = null, 
  initialSummary = null, 
  className = '',
  variant = 'compact',
  onScoreUpdate
}: MatchScoreButtonProps) {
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
          // Call the callback if provided
          if (onScoreUpdate) {
            onScoreUpdate(result.score.overall_score, result.score.summary);
          }
        }
      } catch (err) {
        // Silently fail - user can still generate new score
        console.warn('Could not fetch existing match score:', err);
      } finally {
        setFetchingExisting(false);
      }
    };

    fetchExistingScore();
  }, [jobId, initialScore, loading, onScoreUpdate]);

  const handleClick = async () => {
    setLoading(true);
    setError(null);
    try {
      const result = await generateJobMatchScore(jobId);
      setScore(result.score.overall_score);
      setSummary(result.score.summary);
      setRevealed(true);
      // Call the callback if provided
      if (onScoreUpdate) {
        onScoreUpdate(result.score.overall_score, result.score.summary);
      }
    } catch (err: any) {
      setError(err?.message || 'Failed to generate match score.');
    } finally {
      setLoading(false);
    }
  };

  // Get color class based on score
  const getScoreColor = (score: number) => {
    if (score >= 90) return 'text-green-600 border-green-600 bg-green-50';
    if (score >= 80) return 'text-blue-600 border-blue-600 bg-blue-50';
    return 'text-purple-600 border-purple-600 bg-purple-50';
  };

  // Circle-only variant (just the circular score)
  if (variant === 'circle-only') {
    return (
      <div className={`${className}`}>
        {revealed && score !== null ? (
          <div className={`w-16 h-16 rounded-full border-2 flex items-center justify-center ${getScoreColor(score)}`}>
            <span className="text-lg font-bold">{score}%</span>
          </div>
        ) : (
          <button
            onClick={handleClick}
            disabled={loading || fetchingExisting}
            className={`w-16 h-16 rounded-full border-2 flex items-center justify-center transition-colors bg-purple-100 text-purple-700 hover:bg-purple-200 ${(loading || fetchingExisting) ? 'opacity-60 cursor-not-allowed' : ''}`}
          >
            {loading ? '...' : fetchingExisting ? '...' : 'Get'}
          </button>
        )}
        {error && <div className="text-red-500 text-xs mt-1 max-w-[80px] text-center">{error}</div>}
      </div>
    );
  }

  // Compact variant (for left sidebar)
  if (variant === 'compact') {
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

  // Full variant (for right pane)
  return (
    <div className={`${className}`}>
      {revealed && score !== null ? (
        <div className="space-y-3">
          {/* Circular Score Display */}
          <div className="flex items-end gap-3">
            <div className={`w-16 h-16 rounded-full border-2 flex items-center justify-center ${getScoreColor(score)}`}>
              <span className="text-lg font-bold">{score}%</span>
            </div>
          </div>
          
          {/* Why You Should Apply Section */}
          {summary && (
            <MatchScoreSummary summary={summary} />
          )}
        </div>
      ) : (
        <div className="flex items-center gap-3">
          <button
            onClick={handleClick}
            disabled={loading || fetchingExisting}
            className={`px-4 py-2 rounded-lg font-medium transition-colors text-sm bg-purple-100 text-purple-700 hover:bg-purple-200 ${(loading || fetchingExisting) ? 'opacity-60 cursor-not-allowed' : ''}`}
          >
            {loading ? 'Calculating Match Score...' : fetchingExisting ? 'Loading Score...' : 'Get Match Score'}
          </button>
        </div>
      )}
      {error && <div className="text-red-500 text-sm mt-2">{error}</div>}
    </div>
  );
}

// Add a simple fade-in animation
// In your global CSS or component CSS module, add:
// .animate-fade-in { animation: fadeIn 0.7s ease; }
// @keyframes fadeIn { from { opacity: 0; transform: translateY(10px); } to { opacity: 1; transform: none; } } 