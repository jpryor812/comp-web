'use client';

import { useState, useEffect } from 'react';
import { BookOpen, ChevronLeft, ChevronRight, Lock, CheckCircle, ArrowRight } from 'lucide-react';
import { supabase, getUserJournalEntries } from '@/utils/supabase';
import { useRouter } from 'next/navigation';

type JournalEntry = {
  lesson: {
    id: string;
    chapter_id: string;
    title: string;
    content: string;
    order_index: number;
    reward?: number;
  };
  keyPoints: Array<{
    text: string;
    paragraphIndex: number;
  }>;
  completedAt: string | null;
};

export default function JournalPage() {
  const router = useRouter();
  const [completedLessons, setCompletedLessons] = useState<Set<string>>(new Set());
  const [journalEntries, setJournalEntries] = useState<JournalEntry[]>([]);
  const [loading, setLoading] = useState(true);
  const [currentSpread, setCurrentSpread] = useState(0);
  const [totalSpreads, setTotalSpreads] = useState(0);

  useEffect(() => {
    async function fetchData() {
      try {
        // Fetch all lessons with chapter information
        const { data: allLessons, error: lessonsError } = await supabase
          .from('education_lessons')
          .select(`
            id, 
            chapter_id, 
            title, 
            content, 
            order_index, 
            reward,
            education_chapters!inner(
              id,
              order_index
            )
          `)
          .order('education_chapters.order_index', { ascending: true })
          .order('order_index', { ascending: true });

        if (lessonsError) {
          console.error('Error fetching lessons:', lessonsError);
          return;
        }

        // Fetch completed lessons
        const { data: { user } } = await supabase.auth.getUser();
        if (!user) {
          console.error('User not authenticated');
          return;
        }

        const { data: completedProgress, error: progressError } = await supabase
          .from('education_user_progress')
          .select('lesson_id, updated_at')
          .eq('user_id', user.id)
          .eq('completed', true);

        if (progressError) {
          console.error('Error fetching progress:', progressError);
          return;
        }

        // Create a map of completed lesson IDs
        const completedLessonIds = new Set(completedProgress?.map(p => p.lesson_id) || []);
        setCompletedLessons(completedLessonIds);

        // Create journal entries for all lessons
        const allJournalEntries = [];
        
        for (const lesson of allLessons || []) {
          const isCompleted = completedLessonIds.has(lesson.id);
          
          if (isCompleted) {
            // Fetch key points for completed lessons
            const { data: paragraphs, error: paragraphsError } = await supabase
              .from('education_paragraphs')
              .select('main_idea, order_index')
              .eq('lesson_id', lesson.id)
              .not('main_idea', 'is', null)
              .order('order_index', { ascending: true });

            const keyPoints = paragraphs
              ?.map((p, index) => ({
                text: p.main_idea,
                paragraphIndex: p.order_index - 1
              }))
              .filter(p => p.text) || [];

            allJournalEntries.push({
              lesson: {
                id: lesson.id,
                chapter_id: lesson.chapter_id,
                title: lesson.title,
                content: lesson.content,
                order_index: lesson.order_index,
                reward: lesson.reward
              },
              keyPoints,
              completedAt: completedProgress?.find(p => p.lesson_id === lesson.id)?.updated_at || new Date().toISOString()
            });
          } else {
            // Create entry for incomplete lesson with empty key points
            allJournalEntries.push({
              lesson: {
                id: lesson.id,
                chapter_id: lesson.chapter_id,
                title: lesson.title,
                content: lesson.content,
                order_index: lesson.order_index,
                reward: lesson.reward
              },
              keyPoints: [],
              completedAt: null
            });
          }
        }

        setJournalEntries(allJournalEntries);
        setTotalSpreads(Math.ceil(allJournalEntries.length / 2));
      } catch (error) {
        console.error('Error fetching journal data:', error);
      } finally {
        setLoading(false);
      }
    }

    fetchData();
  }, []);

  const leftEntry = journalEntries[currentSpread * 2];
  const rightEntry = journalEntries[currentSpread * 2 + 1];

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-green-50 to-emerald-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-green-600 mx-auto mb-4"></div>
          <p className="text-gray-600">Loading your journal...</p>
        </div>
      </div>
    );
  }

  if (journalEntries.length === 0) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-green-50 to-emerald-50 flex items-center justify-center">
        <div className="text-center max-w-md mx-auto p-8">
          <div className="bg-white rounded-2xl shadow-lg p-8 border-2 border-gray-200">
            <BookOpen className="h-16 w-16 text-gray-400 mx-auto mb-4" />
            <h2 className="text-2xl font-bold text-gray-800 mb-4">Your Learning Journal</h2>
            <p className="text-gray-600 mb-6">
              Complete lessons to unlock key points and build your personal knowledge journal.
            </p>
            <div className="bg-gray-50 rounded-lg p-4 border border-gray-200">
              <p className="text-sm text-gray-500">
                📚 Each completed lesson will add a new page to your journal
              </p>
              <p className="text-sm text-gray-500">
                ✨ Key points are automatically captured from your learning
              </p>
              <p className="text-sm text-gray-500">
                🎯 Track your progress and review important concepts
              </p>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="py-6">
      {/* Journal Content */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex bg-white rounded-2xl shadow-lg border-2 border-gray-200 overflow-hidden">
          {/* Left Page */}
          <div className="flex-1 p-6 border-r border-gray-300 relative">
            {/* Page shadow effect */}
            <div className="absolute top-0 right-0 w-4 h-full bg-gradient-to-l from-gray-200 to-transparent opacity-50"></div>
            
            {leftEntry ? (
              <div className="space-y-3">
                {/* Lesson Header */}
                <div className="border-b border-gray-200 pb-4">
                  <div className="flex items-center justify-between">
                    <div>
                      <h2 className="text-lg font-bold text-gray-900">
                        Lesson {leftEntry.lesson.order_index}: {leftEntry.lesson.title}
                      </h2>
                      <p className="text-xs text-gray-500">
                        {leftEntry.completedAt 
                          ? `Completed on ${new Date(leftEntry.completedAt).toLocaleDateString()}`
                          : 'Not yet completed'
                        }
                      </p>
                    </div>
                    <div className="flex items-center space-x-2">
                      {leftEntry.completedAt ? (
                        <>
                          <CheckCircle className="h-6 w-6 text-green-500" />
                          <span className="text-sm font-medium text-green-600">Completed</span>
                        </>
                      ) : (
                        <>
                          <Lock className="h-5 w-5 text-gray-400" />
                          <span className="text-sm font-medium text-gray-500">Locked</span>
                        </>
                      )}
                    </div>
                  </div>
                </div>

                {/* Key Points */}
                <div>
                  <h3 className="text-base font-semibold text-gray-800 mb-4 flex items-center">
                    <span className="mr-2">📝</span>
                    Key Points
                  </h3>
                  
                  {leftEntry.completedAt ? (
                    leftEntry.keyPoints.length > 0 ? (
                      <div className="space-y-3">
                        {leftEntry.keyPoints.map((point, index) => (
                          <div 
                            key={index}
                            className="bg-green-50 border border-green-200 rounded-lg p-3 hover:bg-green-100 transition-all duration-300 transform hover:scale-105 animate-fade-in"
                            style={{ animationDelay: `${index * 0.1}s` }}
                          >
                            <div className="flex items-start space-x-3">
                              <div className="w-5 h-5 bg-green-500 text-white rounded-full flex items-center justify-center text-xs font-semibold flex-shrink-0 mt-0.5">
                                {index + 1}
                              </div>
                              <div className="flex-1">
                                <p className="text-sm text-gray-800 leading-relaxed">
                                  {point.text}
                                </p>
                              </div>
                              <button
                                onClick={() => router.push(`/lesson/${leftEntry.lesson.id}?paragraph=${point.paragraphIndex}`)}
                                className="flex items-center space-x-1 text-green-600 hover:text-green-700 transition-colors"
                              >
                                <span className="text-sm font-medium">View</span>
                                <ArrowRight className="h-4 w-4" />
                              </button>
                            </div>
                          </div>
                        ))}
                      </div>
                    ) : (
                      <div className="bg-gray-50 border border-gray-200 rounded-lg p-6 text-center">
                        <p className="text-gray-500">No key points available for this lesson.</p>
                      </div>
                    )
                  ) : (
                    <div className="bg-gray-50 border border-gray-200 rounded-lg p-6 text-center">
                      <p className="text-gray-500">Complete this lesson to unlock key points</p>
                    </div>
                  )}
                </div>
              </div>
            ) : (
              <div className="flex items-center justify-center h-full">
                <p className="text-gray-400 text-center">No lesson on this page</p>
              </div>
            )}
          </div>

          {/* Center Binding */}
          <div className="w-4 bg-gray-200 relative">

          </div>

          {/* Right Page */}
          <div className="flex-1 p-6 relative">
            {/* Page shadow effect */}
            <div className="absolute top-0 left-0 w-4 h-full bg-gradient-to-r from-gray-200 to-transparent opacity-50"></div>
            
            {rightEntry ? (
              <div className="space-y-3">
                {/* Lesson Header */}
                <div className="border-b border-gray-200 pb-4">
                  <div className="flex items-center justify-between">
                    <div>
                      <h2 className="text-lg font-bold text-gray-900">
                        Lesson {rightEntry.lesson.order_index}: {rightEntry.lesson.title}
                      </h2>
                      <p className="text-xs text-gray-500">
                        {rightEntry.completedAt 
                          ? `Completed on ${new Date(rightEntry.completedAt).toLocaleDateString()}`
                          : 'Not yet completed'
                        }
                      </p>
                    </div>
                    <div className="flex items-center space-x-2">
                      {rightEntry.completedAt ? (
                        <>
                          <CheckCircle className="h-6 w-6 text-green-500" />
                          <span className="text-sm font-medium text-green-600">Completed</span>
                        </>
                      ) : (
                        <>
                          <Lock className="h-5 w-5 text-gray-400" />
                          <span className="text-sm font-medium text-gray-500">Locked</span>
                        </>
                      )}
                    </div>
                  </div>
                </div>

                {/* Key Points */}
                <div>
                  <h3 className="text-base font-semibold text-gray-800 mb-4 flex items-center">
                    <span className="mr-2">📝</span>
                    Key Points
                  </h3>
                  
                  {rightEntry.completedAt ? (
                    rightEntry.keyPoints.length > 0 ? (
                      <div className="space-y-3">
                        {rightEntry.keyPoints.map((point, index) => (
                          <div 
                            key={index}
                            className="bg-green-50 border border-green-200 rounded-lg p-3 hover:bg-green-100 transition-all duration-300 transform hover:scale-105 animate-fade-in"
                            style={{ animationDelay: `${index * 0.1}s` }}
                          >
                            <div className="flex items-start space-x-3">
                              <div className="w-5 h-5 bg-green-500 text-white rounded-full flex items-center justify-center text-xs font-semibold flex-shrink-0 mt-0.5">
                                {index + 1}
                              </div>
                              <div className="flex-1">
                                <p className="text-sm text-gray-800 leading-relaxed">
                                  {point.text}
                                </p>
                              </div>
                              <button
                                onClick={() => router.push(`/lesson/${rightEntry.lesson.id}?paragraph=${point.paragraphIndex}`)}
                                className="flex items-center space-x-1 text-green-600 hover:text-green-700 transition-colors"
                              >
                                <span className="text-sm font-medium">View</span>
                                <ArrowRight className="h-4 w-4" />
                              </button>
                            </div>
                          </div>
                        ))}
                      </div>
                    ) : (
                      <div className="bg-gray-50 border border-gray-200 rounded-lg p-6 text-center">
                        <p className="text-gray-500">No key points available for this lesson.</p>
                      </div>
                    )
                  ) : (
                    <div className="bg-gray-50 border border-gray-200 rounded-lg p-6 text-center">
                      <p className="text-gray-500">Complete this lesson to unlock key points</p>
                    </div>
                  )}
                </div>
              </div>
            ) : (
              <div className="flex items-center justify-center h-full">
                <p className="text-gray-400 text-center">No lesson on this page</p>
              </div>
            )}
          </div>
        </div>

        {/* Navigation */}
        <div className="flex items-center justify-between mt-4 mb-6">
          <button
            onClick={() => setCurrentSpread(Math.max(0, currentSpread - 1))}
            disabled={currentSpread === 0}
            className="flex items-center space-x-2 px-4 py-2 bg-white border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
          >
            <ChevronLeft className="h-4 w-4" />
            <span>Previous</span>
          </button>

          <div className="flex space-x-2">
            {Array.from({ length: Math.min(5, totalSpreads) }, (_, i) => {
              const spreadIndex = Math.max(0, Math.min(totalSpreads - 5, currentSpread - 2)) + i;
              return (
                <button
                  key={spreadIndex}
                  onClick={() => setCurrentSpread(spreadIndex)}
                  className={`w-8 h-8 rounded-lg text-sm font-medium transition-colors ${
                    spreadIndex === currentSpread
                      ? 'bg-green-600 text-white'
                      : 'bg-white border border-gray-300 text-gray-700 hover:bg-gray-50'
                  }`}
                >
                  {spreadIndex + 1}
                </button>
              );
            })}
          </div>

          <button
            onClick={() => setCurrentSpread(Math.min(totalSpreads - 1, currentSpread + 1))}
            disabled={currentSpread === totalSpreads - 1}
            className="flex items-center space-x-2 px-4 py-2 bg-white border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
          >
            <span>Next</span>
            <ChevronRight className="h-4 w-4" />
          </button>
        </div>
      </div>
    </div>
  );
}
