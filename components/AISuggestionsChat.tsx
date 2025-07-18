// components/AISuggestionsChat.tsx
import { useState, useEffect } from 'react';
import { X, MessageSquare, Check } from 'lucide-react';

interface Suggestion {
  id: string;
  label: string;
  reason: string;
}

interface AISuggestionsChatProps {
  isOpen: boolean;
  onClose: () => void;
  isProcessing: boolean;
  jobDescription: string;
  educationModules: { id: string, label: string }[];
  challengeOptions: { id: string, label: string }[];
  onSelectModule: (id: string) => void;
  onSelectChallenge: (id: string) => void;
  onSelectInvestmentThesis: (required: boolean) => void;
  onSelectCompetitionRanking: (ranking: string) => void;
}

export default function AISuggestionsChat({
  isOpen,
  onClose,
  isProcessing,
  jobDescription,
  educationModules,
  challengeOptions,
  onSelectModule,
  onSelectChallenge,
  onSelectInvestmentThesis,
  onSelectCompetitionRanking
}: AISuggestionsChatProps) {
  const [suggestedModules, setSuggestedModules] = useState<Suggestion[]>([]);
  const [suggestedChallenges, setSuggestedChallenges] = useState<Suggestion[]>([]);
  const [suggestedInvestmentThesis, setSuggestedInvestmentThesis] = useState<boolean | null>(null);
  const [suggestedCompetitionRanking, setSuggestedCompetitionRanking] = useState<string | null>(null);
  const [aiMessage, setAiMessage] = useState<string>('');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (isOpen && jobDescription && !isProcessing) {
      fetchAISuggestions();
    }
  }, [isOpen, jobDescription, isProcessing]);

  const fetchAISuggestions = async () => {
    console.log('Starting fetchAISuggestions');
    console.log('JobDescription length:', jobDescription?.length || 0);
    console.log('JobDescription content:', jobDescription ? jobDescription.substring(0, 200) + '...' : 'EMPTY OR NULL');
    
    setLoading(true);
    try {
      const response = await fetch('/api/ai-job-description-suggestions', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ jobDescription }),
      });
      
      console.log('Response status:', response.status);
      
      if (!response.ok) {
        const errorText = await response.text();
        console.error('Error response:', errorText);
        throw new Error(`Error: ${response.status}`);
      }
      
      const suggestions = await response.json();
      console.log('Received suggestions:', JSON.stringify(suggestions));
      
      // Process education module suggestions
      console.log('Processing education modules');
      if (suggestions.educationModules && Array.isArray(suggestions.educationModules)) {
        console.log('Found education modules:', suggestions.educationModules.length);
        const moduleSuggestions = suggestions.educationModules.map((module: any) => {
          const moduleInfo = educationModules.find(m => m.id === module.id);
          console.log('Module info for', module.id, ':', moduleInfo);
          return {
            id: module.id,
            label: moduleInfo?.label || module.id,
            reason: module.reason || 'Recommended for this job'
          };
        });
        console.log('Setting suggested modules:', moduleSuggestions);
        setSuggestedModules(moduleSuggestions);
      } else {
        console.log('No education modules found in response');
      }
      
      // Process challenge suggestions
      if (suggestions.challenges && Array.isArray(suggestions.challenges)) {
        const challengeSuggestions = suggestions.challenges.map((challenge: any) => {
          const challengeInfo = challengeOptions.find(c => c.id === challenge.id);
          return {
            id: challenge.id,
            label: challengeInfo?.label || challenge.id,
            reason: challenge.reason || 'Recommended for this job'
          };
        });
        setSuggestedChallenges(challengeSuggestions);
      }
      
      // Process investment thesis requirement
      if (suggestions.investmentThesisRequired !== undefined) {
        setSuggestedInvestmentThesis(suggestions.investmentThesisRequired);
      }
      
      // Process competition ranking
      if (suggestions.competitionRanking) {
        setSuggestedCompetitionRanking(suggestions.competitionRanking);
      }

      // Set AI message
      console.log('Setting AI message');
      setAiMessage(suggestions.message || "Based on the job description, I've identified these requirements as most relevant:");
      
    } catch (error) {
      console.error('Error getting AI suggestions:', error);
      setAiMessage('Sorry, I had trouble analyzing the job description. Please try again.');
    } finally {
      console.log('Setting loading to false');
      setLoading(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed right-4 top-20 w-80 bg-white rounded-2xl shadow-xl border border-gray-200 z-50 flex flex-col max-h-[calc(100vh-120px)]">
      {/* Header */}
      <div className="flex items-center justify-between p-4 border-b border-gray-100">
        <div className="flex items-center">
          <MessageSquare className="h-5 w-5 text-purple-500 mr-2" />
          <h3 className="font-semibold text-gray-800">AI Suggestions</h3>
        </div>
        <button 
          onClick={onClose}
          className="text-gray-400 hover:text-gray-600"
          aria-label="Close"
        >
          <X className="h-5 w-5" />
        </button>
      </div>

      {/* Content */}
      <div className="flex-1 overflow-auto p-4">
        {loading ? (
          <div className="flex flex-col items-center justify-center h-full">
            <div className="animate-pulse flex space-x-2 mb-3">
              <div className="h-2 w-2 bg-purple-500 rounded-full"></div>
              <div className="h-2 w-2 bg-purple-500 rounded-full"></div>
              <div className="h-2 w-2 bg-purple-500 rounded-full"></div>
            </div>
            <p className="text-gray-500 text-sm">Analyzing job description...</p>
          </div>
        ) : (
          <div className="space-y-4">
            <div className="bg-purple-50 rounded-lg p-3 text-sm text-gray-700">
              {aiMessage}
            </div>

            {/* Education Modules */}
            {suggestedModules.length > 0 && (
              <div>
                <h4 className="font-medium text-gray-700 mb-2">Suggested Education Modules</h4>
                <div className="space-y-2">
                  {suggestedModules.map(module => (
                    <div key={module.id} className="bg-gray-50 rounded-lg p-3 text-sm">
                      <div className="flex items-center justify-between mb-1">
                        <span className="font-medium text-gray-800">{module.label}</span>
                        <button
                          onClick={() => onSelectModule(module.id)}
                          className="text-purple-500 hover:text-purple-700"
                          title="Add to requirements"
                        >
                          <Check className="h-4 w-4" />
                        </button>
                      </div>
                      <p className="text-gray-600 text-xs">{module.reason}</p>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Challenges */}
            {suggestedChallenges.length > 0 && (
              <div>
                <h4 className="font-medium text-gray-700 mb-2">Suggested Challenges</h4>
                <div className="space-y-2">
                  {suggestedChallenges.map(challenge => (
                    <div key={challenge.id} className="bg-gray-50 rounded-lg p-3 text-sm">
                      <div className="flex items-center justify-between mb-1">
                        <span className="font-medium text-gray-800">{challenge.label}</span>
                        <button
                          onClick={() => onSelectChallenge(challenge.id)}
                          className="text-purple-500 hover:text-purple-700"
                          title="Add to requirements"
                        >
                          <Check className="h-4 w-4" />
                        </button>
                      </div>
                      <p className="text-gray-600 text-xs">{challenge.reason}</p>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Investment Thesis */}
            {suggestedInvestmentThesis !== null && (
              <div>
                <h4 className="font-medium text-gray-700 mb-2">Investment Thesis</h4>
                <div className="bg-gray-50 rounded-lg p-3 text-sm">
                  <div className="flex items-center justify-between mb-1">
                    <span className="font-medium text-gray-800">
                      {suggestedInvestmentThesis ? 'Required' : 'Not Required'}
                    </span>
                    <button
                      onClick={() => onSelectInvestmentThesis(suggestedInvestmentThesis)}
                      className="text-purple-500 hover:text-purple-700"
                      title="Add to requirements"
                    >
                      <Check className="h-4 w-4" />
                    </button>
                  </div>
                  <p className="text-gray-600 text-xs">
                    {suggestedInvestmentThesis 
                      ? 'This job would benefit from candidates with investment thesis experience.'
                      : 'Investment thesis experience is not critical for this role.'}
                  </p>
                </div>
              </div>
            )}

            {/* Competition Ranking */}
            {suggestedCompetitionRanking && (
              <div>
                <h4 className="font-medium text-gray-700 mb-2">Competition Ranking</h4>
                <div className="bg-gray-50 rounded-lg p-3 text-sm">
                  <div className="flex items-center justify-between mb-1">
                    <span className="font-medium text-gray-800">
                      {suggestedCompetitionRanking === 'top_10' ? 'Top 10%' : 
                       suggestedCompetitionRanking === 'top_25' ? 'Top 25%' : 'Top 50%'}
                    </span>
                    <button
                      onClick={() => onSelectCompetitionRanking(suggestedCompetitionRanking)}
                      className="text-purple-500 hover:text-purple-700"
                      title="Add to requirements"
                    >
                      <Check className="h-4 w-4" />
                    </button>
                  </div>
                  <p className="text-gray-600 text-xs">
                    Candidates should have demonstrated competition performance in the 
                    {suggestedCompetitionRanking === 'top_10' ? ' top 10%' : 
                     suggestedCompetitionRanking === 'top_25' ? ' top 25%' : ' top 50%'}.
                  </p>
                </div>
              </div>
            )}
          </div>
        )}
      </div>

      {/* Footer */}
      <div className="border-t border-gray-100 p-3">
        <button
          onClick={onClose}
          className="w-full py-2 bg-gray-100 hover:bg-gray-200 rounded-lg text-sm font-medium text-gray-700"
        >
          Close
        </button>
      </div>
    </div>
  );
}