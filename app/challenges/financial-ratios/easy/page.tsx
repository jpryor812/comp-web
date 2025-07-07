'use client';

import React, { useEffect, useState } from 'react';
import financialRatioEasyQuestions, { FinancialRatioQuestion } from './questions';
import BadgeOverlay from './BadgeOverlay';
import { supabase, recordChallengeCompletion, debugChallengeTableAccess } from '@/utils/supabase';

// Utility to shuffle and pick N items
function getRandomQuestions<T>(arr: T[], n: number): T[] {
  const shuffled = [...arr].sort(() => 0.5 - Math.random());
  return shuffled.slice(0, n);
}

const TOTAL_QUESTIONS = 20;
const MAX_LIVES = 3;
const HEADER_IMAGE = '/stock-animated-header-image.avif'; // Place this in your public/ directory

const getChoiceLetter = (idx: number) => String.fromCharCode(65 + idx); // A, B, C, ...

export default function FinancialRatiosEasyQuiz() {
  const [questions, setQuestions] = useState<FinancialRatioQuestion[]>([]);
  const [current, setCurrent] = useState(0);
  const [lives, setLives] = useState(MAX_LIVES);
  const [userAnswers, setUserAnswers] = useState<{ id: string; correct: boolean; userAnswer: any }[]>([]);
  const [selected, setSelected] = useState<any>(null);
  const [showFeedback, setShowFeedback] = useState(false);
  const [isCorrect, setIsCorrect] = useState<boolean | undefined>(undefined);
  const [inputValue, setInputValue] = useState('');
  const [checked, setChecked] = useState(false);
  const [lostHearts, setLostHearts] = useState<number[]>([]);
  // const [showBadgeOverlay, setShowBadgeOverlay] = useState(false); // Commented out for now
  
  // Track skipped questions
  const [skippedQuestions, setSkippedQuestions] = useState<FinancialRatioQuestion[]>([]);
  const [isReviewingSkipped, setIsReviewingSkipped] = useState(false);
  const [totalQuestionsToShow] = useState(TOTAL_QUESTIONS); // Always exactly 20
  
  // Challenge completion tracking
  const [startTime, setStartTime] = useState<number>(Date.now());
  const [savingResult, setSavingResult] = useState(false);
  const [saveError, setSaveError] = useState<string | null>(null);

  // On mount, pick random questions
  useEffect(() => {
    const randomQuestions = getRandomQuestions(financialRatioEasyQuestions, TOTAL_QUESTIONS);
    setQuestions(randomQuestions);
  }, []);

  if (questions.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center h-screen text-center space-y-4">
        <div className="text-2xl font-bold">Loading...</div>
        <button 
          onClick={() => debugChallengeTableAccess()}
          className="px-4 py-2 bg-red-600 text-white rounded-lg text-sm hover:bg-red-700"
        >
          🔧 Debug Table Access
        </button>
        <p className="text-sm text-gray-500">Click debug button and check browser console for details</p>
      </div>
    );
  }

  const q = questions[current];
  const answeredQuestions = userAnswers.length;
  const totalAnsweredSoFar = answeredQuestions + (isReviewingSkipped ? current : 0);
  const progress = (totalAnsweredSoFar / totalQuestionsToShow) * 100;

  const handleAnswerSelect = (answer: any) => {
    setSelected(answer);
    setShowFeedback(false);
    setChecked(false);
  };

  const handleCheck = () => {
    let correct = false;
    if (q.type === 'formula_mcq' || q.type === 'classification') {
      correct = selected === q.answer;
    } else if (q.type === 'numeric_calc') {
      let numStr = inputValue.trim();
      let parsedNum: number;
      
      // Handle percentage inputs
      if (numStr.endsWith('%')) {
        parsedNum = parseFloat(numStr.replace('%', '').trim()) / 100;
      } else {
        // Clean up the number string to be more flexible
        // Remove any extra spaces and handle various decimal formats
        numStr = numStr.replace(/\s+/g, ''); // Remove all spaces
        
        // Handle cases like ".8" (add leading zero)
        if (numStr.startsWith('.')) {
          numStr = '0' + numStr;
        }
        
        parsedNum = parseFloat(numStr);
      }
      
      // Check if parsing was successful
      if (isNaN(parsedNum)) {
        correct = false;
      } else {
        // Use tolerance for comparison - this handles trailing zeros automatically
        correct = Math.abs(parsedNum - q.answer) <= q.tolerance;
      }
    } else if (q.type === 'true_false') {
      correct = selected === q.answer;
    }
    setIsCorrect(correct);
    setShowFeedback(true);
    setChecked(true);
    if (!correct) {
      setLostHearts((prev) => [...prev, lives - 1]);
      setTimeout(() => {
        setLostHearts((prev) => prev.filter(idx => idx !== lives - 1));
        setLives((l) => l - 1);
      }, 700); // match animation duration
    }
    setUserAnswers((prev) => {
      const copy = [...prev];
      copy[current] = { id: q.id, correct, userAnswer: selected ?? inputValue };
      return copy;
    });
  };

  const handleSkip = () => {
    // Add current question to skipped list if not already reviewing skipped questions
    if (!isReviewingSkipped) {
      setSkippedQuestions(prev => [...prev, q]);
      // Remove this question from current questions array
      setQuestions(prev => prev.filter((_, index) => index !== current));
      // Don't increment current since we removed the question at current index
    } else {
      // During review, just skip without adding to list again
      setCurrent((c) => c + 1);
    }
    
    setShowFeedback(false);
    setIsCorrect(undefined);
    setSelected(null);
    setInputValue('');
    setChecked(false);
    
    // Check if we've reached the end of current questions
    const remainingQuestions = isReviewingSkipped ? questions.length : questions.length - 1;
    if (current >= remainingQuestions) {
      if (!isReviewingSkipped && skippedQuestions.length > 0) {
        // Start reviewing skipped questions
        startReviewingSkippedQuestions();
      } else {
        // All done
        saveCompletionResult();
        // setShowBadgeOverlay(true); // Commented out for now
      }
    }
  };

  const startReviewingSkippedQuestions = () => {
    if (skippedQuestions.length === 0) return;
    
    // Set questions to the skipped questions array
    setQuestions([...skippedQuestions]);
    setCurrent(0);
    setIsReviewingSkipped(true);
  };

  const saveCompletionResult = async () => {
    try {
      setSavingResult(true);
      setSaveError(null);
      
      const { data: { user }, error: userError } = await supabase.auth.getUser();
      if (userError || !user) {
        setSaveError('Please log in to save your progress');
        return;
      }

      const correctCount = userAnswers.filter((a) => a && a.correct).length;
      const completionTimeMs = Date.now() - startTime;
      
      const result = await recordChallengeCompletion(
        'financial-ratios', // This should match the category in your challenges table
        'easy', 
        user.id,
        correctCount,
        totalQuestionsToShow, // Always 20 questions
        completionTimeMs
      );

      if (!result.success) {
        setSaveError('Failed to save your progress. Please try again.');
        console.error('Save error:', result.error);
      } else if (result.alreadyCompleted && result.betterScore) {
        console.log('Previous score was better, not updated');
      } else if (result.isNewRecord) {
        console.log('New record saved!');
      }
    } catch (error) {
      setSaveError('An error occurred while saving your progress');
      console.error('Save error:', error);
    } finally {
      setSavingResult(false);
    }
  };

  const handleNext = () => {
    setShowFeedback(false);
    setIsCorrect(undefined);
    setSelected(null);
    setInputValue('');
    setChecked(false);
    
    if (current < questions.length - 1) {
      setCurrent((c) => c + 1);
    } else if (!isReviewingSkipped && skippedQuestions.length > 0) {
      // Finished non-skipped questions, start reviewing skipped ones
      startReviewingSkippedQuestions();
    } else {
      // All questions completed (including skipped ones)
      saveCompletionResult();
      // setShowBadgeOverlay(true); // Commented out for now
    }
  };

  const handleRestart = () => {
    setLives(MAX_LIVES);
    setCurrent(0);
    setUserAnswers([]);
    setChecked(false);
    // setShowBadgeOverlay(false); // Commented out for now
    setStartTime(Date.now());
    setSavingResult(false);
    setSaveError(null);
    setSkippedQuestions([]);
    setIsReviewingSkipped(false);
    
    const randomQuestions = getRandomQuestions(financialRatioEasyQuestions, TOTAL_QUESTIONS);
    setQuestions(randomQuestions);
  };

  // Game over or complete
  if (lives <= 0) {
    return (
      <div className="flex flex-col items-center justify-center h-screen text-center">
        <h1 className="text-4xl font-bold mb-4 text-red-500">Game Over</h1>
        <p className="mb-4">You ran out of lives! Try again?</p>
        <button className="px-6 py-2 bg-blue-500 text-white rounded-lg" onClick={handleRestart}>Restart</button>
      </div>
    );
  }
  if (current === questions.length) {
    const correctCount = userAnswers.filter((a) => a && a.correct).length;
    const scorePercentage = Math.round((correctCount / totalQuestionsToShow) * 100);
    
    // Challenge suggestions logic
    const currentChallenge = { category: 'financial-ratios', difficulty: 'easy', title: 'Financial Ratios' };
    
    // Next difficulty suggestion
    const getNextDifficulty = (current: string) => {
      if (current === 'easy') return 'medium';
      if (current === 'medium') return 'hard';
      return null; // Already at highest
    };
    
    // Other challenges of same difficulty
    const otherChallenges = [
      { category: 'mental-math', title: 'Mental Math', difficulty: 'easy' },
      { category: 'excel-formulas', title: 'Excel Formulas', difficulty: 'easy' },
      { category: 'market-analysis', title: 'Market Analysis', difficulty: 'easy' },
      { category: 'dcf-model', title: 'DCF Model', difficulty: 'easy' }
    ].filter(challenge => challenge.category !== currentChallenge.category);
    
    const randomOtherChallenge = otherChallenges[Math.floor(Math.random() * otherChallenges.length)];
    const nextDifficulty = getNextDifficulty(currentChallenge.difficulty);
    
    return (
      <div className="min-h-screen bg-gradient-to-br from-green-50 via-blue-50 to-purple-50 flex items-center justify-center px-4">
        <div className="max-w-3xl w-full bg-white rounded-3xl shadow-2xl p-8 text-center">
          {/* Celebration Header */}
          <div className="mb-8">
            <div className="text-8xl mb-4 animate-bounce">🎉</div>
            <h1 className="text-5xl font-bold bg-gradient-to-r from-green-600 to-blue-600 bg-clip-text text-transparent mb-3">
              Fantastic Work!
            </h1>
            <p className="text-2xl text-gray-700 font-medium">You crushed Financial Ratios - Easy!</p>
            <div className="flex items-center justify-center gap-2 mt-3">
              <span className="text-yellow-500 text-xl">⭐</span>
              <span className="text-lg text-gray-600">Challenge Completed</span>
              <span className="text-yellow-500 text-xl">⭐</span>
            </div>
          </div>
          
          {/* Score Display */}
          <div className="bg-gradient-to-r from-green-100 via-blue-100 to-purple-100 rounded-2xl p-8 mb-8 shadow-inner">
            <div className="grid grid-cols-3 gap-6 text-center">
              <div className="bg-white rounded-xl p-4 shadow-sm">
                <div className="text-3xl font-bold text-green-600">{correctCount}/{totalQuestionsToShow}</div>
                <div className="text-sm text-gray-600 font-medium">Questions Correct</div>
              </div>
              <div className="bg-white rounded-xl p-4 shadow-sm">
                <div className="text-3xl font-bold text-blue-600">{scorePercentage}%</div>
                <div className="text-sm text-gray-600 font-medium">Final Score</div>
              </div>
              <div className="bg-white rounded-xl p-4 shadow-sm">
                <div className="text-3xl font-bold text-purple-600">{lives}</div>
                <div className="text-sm text-gray-600 font-medium">Lives Remaining</div>
              </div>
            </div>
          </div>
          
          {/* Saving Status */}
          {savingResult && (
            <div className="mb-6 text-blue-600 flex items-center justify-center gap-2">
              <div className="w-4 h-4 border-2 border-blue-600 border-t-transparent rounded-full animate-spin"></div>
              Saving your progress...
            </div>
          )}
          
          {saveError && (
            <div className="mb-6 text-red-600 bg-red-50 border border-red-200 rounded-lg p-3">
              <p className="font-medium">Save Error:</p>
              <p className="text-sm">{saveError}</p>
            </div>
          )}
          
          {!savingResult && !saveError && (
            <div className="mb-6 text-green-600 bg-green-50 border border-green-200 rounded-lg p-3">
              <p className="font-medium">✓ Progress saved successfully!</p>
            </div>
          )}
          
          {/* Challenge Suggestions */}
          <div className="mb-8">
            <h2 className="text-3xl font-bold text-gray-800 mb-2">Keep The Momentum Going!</h2>
            <p className="text-gray-600 mb-6">Ready for your next challenge? We have some great suggestions:</p>
            
            <div className="grid md:grid-cols-2 gap-6">
              {/* Next Difficulty Suggestion - Primary */}
              {nextDifficulty && (
                <div className="bg-gradient-to-br from-purple-50 to-purple-100 border-3 border-purple-300 rounded-2xl p-8 relative overflow-hidden shadow-lg hover:shadow-xl transition-all transform hover:-translate-y-1">
                  <div className="absolute top-0 right-0 bg-purple-600 text-white px-3 py-1 rounded-bl-lg text-sm font-bold">
                    RECOMMENDED
                  </div>
                  <div className="text-purple-600 mb-4">
                    <div className="w-16 h-16 mx-auto bg-purple-200 rounded-full flex items-center justify-center mb-3">
                      <svg className="w-8 h-8" fill="currentColor" viewBox="0 0 20 20">
                        <path fillRule="evenodd" d="M3.293 9.707a1 1 0 010-1.414l6-6a1 1 0 011.414 0l6 6a1 1 0 01-1.414 1.414L11 5.414V17a1 1 0 11-2 0V5.414L4.707 9.707a1 1 0 01-1.414 0z" clipRule="evenodd" />
                      </svg>
                    </div>
                  </div>
                  <h3 className="text-xl font-bold text-purple-800 mb-2">🚀 Level Up!</h3>
                  <p className="text-purple-700 mb-1 font-semibold">{currentChallenge.title}</p>
                  <p className="text-purple-600 text-lg mb-6">{nextDifficulty.charAt(0).toUpperCase() + nextDifficulty.slice(1)} Difficulty</p>
                  <button 
                    onClick={() => window.location.href = `/challenges/financial-ratios/${nextDifficulty}`}
                    className="w-full bg-gradient-to-r from-purple-600 to-purple-700 text-white font-bold py-4 px-6 rounded-xl hover:from-purple-700 hover:to-purple-800 transition-all transform hover:scale-105 shadow-lg"
                  >
                    Start {nextDifficulty.charAt(0).toUpperCase() + nextDifficulty.slice(1)} Challenge 🎯
                  </button>
                </div>
              )}
              
              {/* Different Challenge Same Difficulty */}
              <div className="bg-gradient-to-br from-blue-50 to-blue-100 border-2 border-blue-200 rounded-2xl p-8 shadow-lg hover:shadow-xl transition-all transform hover:-translate-y-1">
                <div className="text-blue-600 mb-4">
                  <div className="w-16 h-16 mx-auto bg-blue-200 rounded-full flex items-center justify-center mb-3">
                    <svg className="w-8 h-8" fill="currentColor" viewBox="0 0 20 20">
                      <path fillRule="evenodd" d="M4 2a1 1 0 011 1v2.101a7.002 7.002 0 0111.601 2.566 1 1 0 11-1.885.666A5.002 5.002 0 005.999 7H9a1 1 0 010 2H4a1 1 0 01-1-1V3a1 1 0 011-1zm.008 9.057a1 1 0 011.276.61A5.002 5.002 0 0014.001 13H11a1 1 0 110-2h5a1 1 0 011 1v5a1 1 0 11-2 0v-2.101a7.002 7.002 0 01-11.601-2.566 1 1 0 01.61-1.276z" clipRule="evenodd" />
                    </svg>
                  </div>
                </div>
                <h3 className="text-xl font-bold text-blue-800 mb-2">🔄 Mix It Up!</h3>
                <p className="text-blue-700 mb-1 font-semibold">{randomOtherChallenge.title}</p>
                <p className="text-blue-600 text-lg mb-6">Easy Difficulty</p>
                <button 
                  onClick={() => window.location.href = `/challenges/${randomOtherChallenge.category}/easy`}
                  className="w-full bg-gradient-to-r from-blue-600 to-blue-700 text-white font-bold py-4 px-6 rounded-xl hover:from-blue-700 hover:to-blue-800 transition-all transform hover:scale-105 shadow-lg"
                >
                  Try {randomOtherChallenge.title} 🎲
                </button>
              </div>
            </div>
          </div>
          
          {/* Action Buttons */}
          <div className="border-t border-gray-200 pt-6">
            <p className="text-gray-500 mb-4 text-sm">Or choose another option:</p>
            <div className="flex flex-col sm:flex-row gap-3 justify-center">
              <button 
                onClick={handleRestart}
                className="px-6 py-2.5 bg-gray-600 text-white font-medium rounded-xl hover:bg-gray-700 transition-colors text-sm"
              >
                🔄 Retry This Challenge
              </button>
              <button 
                onClick={() => window.location.href = '/challenges'}
                className="px-6 py-2.5 bg-green-600 text-white font-medium rounded-xl hover:bg-green-700 transition-colors text-sm"
              >
                🏠 All Challenges
              </button>
              <button 
                onClick={() => window.location.href = '/profile'}
                className="px-6 py-2.5 bg-indigo-600 text-white font-medium rounded-xl hover:bg-indigo-700 transition-colors text-sm"
              >
                👤 View Progress
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="w-full flex flex-col bg-blue-50" style={{ minHeight: 'calc(100vh - 96px)' }}>
      {/* Badge Overlay - Commented out for now */}
      {/* <BadgeOverlay
        isVisible={showBadgeOverlay}
        onClose={() => setShowBadgeOverlay(false)}
      /> */}

      {/* Progress bar and hearts */}
      <div className="w-full max-w-5xl mx-auto flex items-center justify-between pt-2 pb-2 px-8">
        <div className="flex-1 mr-4">
          <div className="w-full h-2 bg-gray-200 rounded-full">
            <div
              className="h-2 bg-green-400 rounded-full transition-all duration-300"
              style={{ width: `${progress}%` }}
            />
          </div>
        </div>
        <div className="flex items-center gap-1">
          {[...Array(MAX_LIVES)].map((_, i) => (
            <span
              key={i}
              className={`text-2xl transition-all duration-200 ${lostHearts.includes(i) ? 'heart-pop' : ''}`}
            >
              {i < lives ? '❤️' : '🤍'}
            </span>
          ))}
        </div>
      </div>

      {/* Centered quiz card */}
      <div className="flex-1 flex items-center justify-center pb-16 w-full ">
        <div className="w-full max-w-5xl mx-auto flex rounded-3xl shadow-lg overflow-hidden bg-white">
          {/* Left pane: 40% */}
          <div className="basis-2/5 min-w-[240px] flex flex-col justify-center items-start bg-blue-100 px-8 py-6">
            <div className="mb-4 text-sm text-blue-600 font-bold uppercase tracking-wide">
              {isReviewingSkipped ? (
                <>
                  <div className="text-orange-600 mb-1">📋 Reviewing Skipped Questions</div>
                  <div>Question {current + 1} / {questions.length}</div>
                </>
              ) : (
                `Question ${current + 1} / ${questions.length}`
              )}
            </div>
            <h2 className="text-3xl font-extrabold text-blue-900 mb-4 leading-snug">
              {q.prompt}
            </h2>
            {/* Optionally, a fun fact or extra info */}
            {checked && showFeedback && !isCorrect && q.explanation && (
              <div className="mt-2 text-blue-700 text-base italic">💡 {q.explanation}</div>
            )}
          </div>
          {/* Right pane: 60% */}
          <div
            className="basis-3/5 flex flex-col justify-between items-center px-8 py-6 bg-white relative min-h-[560px]"
          >
            {/* Image or fun fact at the top */}
            <div className="w-full flex flex-col items-center mb-4">
              <img src={HEADER_IMAGE} alt="Quiz header" className="w-40 h-32 object-contain mb-1 rounded-xl shadow" />
              {/* You can add a fun fact here if you want */}
            </div>
            {/* Answer options */}
            {q.type === 'formula_mcq' || q.type === 'classification' ? (
              <div className="grid grid-cols-1 gap-4 w-full mb-4">
                {q.choices.map((choice, idx) => (
                  <button
                    key={idx}
                    className={`flex flex-row items-center border-2 rounded-xl px-6 py-3 text-lg font-semibold shadow-sm transition-all duration-150 w-full
                      ${selected === idx ? 'border-blue-500 bg-blue-50' : 'border-gray-200 bg-gray-50 hover:border-blue-300'}
                      ${checked && selected === idx && !isCorrect && showFeedback ? 'border-red-500 bg-red-50' : ''}
                      ${checked && selected === idx && isCorrect && showFeedback ? 'border-green-500 bg-green-50' : ''}`}
                    disabled={checked && isCorrect}
                    onClick={() => handleAnswerSelect(idx)}
                  >
                    <span className="mr-4 text-blue-400 font-bold text-xl">{getChoiceLetter(idx)}</span>
                    {choice}
                  </button>
                ))}
              </div>
            ) : q.type === 'numeric_calc' ? (
              <>
                <div className="text-md font-semibold text-gray-700 mb-2">Enter as decimal or percentage (ex. 1.2, .8, 0.80, or 120%)</div>
                <form
                  className="flex flex-col items-center gap-4 w-full mb-6"
                  onSubmit={e => {
                    e.preventDefault();
                    setSelected(inputValue);
                    handleCheck();
                  }}
                >
                  <input
                    type="text"
                    step="any"
                    className="appearance-none border-2 border-gray-200 rounded-xl px-4 py-3 text-lg w-40 text-center focus:border-blue-400 focus:outline-none"
                    style={{ MozAppearance: 'textfield' }}
                    placeholder="0.8 or 80%"
                    value={inputValue}
                    onChange={e => {
                      setInputValue(e.target.value);
                      setChecked(false);
                      setShowFeedback(false);
                    }}
                    disabled={checked && isCorrect}
                    autoFocus
                  />
                </form>
              </>
            ) : q.type === 'true_false' ? (
              <div className="grid grid-cols-2 gap-4 w-full mb-6">
                {[true, false].map((val, idx) => (
                  <button
                    key={val ? 'true' : 'false'}
                    className={`flex flex-col items-center justify-center border-2 rounded-xl px-4 py-6 text-lg font-semibold shadow-sm transition-all duration-150
                      ${selected === val ? 'border-blue-500 bg-blue-50' : 'border-gray-200 bg-gray-50 hover:border-blue-300'}
                      ${checked && selected === val && !isCorrect && showFeedback ? 'border-red-500 bg-red-50' : ''}
                      ${checked && selected === val && isCorrect && showFeedback ? 'border-green-500 bg-green-50' : ''}`}
                    disabled={checked && isCorrect}
                    onClick={() => handleAnswerSelect(val)}
                  >
                    {val ? 'True' : 'False'}
                  </button>
                ))}
              </div>
            ) : null}
            {/* Feedback and navigation */}
            {checked && showFeedback && (
              <div className="mb-1 text-center w-full">
                {isCorrect ? (
                  <div className="text-green-600 font-bold text-lg mb-1">Correct!</div>
                ) : (
                  <div className="text-yellow-500 font-bold text-lg">
                    Not Quite. Give it another shot!
                  </div>
                )}
              </div>
            )}
            {/* Buttons */}
            <div className="flex w-full gap-4 mt-2">
              <button
                className="flex-1 py-3 rounded-xl border-2 border-gray-200 bg-gray-50 text-gray-700 font-semibold text-lg hover:bg-gray-100 transition-colors"
                onClick={handleSkip}
                disabled={checked && isCorrect}
              >
                {isReviewingSkipped ? 'Skip Again' : 'Skip'}
                {!isReviewingSkipped && skippedQuestions.length > 0 && (
                  <span className="text-xs block text-orange-600">({skippedQuestions.length} skipped)</span>
                )}
              </button>
              <button
                className={`flex-1 py-3 rounded-xl font-bold text-lg transition-colors
                  ${selected !== null || (q.type === 'numeric_calc' && inputValue) ? 'bg-blue-500 text-white hover:bg-blue-600' : 'bg-blue-200 text-white cursor-not-allowed'}
                  ${checked ? 'opacity-60' : ''}`}
                onClick={() => {
                  if (!checked && (selected !== null || (q.type === 'numeric_calc' && inputValue))) handleCheck();
                }}
                disabled={checked && isCorrect || (!((selected !== null) || (q.type === 'numeric_calc' && inputValue)))}
              >
                Check
              </button>
              {checked && isCorrect && (
                <button
                  className="flex-1 py-3 rounded-xl bg-green-500 text-white font-bold text-lg hover:bg-green-600 transition-colors"
                  onClick={handleNext}
                >
                  Next
                </button>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
