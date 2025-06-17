'use client';

import React, { useEffect, useState, useCallback } from 'react';
import financialRatioEasyQuestions, { FinancialRatioQuestion } from './questions';

// Utility to shuffle and pick N items
function getRandomQuestions<T>(arr: T[], n: number): T[] {
  const shuffled = [...arr].sort(() => 0.5 - Math.random());
  return shuffled.slice(0, n);
}

const TOTAL_QUESTIONS = 20;
const MAX_LIVES = 3;

const getChoiceLetter = (idx: number) => String.fromCharCode(65 + idx); // A, B, C, ...

const funColors = [
  'bg-blue-200',
  'bg-pink-200',
  'bg-green-200',
  'bg-yellow-200',
  'bg-purple-200',
  'bg-orange-200',
];

export default function FinancialRatiosEasyQuiz() {
  const [questions, setQuestions] = useState<FinancialRatioQuestion[]>([]);
  const [current, setCurrent] = useState(0);
  const [lives, setLives] = useState(MAX_LIVES);
  const [userAnswers, setUserAnswers] = useState<{ id: string; correct: boolean; userAnswer: any }[]>([]);
  const [selected, setSelected] = useState<any>(null);
  const [showFeedback, setShowFeedback] = useState(false);
  const [isCorrect, setIsCorrect] = useState<boolean | undefined>(undefined);
  const [inputValue, setInputValue] = useState('');

  // On mount, pick random questions
  useEffect(() => {
    setQuestions(getRandomQuestions(financialRatioEasyQuestions, TOTAL_QUESTIONS));
  }, []);

  // Keyboard navigation
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'ArrowRight') {
        if (showFeedback && isCorrect) handleNext();
      } else if (e.key === 'ArrowLeft') {
        if (current > 0) setCurrent((c) => c - 1);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [showFeedback, isCorrect, current]);

  if (questions.length === 0) {
    return <div className="flex items-center justify-center h-screen text-2xl font-bold">Loading...</div>;
  }

  const q = questions[current];

  const handleAnswer = (answer: any) => {
    let correct = false;
    if (q.type === 'formula_mcq' || q.type === 'classification') {
      correct = answer === q.answer;
    } else if (q.type === 'numeric_calc') {
      const num = parseFloat(answer);
      correct = Math.abs(num - q.answer) <= q.tolerance;
    } else if (q.type === 'true_false') {
      correct = answer === q.answer;
    }
    setIsCorrect(correct);
    setShowFeedback(true);
    setSelected(answer);
    if (!correct) setLives((l) => l - 1);
    setUserAnswers((prev) => {
      const copy = [...prev];
      copy[current] = { id: q.id, correct, userAnswer: answer };
      return copy;
    });
  };

  const handleNext = () => {
    setShowFeedback(false);
    setIsCorrect(undefined);
    setSelected(null);
    setInputValue('');
    if (current < questions.length - 1) {
      setCurrent((c) => c + 1);
    }
  };

  // Game over or complete
  if (lives <= 0) {
    return (
      <div className="flex flex-col items-center justify-center h-screen text-center">
        <h1 className="text-4xl font-bold mb-4 text-red-500">Game Over</h1>
        <p className="mb-4">You ran out of lives! Try again?</p>
        <button className="px-6 py-2 bg-blue-500 text-white rounded-lg" onClick={() => { setLives(MAX_LIVES); setCurrent(0); setUserAnswers([]); }}>Restart</button>
      </div>
    );
  }
  if (current === questions.length) {
    const correctCount = userAnswers.filter((a) => a && a.correct).length;
    return (
      <div className="flex flex-col items-center justify-center h-screen text-center">
        <h1 className="text-4xl font-bold mb-4 text-green-500">Quiz Complete!</h1>
        <p className="mb-2">You got <span className="font-bold">{correctCount}</span> out of {questions.length} correct.</p>
        <p className="mb-4">Lives left: <span className="font-bold">{lives}</span></p>
        <button className="px-6 py-2 bg-blue-500 text-white rounded-lg" onClick={() => { setLives(MAX_LIVES); setCurrent(0); setUserAnswers([]); }}>Play Again</button>
      </div>
    );
  }

  // Fun color for each question
  const color = funColors[current % funColors.length];

  return (
    <div className={`min-h-screen flex flex-col items-center justify-center ${color} transition-all duration-300`}>
      <div className="w-full max-w-xl bg-white rounded-xl shadow-lg p-8 relative">
        <div className="absolute top-4 right-4 flex gap-2">
          {[...Array(MAX_LIVES)].map((_, i) => (
            <span key={i} className={`w-5 h-5 rounded-full inline-block ${i < lives ? 'bg-red-400' : 'bg-gray-200'}`}></span>
          ))}
        </div>
        <div className="mb-2 text-sm text-gray-500">Question {current + 1} / {questions.length}</div>
        <h2 className="text-2xl font-bold mb-6">{q.prompt}</h2>
        {/* Render answer options */}
        {q.type === 'formula_mcq' || q.type === 'classification' ? (
          <div className="flex flex-col gap-3">
            {q.choices.map((choice, idx) => (
              <button
                key={idx}
                className={`px-4 py-3 rounded-lg border text-left font-semibold transition-all duration-150
                  ${selected === idx ? (isCorrect ? 'bg-green-300 border-green-500' : 'bg-red-300 border-red-500') : 'bg-gray-100 border-gray-300 hover:bg-blue-100'}
                  ${showFeedback && idx === q.answer ? 'ring-2 ring-green-400' : ''}`}
                disabled={showFeedback && isCorrect}
                onClick={() => handleAnswer(idx)}
              >
                <span className="mr-2 text-gray-400">{getChoiceLetter(idx)}.</span> {choice}
              </button>
            ))}
          </div>
        ) : q.type === 'numeric_calc' ? (
          <form
            className="flex gap-2 items-center"
            onSubmit={e => {
              e.preventDefault();
              handleAnswer(inputValue);
            }}
          >
            <input
              type="number"
              step="any"
              className="border rounded-lg px-4 py-2 text-lg w-32"
              value={inputValue}
              onChange={e => setInputValue(e.target.value)}
              disabled={showFeedback && isCorrect}
              autoFocus
            />
            <button
              type="submit"
              className="px-4 py-2 bg-blue-500 text-white rounded-lg font-bold"
              disabled={showFeedback && isCorrect}
            >Submit</button>
          </form>
        ) : q.type === 'true_false' ? (
          <div className="flex gap-6 justify-center">
            {[true, false].map((val, idx) => (
              <button
                key={val ? 'true' : 'false'}
                className={`px-8 py-3 rounded-lg border text-xl font-bold transition-all duration-150
                  ${selected === val ? (isCorrect ? 'bg-green-300 border-green-500' : 'bg-red-300 border-red-500') : 'bg-gray-100 border-gray-300 hover:bg-blue-100'}
                  ${showFeedback && val === q.answer ? 'ring-2 ring-green-400' : ''}`}
                disabled={showFeedback && isCorrect}
                onClick={() => handleAnswer(val)}
              >
                {val ? 'True' : 'False'}
              </button>
            ))}
          </div>
        ) : null}
        {/* Feedback and navigation */}
        {showFeedback && (
          <div className="mt-6 text-center">
            {isCorrect ? (
              <>
                <div className="text-green-600 font-bold text-lg mb-2">Correct!</div>
                <button
                  className="px-6 py-2 bg-blue-500 text-white rounded-lg font-bold"
                  onClick={handleNext}
                >
                  Next Question &rarr;
                </button>
              </>
            ) : (
              <div className="text-red-600 font-bold text-lg">Incorrect! {lives - 1 > 0 ? `Try again. Lives left: ${lives - 1}` : 'No lives left.'}</div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
