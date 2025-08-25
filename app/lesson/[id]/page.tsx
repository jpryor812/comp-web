'use client';

import { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { supabase, fetchQuizQuestions, fetchQuizOptions, fetchEducationLessons, fetchEducationParagraphs, fetchLessonQuotes } from '@/utils/supabase';
import { Trophy, ArrowRight, Check, ArrowLeft } from 'lucide-react';
import confetti from 'canvas-confetti';

export default function LessonPage() {
  const params = useParams();
  const router = useRouter();
  const [lesson, setLesson] = useState<{ title: string; content: string } | null>(null);
  const [paragraphs, setParagraphs] = useState<any[]>([]);
  const [currentParagraphIndex, setCurrentParagraphIndex] = useState(0);
  const [readParagraphs, setReadParagraphs] = useState<Set<number>>(new Set());
  const [loading, setLoading] = useState(true);

  // Quiz state
  const [showQuiz, setShowQuiz] = useState(false);
  const [questions, setQuestions] = useState<any[]>([]);
  const [options, setOptions] = useState<any[]>([]);
  const [currentQuestionIdx, setCurrentQuestionIdx] = useState(0);
  const [selectedOption, setSelectedOption] = useState<string | null>(null);
  const [checked, setChecked] = useState(false);
  const [isCorrect, setIsCorrect] = useState<boolean | null>(null);

  const [allLessons, setAllLessons] = useState<any[]>([]);
  const [currentLessonIndex, setCurrentLessonIndex] = useState<number>(-1);

  const [quiz, setQuiz] = useState<any>(null);
  const [savingCompletion, setSavingCompletion] = useState(false);
  const [showQuizOverlay, setShowQuizOverlay] = useState(false);
  const [showLessonComplete, setShowLessonComplete] = useState(false);
  const [lessonQuote, setLessonQuote] = useState<any>(null);
  const [lessonReward, setLessonReward] = useState<number>(0);

  // Function to trigger confetti
  const triggerConfetti = () => {
    confetti({
      particleCount: 100,
      spread: 80,
      origin: { y: 0.65, x: 0.58 }
    });
  };



  // Function to show lesson completion
  const showLessonCompletion = async () => {
    try {
      // Fetch a random quote for this lesson
      const quote = await fetchLessonQuotes(params.id as string);
      setLessonQuote(quote);
      
      // Show completion state
      setShowLessonComplete(true);
      
      // Record lesson completion
      const success = await recordLessonCompletion(params.id as string);
      if (!success) {
        console.error('Failed to record lesson completion');
      }
      
      // Set session storage to indicate lesson was just completed
      sessionStorage.setItem('lessonJustCompleted', 'true');
      sessionStorage.setItem('completedLessonId', params.id as string);
    } catch (error) {
      console.error('Error showing lesson completion:', error);
      // Still show completion even if quote fetch fails
      setShowLessonComplete(true);
    }
  };

  // Don't mark first paragraph as read initially - it should only be revealed after moving past it
  // useEffect(() => {
  //   if (paragraphs.length > 0 && readParagraphs.size === 0) {
  //     setReadParagraphs(new Set([0]));
  //   }
  // }, [paragraphs.length, readParagraphs.size]);

  // Function to record lesson completion in database
  const recordLessonCompletion = async (lessonId: string) => {
    try {
      setSavingCompletion(true);
      
      // Get current user
      const { data: { user }, error: userError } = await supabase.auth.getUser();
      if (userError || !user) {
        console.error('User not authenticated:', userError);
        return false;
      }

      // Check if lesson is already completed
      const { data: existingProgress } = await supabase
        .from('education_user_progress')
        .select('id')
        .eq('user_id', user.id)
        .eq('lesson_id', lessonId)
        .eq('completed', true)
        .single();

      if (existingProgress) {
        console.log('Lesson already completed');
        return true;
      }

      // Record lesson completion
      const { error: insertError } = await supabase
        .from('education_user_progress')
        .insert({
          user_id: user.id,
          lesson_id: lessonId,
          completed: true,
          created_at: new Date().toISOString(),
          updated_at: new Date().toISOString()
        });

      if (insertError) {
        console.error('Error recording lesson completion:', insertError);
        return false;
      }

      // Update user's total lesson count in profile
      // First get current count, then increment
      const { data: currentProfile } = await supabase
        .from('profiles')
        .select('total_lessons_completed')
        .eq('user_id', user.id)
        .single();

      const newCount = (currentProfile?.total_lessons_completed || 0) + 1;
      
      const { error: updateError } = await supabase
        .from('profiles')
        .update({ 
          total_lessons_completed: newCount,
          updated_at: new Date().toISOString()
        })
        .eq('user_id', user.id);

      if (updateError) {
        console.error('Error updating profile stats:', updateError);
        // Don't return false here - lesson completion was recorded successfully
      }

      // Trigger celebration
      triggerConfetti();
      
      return true;
    } catch (error) {
      console.error('Error in recordLessonCompletion:', error);
      return false;
    } finally {
      setSavingCompletion(false);
    }
  };

  useEffect(() => {
    async function fetchLessonAndQuiz() {
      if (!params.id) return;
      // Fetch lesson
      const { data: lessonData } = await supabase
        .from('education_lessons')
        .select('id, title, content, chapter_id, order_index, reward')
        .eq('id', params.id)
        .single();
      setLesson(lessonData);
      setLessonReward(lessonData?.reward || 0);

      // Fetch paragraphs for this lesson
      const paragraphsData = await fetchEducationParagraphs(params.id as string);
      setParagraphs(paragraphsData);
      
      // Check for paragraph index in URL search params
      const urlParams = new URLSearchParams(window.location.search);
      const paragraphIndex = urlParams.get('paragraph');
      if (paragraphIndex && !isNaN(Number(paragraphIndex))) {
        const index = Math.min(Number(paragraphIndex), paragraphsData.length - 1);
        setCurrentParagraphIndex(index);
        // Mark all paragraphs up to this index as read
        const readSet = new Set<number>();
        for (let i = 0; i <= index; i++) {
          readSet.add(i);
        }
        setReadParagraphs(readSet);
      } else {
        setCurrentParagraphIndex(0);
      }

      // Fetch all lessons in this chapter
      if (lessonData?.chapter_id) {
        const lessons = await fetchEducationLessons();
        const chapterLessons = lessons
          .filter((l: any) => l.chapter_id === lessonData.chapter_id)
          .sort((a: any, b: any) => a.order_index - b.order_index);
        setAllLessons(chapterLessons);
        const idx = chapterLessons.findIndex((l: any) => l.id === params.id);
        setCurrentLessonIndex(idx);
      }

        // Fetch quizzes for this lesson (we'll check paragraph-specific quizzes)
  const { data: quizData } = await supabase
    .from('education_quizzes')
    .select('id, paragraph_id')
    .eq('lesson_id', params.id);
  setQuiz(quizData);

      if (quizData && quizData.length > 0) {
        // We'll handle quiz fetching when we need it for specific paragraphs
        // For now, just store the quiz data
        console.log('Found quizzes for lesson:', quizData);
      }

      setLoading(false);
    }
    fetchLessonAndQuiz();
  }, [params.id]);

  if (loading) return <div>Loading...</div>;
  if (!lesson) return <div>Lesson not found.</div>;

  // Helper to get options for a question
  const getOptions = (questionId: string) =>
    options.filter(opt => opt.question_id === questionId);

  // Helper to check if current paragraph has a quiz and fetch it
  const checkAndFetchParagraphQuiz = async (paragraphId: string) => {
    if (!quiz || !Array.isArray(quiz)) return false;
    
    const paragraphQuiz = quiz.find(q => q.paragraph_id === paragraphId);
    if (!paragraphQuiz) return false;
    
    try {
      // Fetch questions for this specific quiz
      const { data: questionsData } = await supabase
        .from('education_quiz_questions')
        .select('*')
        .eq('quiz_id', paragraphQuiz.id)
        .order('order_index', { ascending: true });
      
      if (questionsData && questionsData.length > 0) {
        setQuestions(questionsData);
        
        // Fetch options for all questions
        const questionIds = questionsData.map(q => q.id);
        const optionsData = await fetchQuizOptions(questionIds);
        setOptions(optionsData ?? []);
        
        return true;
      }
    } catch (error) {
      console.error('Error fetching paragraph quiz:', error);
    }
    
    return false;
  };

  // Calculate progress
  let totalSteps = paragraphs.length;
  let currentStep = currentParagraphIndex + 1; // 1-based

  if (showQuiz && totalSteps > 0) {
    // If on quiz, count as the next step
    currentStep = paragraphs.length + 1;
    totalSteps = paragraphs.length + 1; // paragraphs + quiz
  }
  
  if (showLessonComplete) {
    // If lesson is complete, show 100%
    currentStep = totalSteps;
  }
  
  const progressPercent = Math.min((currentStep / totalSteps) * 100, 100);

  return (
    <div className="max-w-6xl mx-auto p-8">
      <div className="w-full max-w-6xl mx-auto flex items-center px-2 pt-2 pb-4">
        <div className="flex-1 mr-2">
          <div className="w-full h-3 bg-gray-200 rounded-full relative">
            <div
              className="h-3 bg-green-500 rounded-full transition-all duration-300"
              style={{ width: `${progressPercent}%` }}
            />
          </div>
        </div>
        <Trophy className="h-6 w-6 text-yellow-500 ml-2" />
      </div>
      {!showQuiz ? (
        <div className="flex gap-8">
                    {/* Main Content - Left Side */}
          {!showLessonComplete ? (
            <div className="flex-1">
              <div className="bg-white rounded-xl shadow-lg p-8 mb-6 relative overflow-hidden min-h-[400px] transition-all duration-500">
                <h1 className={`text-2xl font-bold mb-4 transition-all duration-500 ${
                  showQuizOverlay ? 'opacity-0' : 'opacity-100'
                }`}>{lesson.title}</h1>
                
                {/* Paragraph Content */}
                <div className={`transition-all duration-500 ease-in-out min-h-[300px] ${
                  showQuizOverlay ? 'transform -translate-y-full opacity-0' : 'transform translate-y-0 opacity-100'
                }`}>
                  {paragraphs.length > 0 ? (
                    <>
                      <div className="prose text-lg" style={{ whiteSpace: 'pre-wrap' }}>
                        {paragraphs[currentParagraphIndex]?.content || 'No content available'}
                      </div>
                    </>
                  ) : (
                    <div className="prose text-lg text-gray-500">
                      No paragraphs available for this lesson.
                    </div>
                  )}
                </div>
                
                {/* Quiz Content */}
                <div className={`absolute inset-0 p-8 transition-all duration-500 ease-in-out ${
                  showQuizOverlay ? 'transform translate-x-0 opacity-100' : 'transform -translate-x-full opacity-0'
                }`}>
                  <div className="min-h-full flex flex-col">
                    <div className="mb-6">
                      <div className="text-2xl font-extrabold text-gray-900 mb-6">
                        {questions[currentQuestionIdx]?.question_text || 'Loading question...'}
                      </div>
                    <div className="flex flex-col gap-4">
                      {getOptions(questions[currentQuestionIdx]?.id || '').map(opt => (
                        <button
                          key={opt.id}
                          className={`w-full text-left px-6 py-4 rounded-xl border-2 font-semibold text-lg transition-all
                            ${selectedOption === opt.id ? 'border-blue-500 bg-blue-50' : 'border-gray-200 bg-gray-50 hover:border-blue-300'}
                            ${checked && selectedOption === opt.id && !isCorrect ? 'border-red-500 bg-red-50' : ''}
                            ${checked && selectedOption === opt.id && isCorrect ? 'border-green-500 bg-green-50' : ''}`}
                          disabled={checked}
                          onClick={() => {
                            if (!checked) setSelectedOption(opt.id);
                          }}
                        >
                          {opt.option_text}
                        </button>
                      ))}
                    </div>
                  </div>
                  
                  {/* Feedback */}
                  {checked && (
                    <div className="mb-4 text-center">
                      {isCorrect ? (
                        <div className="text-green-600 font-bold text-lg mb-1 animate-pulse">Correct! 🎉</div>
                      ) : (
                        <div className="text-yellow-500 font-bold text-lg mb-1">Not Quite. Let's Review the Lesson Again!</div>
                      )}
                    </div>
                  )}
                  

                </div>
              </div>
            </div>
            
            {/* Next button with arrow */}
            <div className="flex justify-end">
              <button
                className="bg-purple-600 text-white px-6 py-3 rounded-xl font-semibold flex items-center gap-2 hover:bg-purple-700 transition-colors"
                disabled={savingCompletion}
                onClick={async () => {
                  // If quiz is showing, handle quiz logic
                  if (showQuizOverlay) {
                    // If quiz is checked and correct, move to next paragraph
                    if (checked && isCorrect) {
                      // Close quiz and move to next paragraph
                      setShowQuizOverlay(false);
                      setCurrentQuestionIdx(0);
                      setSelectedOption(null);
                      setChecked(false);
                      setIsCorrect(null);
                      
                      // Mark current paragraph as read and go to next
                      setReadParagraphs(prev => new Set([...prev, currentParagraphIndex]));
                      if (currentParagraphIndex < paragraphs.length - 1) {
                        setCurrentParagraphIndex(currentParagraphIndex + 1);
                      } else if (currentLessonIndex !== -1 && allLessons.length > 0 && currentLessonIndex < allLessons.length - 1) {
                        const nextLessonId = allLessons[currentLessonIndex + 1].id;
                        router.push(`/lesson/${nextLessonId}`);
                      } else {
                        // Show lesson completion
                        await showLessonCompletion();
                        return;
                      }
                      return;
                    }
                    
                    // If quiz is not checked yet, check the answer
                    if (!checked) {
                      if (!selectedOption) return;
                      setChecked(true);
                      const correct = getOptions(questions[currentQuestionIdx]?.id || '').find(opt => opt.id === selectedOption)?.is_correct;
                      setIsCorrect(!!correct);
                      
                      // Trigger confetti if answer is correct
                      if (correct) {
                        triggerConfetti();
                      }
                      return;
                    }
                    
                    // If quiz is checked but incorrect, go back to paragraph
                    if (checked && !isCorrect) {
                      setShowQuizOverlay(false);
                      setCurrentQuestionIdx(0);
                      setSelectedOption(null);
                      setChecked(false);
                      setIsCorrect(null);
                      return;
                    }
                  }
                  
                  // Check if current paragraph has a quiz
                  const currentParagraph = paragraphs[currentParagraphIndex];
                  if (currentParagraph) {
                    const hasQuiz = await checkAndFetchParagraphQuiz(currentParagraph.id);
                    if (hasQuiz) {
                      // Reset quiz state for new paragraph
                      setCurrentQuestionIdx(0);
                      setSelectedOption(null);
                      setChecked(false);
                      setIsCorrect(null);
                      setShowQuizOverlay(true);
                      return;
                    }
                  }
                  
                  // If there are more paragraphs, go to next paragraph
                  if (paragraphs.length > 0 && currentParagraphIndex < paragraphs.length - 1) {
                    // Mark current paragraph as read before moving to next
                    // This will reveal its key point in the right panel
                    setReadParagraphs(prev => new Set([...prev, currentParagraphIndex]));
                    setCurrentParagraphIndex(currentParagraphIndex + 1);
                    return;
                  }
                  
                                        // If we're at the last paragraph and no quiz, show completion
                      if (currentParagraphIndex === paragraphs.length - 1) {
                        await showLessonCompletion();
                        return;
                      }
                }}
              >
                {savingCompletion ? 'Saving...' : 
                  showQuizOverlay && checked && isCorrect ? 'Next' : 
                  showQuizOverlay && checked && !isCorrect ? 'Back' :
                  showQuizOverlay ? 'Check' : 'Next'}
                {showQuizOverlay && checked && isCorrect ? <ArrowRight className="h-4 w-4" /> : 
                 showQuizOverlay && checked && !isCorrect ? <ArrowLeft className="h-4 w-4" /> :
                 showQuizOverlay ? <Check className="h-4 w-4" /> : <ArrowRight className="h-4 w-4" />}
              </button>
            </div>
          </div>
          ) : (
            /* Lesson Completion UI */
            <div className="flex-1 lesson-completion-ui">
              <div className="text-center pt-16">
                {lessonQuote && (
                  <div className="mb-12 animate-fade-in-up">
                    <blockquote className="text-4xl italic font-bold text-black leading-relaxed">
                      {lessonQuote.content}
                    </blockquote>
                  </div>
                )}
                
                <div className="animate-fade-in-up-delayed">

                  <button
                    onClick={async () => {
                      // Add a small delay to let user see the completion
                      await new Promise(resolve => setTimeout(resolve, 800));
                      
                      // Add slide-down animation class to the completion UI
                      const completionUI = document.querySelector('.lesson-completion-ui');
                      if (completionUI) {
                        completionUI.classList.add('slide-down');
                      }
                      
                      // Wait for animation to complete, then navigate
                      setTimeout(async () => {
                        // Navigate to education page
                        router.push('/education');
                      }, 500);
                    }}
                    className={`text-xl px-8 py-3 rounded-xl font-semibold flex items-center gap-2 mx-auto transition-colors ${
                      lessonReward > 0 
                        ? 'text-white bg-yellow-500 hover:bg-yellow-600' 
                        : 'text-white bg-purple-600 hover:bg-purple-700'
                    }`}
                  >
                    {lessonReward > 0 ? '🎉 Complete Level and Earn Reward' : '🎉 Complete Lesson'}
                    <ArrowRight className="h-5 w-5" />
                  </button>
                </div>
                

              </div>
            </div>
          )}

          {/* Notebook Panel - Right Side */}
          <div className={`w-[420px] flex-shrink-0 transition-all duration-700 ease-out ${
            showLessonComplete ? 'animate-slide-up-keypoints' : ''
          }`}>
            <div className="bg-white rounded-xl shadow-lg p-4 border-2 border-gray-200">
              <h3 className="text-lg font-bold mb-4 text-gray-800">
                {showLessonComplete ? '📚 All Key Points' : '📓 Key Points'}
              </h3>
              
              {/* Notebook Lines */}
              <div className="space-y-2">
                {paragraphs.map((paragraph, index) => (
                  <div 
                    key={paragraph.id}
                    className={`relative p-2 rounded-lg transition-all duration-200 cursor-pointer ${
                      showLessonComplete 
                        ? 'bg-green-50 border border-green-200' // All completed when lesson is done
                        : index === currentParagraphIndex 
                          ? 'bg-blue-50 border-2 border-blue-300 shadow-md' 
                          : readParagraphs.has(index)
                            ? 'bg-green-50 border border-green-200 hover:bg-green-100'
                            : 'bg-gray-50 border border-gray-200 hover:bg-gray-100'
                    }`}
                    onClick={() => {
                      if (!showLessonComplete) {
                        setCurrentParagraphIndex(index);
                      }
                    }}
                  >
                    {/* Notebook line background */}
                    <div className="absolute inset-0 bg-gradient-to-b from-transparent via-gray-100 to-transparent opacity-20 rounded-lg"></div>
                    
                    {/* Content */}
                    <div className="relative z-10">
                      <div className="flex items-start gap-3">
                        <div className={`w-6 h-6 rounded-full flex items-center justify-center text-sm font-semibold ${
                          showLessonComplete 
                            ? 'bg-green-500 text-white' // All completed
                            : index === currentParagraphIndex 
                              ? 'bg-blue-500 text-white' 
                              : readParagraphs.has(index)
                                ? 'bg-green-500 text-white'
                                : 'bg-gray-300 text-gray-600'
                        }`}>
                          {index + 1}
                        </div>
                        <div className="flex-1">
                          <div className={`text-sm font-medium text-gray-800 leading-relaxed transition-all duration-700 ease-out ${
                            showLessonComplete || readParagraphs.has(index) || index < currentParagraphIndex
                              ? 'blur-0 opacity-100' // Show all key points when lesson is complete
                              : 'blur-sm select-none opacity-60'
                          }`}>
                            {showLessonComplete || readParagraphs.has(index) || index < currentParagraphIndex
                              ? (paragraph.main_idea || `Paragraph ${index + 1}`)
                              : 'Key point will be revealed...'
                            }
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      ) : (
        <div className="fixed inset-0 z-50 flex items-end justify-center pointer-events-none"></div>
      )}  
      

    </div>
  );
} 