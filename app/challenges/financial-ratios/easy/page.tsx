'use client';

import React, { useEffect, useState } from 'react';
import financialRatioEasyQuestions, { FinancialRatioQuestion } from './questions';

// Utility to shuffle and pick N items
function getRandomQuestions<T>(arr: T[], n: number): T[] {
  const shuffled = [...arr].sort(() => 0.5 - Math.random());
  return shuffled.slice(0, n);
}

const TOTAL_QUESTIONS = 20;
const MAX_LIVES = 3;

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

  // On mount, pick random questions
  useEffect(() => {
    setQuestions(getRandomQuestions(financialRatioEasyQuestions, TOTAL_QUESTIONS));
  }, []);

  if (questions.length === 0) {
    return <div className="flex items-center justify-center h-screen text-2xl font-bold">Loading...</div>;
  }

  const q = questions[current];
  const progress = ((current) / questions.length) * 100;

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
      if (numStr.endsWith('%')) {
        parsedNum = parseFloat(numStr.replace('%', '').trim()) / 100;
      } else {
        parsedNum = parseFloat(numStr);
      }
      correct = Math.abs(parsedNum - q.answer) <= q.tolerance;
    } else if (q.type === 'true_false') {
      correct = selected === q.answer;
    }
    setIsCorrect(correct);
    setShowFeedback(true);
    setChecked(true);
    if (!correct) setLives((l) => l - 1);
    setUserAnswers((prev) => {
      const copy = [...prev];
      copy[current] = { id: q.id, correct, userAnswer: selected ?? inputValue };
      return copy;
    });
  };

  const handleSkip = () => {
    setShowFeedback(false);
    setIsCorrect(undefined);
    setSelected(null);
    setInputValue('');
    setChecked(false);
    if (current < questions.length - 1) {
      setCurrent((c) => c + 1);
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
    }
  };

  // Game over or complete
  if (lives <= 0) {
    return (
      <div className="flex flex-col items-center justify-center h-screen text-center">
        <h1 className="text-4xl font-bold mb-4 text-red-500">Game Over</h1>
        <p className="mb-4">You ran out of lives! Try again?</p>
        <button className="px-6 py-2 bg-blue-500 text-white rounded-lg" onClick={() => { setLives(MAX_LIVES); setCurrent(0); setUserAnswers([]); setChecked(false); }}>Restart</button>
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
        <button className="px-6 py-2 bg-blue-500 text-white rounded-lg" onClick={() => { setLives(MAX_LIVES); setCurrent(0); setUserAnswers([]); setChecked(false); }}>Play Again</button>
      </div>
    );
  }

  return (
    <div className="h-full flex flex-col items-center justify-start">
      {/* Progress bar and hearts */}
      <div className="w-full max-w-3xl flex items-center justify-between mt-4 mb-2 px-6">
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
            <span key={i} className="text-2xl">
              {i < lives ? '❤️' : '🤍'}
            </span>
          ))}
        </div>
      </div>

      {/* Quiz card */}
      <div className="w-full max-w-xl bg-white rounded-2xl shadow-lg p-8 flex flex-col items-center">
        <div className="mb-2 text-xs text-purple-500 font-bold tracking-wide uppercase">Question {current + 1} / {questions.length}</div>
        <h2 className="text-2xl sm:text-3xl font-extrabold text-gray-900 text-center mb-6 leading-snug">
          {q.prompt}
        </h2>
        {/* Render answer options as cards */}
        {q.type === 'formula_mcq' || q.type === 'classification' ? (
          <div className="grid grid-cols-2 gap-4 w-full mb-6">
            {q.choices.map((choice, idx) => (
              <button
                key={idx}
                className={`flex flex-col items-center justify-center border-2 rounded-xl px-4 py-6 text-lg font-semibold shadow-sm transition-all duration-150
                  ${selected === idx ? 'border-blue-500 bg-blue-50' : 'border-gray-200 bg-gray-50 hover:border-blue-300'}
                  ${checked && selected === idx && !isCorrect && showFeedback ? 'border-red-500 bg-red-50' : ''}
                  ${checked && selected === idx && isCorrect && showFeedback ? 'border-green-500 bg-green-50' : ''}`}
                disabled={checked && isCorrect}
                onClick={() => handleAnswerSelect(idx)}
              >
                <span className="mb-1 text-gray-400 text-base">{getChoiceLetter(idx)}</span>
                {choice}
              </button>
            ))}
          </div>
        ) : q.type === 'numeric_calc' ? (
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
              style={{
                MozAppearance: 'textfield',
              }}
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
          <div className="mb-4 text-center w-full">
            {isCorrect ? (
              <div className="text-green-600 font-bold text-lg mb-2">Correct!</div>
            ) : (
              <div className="text-yellow-400 font-bold text-lg mb-2">
                Not Quite! {q.explanation ? q.explanation + ' ' : ''}
                {lives > 0 ? `Lives left: ${lives}` : 'No lives left.'}
              </div>
            )}
            {lives > 0 && (
              <div className="text-green-600 font-semibold text-base mt-1">Give it another shot!</div>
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
            Skip
          </button>
          <button
            className={`flex-1 py-3 rounded-xl font-bold text-lg transition-colors
              ${selected !== null || (q.type === 'numeric_calc' && inputValue) ? 'bg-blue-500 text-white hover:bg-blue-600' : 'bg-blue-200 text-white cursor-not-allowed'}
              ${checked ? 'opacity-60' : ''}`}
            onClick={() => {
              if (!checked && (selected !== null || (q.type === 'numeric_calc' && inputValue))) handleCheck();
            }}
            disabled={checked || (!((selected !== null) || (q.type === 'numeric_calc' && inputValue)))}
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
  );
}
