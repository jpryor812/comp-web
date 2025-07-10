'use client';

import React, { useEffect, useState } from 'react';
import mentalMathEasyQuestions, { MentalMathQuestion } from './questions';
import BadgeOverlay from './BadgeOverlay';
import { supabase, recordChallengeCompletion, debugChallengeTableAccess } from '@/utils/supabase';

// Utility to shuffle and pick N items
function getRandomQuestions<T>(arr: T[], n: number): T[] {
  const shuffled = [...arr].sort(() => 0.5 - Math.random());
  return shuffled.slice(0, n);
}

const TOTAL_QUESTIONS = 20;
const MAX_LIVES = 3;
const QUESTION_TIME_LIMIT = 10; // 10 seconds per question
const HEADER_IMAGE = '/mental-math.png'; // Place this in your public/ directory

export default function MentalMathEasyQuiz() {
  const [questions, setQuestions] = useState<MentalMathQuestion[]>([]);
  const [current, setCurrent] = useState(0);
  const [lives, setLives] = useState(MAX_LIVES);
  const [userAnswers, setUserAnswers] = useState<{ id: string; correct: boolean; userAnswer: any }[]>([]);
  const [showFeedback, setShowFeedback] = useState(false);
  const [isCorrect, setIsCorrect] = useState<boolean | undefined>(undefined);
  const [inputValue, setInputValue] = useState('');
  const [checked, setChecked] = useState(false);
  const [lostHearts, setLostHearts] = useState<number[]>([]);
  const [showBadgeOverlay, setShowBadgeOverlay] = useState(false);
  
  // Timer state
  const [timeLeft, setTimeLeft] = useState(QUESTION_TIME_LIMIT);
  const [timerActive, setTimerActive] = useState(false);
  const [timeUpProcessed, setTimeUpProcessed] = useState(false);
  
  // Track skipped questions
  const [skippedQuestions, setSkippedQuestions] = useState<MentalMathQuestion[]>([]);
  const [isReviewingSkipped, setIsReviewingSkipped] = useState(false);
  const [totalQuestionsToShow] = useState(TOTAL_QUESTIONS); // Always exactly 20
  
  // Challenge completion tracking
  const [startTime, setStartTime] = useState<number>(Date.now());
  const [savingResult, setSavingResult] = useState(false);
  const [saveError, setSaveError] = useState<string | null>(null);

  // Timer effect
  useEffect(() => {
    let interval: NodeJS.Timeout;
    
    if (timerActive && timeLeft > 0 && !checked && !timeUpProcessed) {
      interval = setInterval(() => {
        setTimeLeft(time => {
          if (time <= 1) {
            // Time's up! Auto-submit or skip
            setTimerActive(false);
            setTimeUpProcessed(true);
            handleTimeUp();
            return 0;
          }
          return time - 1;
        });
      }, 1000);
    }
    
    return () => clearInterval(interval);
  }, [timerActive, checked, timeUpProcessed]);

  // Start timer when question changes
  useEffect(() => {
    if (questions.length > 0 && current < questions.length) {
      setTimeLeft(QUESTION_TIME_LIMIT);
      setTimerActive(true);
      setTimeUpProcessed(false);
      setShowFeedback(false);
      setIsCorrect(undefined);
      setInputValue('');
      setChecked(false);
    }
  }, [current, questions]);

  // On mount, pick random questions
  useEffect(() => {
    const randomQuestions = getRandomQuestions(mentalMathEasyQuestions, TOTAL_QUESTIONS);
    setQuestions(randomQuestions);
  }, []);

  const handleTimeUp = () => {
    console.log('handleTimeUp called, timeUpProcessed:', timeUpProcessed);
    
    // Prevent double execution
    if (timeUpProcessed) {
      console.log('Time up already processed, skipping');
      return;
    }
    
    setTimerActive(false); // Stop the timer
    setTimeUpProcessed(true); // Mark as processed
    
    let correct = false;
    let numStr = inputValue.trim();
    let parsedNum: number;
    let userAnswer = inputValue || 'No answer';
    
    // If user has entered an answer, check it
    if (numStr) {
      parsedNum = parseInt(numStr);
      if (!isNaN(parsedNum)) {
        correct = parsedNum === q.answer;
      }
      userAnswer = inputValue;
    }
    
    setIsCorrect(correct);
    setShowFeedback(true);
    setChecked(true);
    
    if (!correct) {
      console.log('Time up - losing one life');
      setLostHearts((prev) => [...prev, lives - 1]);
      setTimeout(() => {
        setLostHearts((prev) => prev.filter(idx => idx !== lives - 1));
        setLives((l) => l - 1);
      }, 700);
    }
    
    setUserAnswers((prev) => {
      const copy = [...prev];
      copy[current] = { id: q.id, correct, userAnswer };
      return copy;
    });
    
    // Auto-advance after 2 seconds
    setTimeout(() => {
      handleNext();
    }, 2000);
  };

  if (questions.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center h-screen text-center space-y-4">
        <div className="text-2xl font-bold">Loading Mental Math Challenge...</div>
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

  const handleCheck = () => {
    setTimerActive(false); // Stop the timer
    setTimeUpProcessed(true); // Prevent time up from triggering
    
    let correct = false;
    let numStr = inputValue.trim();
    let parsedNum: number;
    
    // Parse the number
    parsedNum = parseInt(numStr);
    
    // Check if parsing was successful
    if (isNaN(parsedNum)) {
      correct = false;
    } else {
      // Exact match for mental math
      correct = parsedNum === q.answer;
    }
    
    setIsCorrect(correct);
    setShowFeedback(true);
    setChecked(true);
    
    if (!correct) {
      setLostHearts((prev) => [...prev, lives - 1]);
      setTimeout(() => {
        setLostHearts((prev) => prev.filter(idx => idx !== lives - 1));
        setLives((l) => l - 1);
      }, 700);
      
      // Auto-advance after 2 seconds when answer is wrong
      setTimeout(() => {
        handleNext();
      }, 2000);
    }
    
    setUserAnswers((prev) => {
      const copy = [...prev];
      copy[current] = { id: q.id, correct, userAnswer: inputValue };
      return copy;
    });
  };

  const handleSkip = () => {
    setTimerActive(false); // Stop the timer
    setTimeUpProcessed(true); // Prevent time up from triggering
    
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
        setShowBadgeOverlay(true);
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
        'mental-math', // This should match the category in your challenges table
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
      setShowBadgeOverlay(true);
    }
  };

  const handleRestart = () => {
    setLives(MAX_LIVES);
    setCurrent(0);
    setUserAnswers([]);
    setChecked(false);
    setShowBadgeOverlay(false);
    setStartTime(Date.now());
    setSavingResult(false);
    setSaveError(null);
    setSkippedQuestions([]);
    setIsReviewingSkipped(false);
    setTimeLeft(QUESTION_TIME_LIMIT);
    setTimerActive(false);
    setTimeUpProcessed(false);
    
    const randomQuestions = getRandomQuestions(mentalMathEasyQuestions, TOTAL_QUESTIONS);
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
    
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 via-purple-50 to-green-50 flex items-center justify-center px-4">
        <div className="max-w-3xl w-full bg-white rounded-3xl shadow-2xl p-8 text-center">
          {/* Celebration Header */}
          <div className="mb-8">
            <div className="text-8xl mb-4 animate-bounce">🧮</div>
            <h1 className="text-5xl font-bold bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent mb-3">
              Mental Math Master!
            </h1>
            <p className="text-2xl text-gray-700 font-medium">You completed Mental Math - Easy!</p>
            <div className="flex items-center justify-center gap-2 mt-3">
              <span className="text-yellow-500 text-xl">⭐</span>
              <span className="text-lg text-gray-600">Challenge Completed</span>
              <span className="text-yellow-500 text-xl">⭐</span>
            </div>
          </div>
          
          {/* Score Display */}
          <div className="bg-gradient-to-r from-blue-100 via-purple-100 to-green-100 rounded-2xl p-8 mb-8 shadow-inner">
            <div className="grid grid-cols-3 gap-6 text-center">
              <div className="bg-white rounded-xl p-4 shadow-sm">
                <div className="text-3xl font-bold text-blue-600">{correctCount}/{totalQuestionsToShow}</div>
                <div className="text-sm text-gray-600 font-medium">Questions Correct</div>
              </div>
              <div className="bg-white rounded-xl p-4 shadow-sm">
                <div className="text-3xl font-bold text-purple-600">{scorePercentage}%</div>
                <div className="text-sm text-gray-600 font-medium">Final Score</div>
              </div>
              <div className="bg-white rounded-xl p-4 shadow-sm">
                <div className="text-3xl font-bold text-green-600">{lives}</div>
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
          
          {/* Action Buttons */}
          <div className="border-t border-gray-200 pt-6">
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

  // Get timer color based on time remaining
  const getTimerColor = () => {
    if (timeLeft <= 3) return 'text-red-500';
    if (timeLeft <= 5) return 'text-orange-500';
    return 'text-green-500';
  };

  const getTimerBgColor = () => {
    if (timeLeft <= 3) return 'bg-red-500';
    if (timeLeft <= 5) return 'bg-orange-500';
    return 'bg-green-500';
  };

  return (
    <div className="w-full flex flex-col bg-gradient-to-br from-blue-50 to-purple-50" style={{ minHeight: 'calc(100vh - 96px)' }}>
      {/* Badge Overlay */}
      <BadgeOverlay
        isVisible={showBadgeOverlay}
        onClose={() => setShowBadgeOverlay(false)}
      />

      {/* Progress bar, timer, and hearts */}
      <div className="w-full max-w-5xl mx-auto flex items-center justify-between pt-2 pb-2 px-8">
        <div className="flex-1 mr-4">
          <div className="w-full h-2 bg-gray-200 rounded-full">
            <div
              className="h-2 bg-blue-400 rounded-full transition-all duration-300"
              style={{ width: `${progress}%` }}
            />
          </div>
        </div>
        
        {/* Timer */}
        <div className="mx-4 flex items-center gap-2">
          <div className={`text-2xl font-bold ${getTimerColor()}`}>
            {timeLeft}s
          </div>
          <div className="w-12 h-2 bg-gray-200 rounded-full overflow-hidden">
            <div
              className={`h-full ${getTimerBgColor()} transition-all duration-1000 ease-linear`}
              style={{ width: `${(timeLeft / QUESTION_TIME_LIMIT) * 100}%` }}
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
      <div className="flex-1 flex items-center justify-center pb-16 w-full">
        <div className="w-full max-w-5xl mx-auto flex rounded-3xl shadow-lg overflow-hidden bg-white">
          {/* Left pane: 40% */}
          <div className="basis-2/5 min-w-[240px] flex flex-col justify-center items-start bg-gradient-to-br from-blue-100 to-purple-100 px-8 py-6">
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
            <h2 className="text-4xl font-extrabold text-blue-900 mb-4 leading-snug">
              {q.prompt}
            </h2>
            <div className="text-sm text-blue-700 italic">
              💡 Enter whole numbers only
            </div>
          </div>
          
          {/* Right pane: 60% */}
          <div className="basis-3/5 flex flex-col justify-between items-center px-8 py-6 bg-white relative min-h-[560px]">
            {/* Image at the top */}
            <div className="w-full flex flex-col items-center mb-4">
              <img src={HEADER_IMAGE} alt="Mental Math" className="w-40 h-32 object-contain mb-1 rounded-xl shadow" />
              <div className="text-sm text-gray-500 text-center">
                Think fast! You have {timeLeft} seconds left.
              </div>
            </div>
            
            {/* Answer input */}
            <form
              className="flex flex-col items-center gap-4 w-full mb-6"
              onSubmit={e => {
                e.preventDefault();
                if (inputValue.trim() && !checked) {
                  handleCheck();
                }
              }}
            >
              <input
                type="number"
                className="appearance-none border-2 border-gray-200 rounded-xl px-6 py-4 text-2xl w-48 text-center focus:border-blue-400 focus:outline-none font-bold"
                placeholder="?"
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
            
            {/* Feedback */}
            {checked && showFeedback && (
              <div className="mb-4 text-center w-full">
                {isCorrect ? (
                  <div className="text-green-600 font-bold text-xl mb-1">
                    🎉 Correct! The answer is {q.answer}
                  </div>
                ) : (
                  <div>
                    <div className="text-red-500 font-bold text-xl mb-2">
                      ❌ Incorrect. The answer is {q.answer}
                    </div>
                    <div className="text-sm text-gray-500">
                      Moving to next question in 2 seconds...
                    </div>
                  </div>
                )}
              </div>
            )}
            
            {/* Buttons */}
            <div className="flex w-full gap-4 mt-2">
              <button
                className={`flex-1 py-3 rounded-xl border-2 border-gray-200 text-gray-700 font-semibold text-lg transition-colors
                  ${checked ? 'bg-gray-100 cursor-not-allowed opacity-60' : 'bg-gray-50 hover:bg-gray-100'}`}
                onClick={handleSkip}
                disabled={checked}
              >
                {isReviewingSkipped ? 'Skip Again' : 'Skip'}
                {!isReviewingSkipped && skippedQuestions.length > 0 && (
                  <span className="text-xs block text-orange-600">({skippedQuestions.length} skipped)</span>
                )}
              </button>
              <button
                className={`flex-1 py-3 rounded-xl font-bold text-lg transition-colors
                  ${inputValue.trim() && !checked ? 'bg-blue-500 text-white hover:bg-blue-600' : 'bg-blue-200 text-white cursor-not-allowed'}
                  ${checked ? 'opacity-60' : ''}`}
                onClick={() => {
                  if (!checked && inputValue.trim()) handleCheck();
                }}
                disabled={checked || !inputValue.trim()}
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