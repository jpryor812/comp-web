'use client';

import { useState, useEffect } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { ArrowLeft, BookOpen, CheckCircle, ChevronLeft, ChevronRight } from 'lucide-react';
import { educationModules, EducationModule, Lesson } from '@/data/educationData';
import ReactMarkdown from 'react-markdown';

// Define Quiz types
interface QuizOption {
  id: string;
  text: string;
}

interface Quiz {
  type: "quiz";
  question: string;
  options: QuizOption[];
  correctAnswer: string;
}

export default function LessonPage() {
  const params = useParams();
  const router = useRouter();
  const [lesson, setLesson] = useState<Lesson | null>(null);
  const [module, setModule] = useState<EducationModule | null>(null);
  const [currentPage, setCurrentPage] = useState(0);
  const [pages, setPages] = useState<any[]>([]);
  
  // Quiz state
  const [selectedAnswer, setSelectedAnswer] = useState<string | null>(null);
  const [hasSubmitted, setHasSubmitted] = useState(false);
  const [isCorrect, setIsCorrect] = useState(false);
  
  // Add a new state for the popup
  const [showReviewPopup, setShowReviewPopup] = useState(false);
  
  // Module reward amount
  const moduleReward = 1;
  
  // Get current lesson earnings
  const currentLessonEarnings = lesson?.earnings || 1;
  
  // Investing account state
  const [accountValue, setAccountValue] = useState(193);
  
  // Earnings popup state
  const [showEarningsPopup, setShowEarningsPopup] = useState(false);

  useEffect(() => {
    if (!params.id) return;
    
    // Find the lesson based on the ID
    for (const mod of educationModules) {
      if (mod.lessonsList) { 
        const foundLesson = mod.lessonsList.find((lesson: Lesson) => lesson.id === params.id);
        if (foundLesson) {
          setLesson(foundLesson);
          setModule(mod);
          
          // Handle content
          if (foundLesson.content) {
            if (Array.isArray(foundLesson.content)) {
              setPages(foundLesson.content);
            } else if (typeof foundLesson.content === 'string') {
              const contentSplit = foundLesson.content.split(/(?=# )/g);
              setPages(contentSplit);
            } else {
              setPages([]);
            }
          } else {
            setPages([]);
          }
          
          break;
        }
      }
    }
  }, [params.id]);

  // Reset quiz state when changing pages
  useEffect(() => {
    setSelectedAnswer(null);
    setHasSubmitted(false);
    setIsCorrect(false);
  }, [currentPage]);

  if (!lesson) {
    return (
      <div className="min-h-screen bg-white p-8">
        <p>Lesson not found</p>
      </div>
    );
  }

  // Calculate progress percentage
  const progressPercentage = pages.length > 0 ? ((currentPage + 1) / pages.length) * 100 : 0;
  
  // Check if current page is a quiz
  const isQuizPage = pages[currentPage] && typeof pages[currentPage] === 'object' && pages[currentPage].type === 'quiz';
  const currentQuiz = isQuizPage ? pages[currentPage] as Quiz : null;
  
  // Check if we're at the end of the lesson and find next lesson/module
  const isAtLastPage = currentPage === pages.length - 1;
  const currentModuleIndex = educationModules.findIndex(mod => mod.id === module?.id);
  const currentLessonIndex = module?.lessonsList?.findIndex(l => l.id === lesson?.id) ?? -1;
  
  // Check for next lesson in current module
  const nextLessonInModule = module?.lessonsList && currentLessonIndex !== -1 && currentLessonIndex < module.lessonsList.length - 1
    ? module.lessonsList[currentLessonIndex + 1]
    : null;
    
  // Check for next module (only if no more lessons in current module)
  const nextModule = !nextLessonInModule && currentModuleIndex !== -1 && currentModuleIndex < educationModules.length - 1 
    ? educationModules[currentModuleIndex + 1] 
    : null;
    
  // Show next button when quiz is answered correctly
  const shouldShowNextButton = isAtLastPage && isQuizPage && hasSubmitted && isCorrect && (nextLessonInModule || (nextModule && !nextModule.locked));

  // Function to handle quiz submission
  const handleSubmitQuiz = () => {
    if (selectedAnswer) {
      setHasSubmitted(true);
      const correct = selectedAnswer === currentQuiz?.correctAnswer;
      setIsCorrect(correct);
      
      if (correct) {
        setShowEarningsPopup(true);
        setTimeout(() => {
          setAccountValue(prev => prev + currentLessonEarnings);
          setShowEarningsPopup(false);
        }, 2000);
      } else {
        setTimeout(() => {
          setShowReviewPopup(true);
        }, 800);
      }
    }
  };

  // Function to handle review action
  const handleReviewAgain = () => {
    setShowReviewPopup(false);
    setCurrentPage(0);
  };

  // Function to navigate to next lesson or module
  const handleNextModule = () => {
    if (nextLessonInModule) {
      router.push(`/lesson/${nextLessonInModule.id}`);
    } else if (nextModule && nextModule.lessonsList && nextModule.lessonsList.length > 0) {
      router.push(`/lesson/${nextModule.lessonsList[0].id}`);
    }
  };

  return (
    <div className="min-h-screen bg-white">
      {/* Account row */}
      <div className="flex justify-end px-5 py-2 border-b border-gray-200">
        <div className="flex items-center bg-white/90 px-3 py-1.5 rounded-xl shadow-sm">
          <span className="text-xs font-semibold text-emerald-600 mr-1">Account</span>
          <span className="text-xs font-extrabold text-emerald-600">${accountValue}</span>
        </div>
      </div>
      
      {/* Header */}
      <div className="flex items-center px-5 py-4 border-b border-gray-200">
        <button 
          className="p-1"
          onClick={() => router.back()}
        >
          <ArrowLeft className="h-6 w-6 text-gray-800" />
        </button>
        
        <div className="ml-3 flex-1">
          <p className="text-xs text-gray-500">{module?.title}</p>
          <h1 className="text-lg font-semibold text-gray-800">{lesson.title}</h1>
        </div>
        
        <div className={`w-11 h-11 rounded-full flex items-center justify-center ml-3 ${module?.iconBg || 'bg-purple-600'}`}>
          <BookOpen className="h-5.5 w-5.5 text-white" />
        </div>
      </div>
      
      {/* Progress bar */}
      <div className="px-5 py-4 bg-white">
        <div className="h-3 bg-gray-200 rounded-full overflow-hidden">
          <div 
            className="h-full bg-emerald-500 rounded-full transition-all duration-300"
            style={{ width: `${progressPercentage}%` }}
          />
        </div>
        
        {/* Earnings badge */}
        <div className="absolute right-10 top-6 bg-emerald-500 rounded-lg px-2 py-1 shadow-lg border-2 border-white z-10">
          <span className="text-xs font-extrabold text-white">${moduleReward}</span>
        </div>
      </div>
      
      {/* Content */}
      <div className={`flex-1 ${isQuizPage ? 'bg-gradient-to-br from-green-50 to-green-100' : 'bg-gradient-to-br from-purple-50 to-yellow-50'}`}>
        <div className="p-3">
          <div className="bg-white rounded-2xl p-4 shadow-sm">
            {isQuizPage ? (
              <div className="p-2">
                <img 
                  src="/images/stock-animated-header-image.avif"
                  alt="Quiz header"
                  className="w-full h-48 object-contain mb-4"
                />
                
                <p className="text-lg font-semibold text-gray-700 mb-6 leading-relaxed">
                  {currentQuiz?.question}
                </p>
                
                <div className="space-y-3 mb-6">
                  {currentQuiz?.options.map((option) => (
                    <button
                      key={option.id}
                      className={`w-full flex items-center justify-between p-4 rounded-2xl border ${
                        selectedAnswer === option.id 
                          ? 'border-purple-600 bg-purple-50' 
                          : 'border-gray-200 bg-gray-50'
                      } ${
                        hasSubmitted && isCorrect && option.id === currentQuiz.correctAnswer
                          ? 'border-green-500 bg-green-50'
                          : ''
                      } ${
                        hasSubmitted && selectedAnswer === option.id && !isCorrect
                          ? 'border-red-500 bg-red-50'
                          : ''
                      }`}
                      onClick={() => {
                        if (!hasSubmitted) {
                          setSelectedAnswer(option.id);
                          const correct = option.id === currentQuiz?.correctAnswer;
                          setIsCorrect(correct);
                          setHasSubmitted(true);
                          
                          if (correct) {
                            setShowEarningsPopup(true);
                            setTimeout(() => {
                              setAccountValue(prev => prev + currentLessonEarnings);
                              setShowEarningsPopup(false);
                            }, 2000);
                          } else {
                            setTimeout(() => {
                              setShowReviewPopup(true);
                            }, 800);
                          }
                        }
                      }}
                      disabled={hasSubmitted}
                    >
                      <div className="flex-1 text-left">
                        <p className="text-base text-gray-700">{option.text}</p>
                      </div>
                      
                      <div className={`w-6 h-6 border rounded-full flex items-center justify-center ml-3 ${
                        selectedAnswer === option.id 
                          ? 'border-purple-600 bg-purple-50' 
                          : 'border-gray-200'
                      }`}>
                        {selectedAnswer === option.id && (
                          <div className="w-4 h-4 rounded-full bg-purple-600" />
                        )}
                      </div>
                    </button>
                  ))}
                </div>
                
                {hasSubmitted && (
                  <div className="p-4 rounded-lg bg-gray-50">
                    <p className={`text-lg font-semibold ${
                      isCorrect ? 'text-emerald-600' : 'text-red-500'
                    }`}>
                      {isCorrect ? "Correct! Well done!" : "Not quite right. Try reviewing the lesson again."}
                    </p>
                  </div>
                )}
              </div>
            ) : (
              <div className="prose prose-lg max-w-none">
                <ReactMarkdown>
                  {typeof pages[currentPage] === 'string' 
                    ? pages[currentPage].replace(/^(# )?Page \d+:?\s*/i, '') 
                    : typeof lesson?.content === 'string' 
                      ? lesson.content 
                      : ''}
                </ReactMarkdown>
              </div>
            )}
          </div>
        </div>
      </div>
      
      {/* Bottom navigation */}
      {pages.length > 1 && (
        <div className="flex justify-between items-center px-10 py-4 bg-white border-t border-gray-200">
          <button 
            className={`w-12 h-12 rounded-full flex items-center justify-center ${
              currentPage === 0 ? 'bg-gray-100 opacity-50' : 'bg-gray-100'
            }`}
            onClick={() => setCurrentPage(prev => Math.max(0, prev - 1))}
            disabled={currentPage === 0}
          >
            <ChevronLeft className={`h-6 w-6 ${
              currentPage === 0 ? 'text-gray-400' : 'text-gray-800'
            }`} />
          </button>
          
          <span className="text-sm text-gray-500">
            {currentPage + 1} / {pages.length}
          </span>
          
          <button 
            className={`w-12 h-12 rounded-full flex items-center justify-center ${
              (currentPage === pages.length - 1 && !shouldShowNextButton) || (isQuizPage && !hasSubmitted)
                ? 'bg-gray-100 opacity-50'
                : shouldShowNextButton
                ? 'bg-emerald-500'
                : 'bg-gray-100'
            }`}
            onClick={() => {
              if (shouldShowNextButton) {
                handleNextModule();
              } else {
                setCurrentPage(prev => Math.min(pages.length - 1, prev + 1));
              }
            }}
            disabled={
              (currentPage === pages.length - 1 && !shouldShowNextButton) || 
              (isQuizPage && !hasSubmitted)
            }
          >
            <ChevronRight className={`h-6 w-6 ${
              shouldShowNextButton 
                ? 'text-white'
                : (currentPage === pages.length - 1 && !shouldShowNextButton) || (isQuizPage && !hasSubmitted)
                ? 'text-gray-400'
                : 'text-gray-800'
            }`} />
          </button>
        </div>
      )}

      {/* Review popup */}
      {showReviewPopup && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
          <div className="w-4/5 bg-white rounded-2xl p-6 text-center shadow-xl">
            <h2 className="text-2xl font-bold text-red-500 mb-4">Not Quite</h2>
            <p className="text-base text-gray-700 mb-6">
              Let's review the material again to better understand this concept.
            </p>
            <button
              className="w-full bg-purple-600 text-white py-3.5 px-6 rounded-xl font-semibold"
              onClick={handleReviewAgain}
            >
              Review Again
            </button>
          </div>
        </div>
      )}

      {/* Earnings popup */}
      {showEarningsPopup && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
          <div className="bg-white rounded-2xl p-6 text-center shadow-xl animate-fade-in">
            <h2 className="text-2xl font-bold text-red-500 mb-4">🎉 Great Job!</h2>
            <p className="text-lg font-semibold text-gray-800 mb-2">+${currentLessonEarnings}</p>
            <p className="text-base text-gray-700">Added to your account</p>
          </div>
        </div>
      )}
    </div>
  );
} 