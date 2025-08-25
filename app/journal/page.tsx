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
  completedAt: string;
};

export default function JournalPage() {
  const router = useRouter();
  const [completedLessons, setCompletedLessons] = useState<Set<string>>(new Set());
  const [journalEntries, setJournalEntries] = useState<JournalEntry[]>([]);
  const [loading, setLoading] = useState(true);
  const [currentPage, setCurrentPage] = useState(0);
  const [totalPages, setTotalPages] = useState(0);

  useEffect(() => {
    async function fetchData() {
      try {
        const result = await getUserJournalEntries();
        
        if (result.success && result.journalEntries) {
          setJournalEntries(result.journalEntries);
          setTotalPages(result.journalEntries.length);
          
          // Set completed lessons for reference
          const completedIds = new Set<string>(result.journalEntries.map(entry => entry.lesson.id));
          setCompletedLessons(completedIds);
        } else {
          console.error('Failed to fetch journal entries:', result.error);
        }
      } catch (error) {
        console.error('Error fetching journal data:', error);
      } finally {
        setLoading(false);
      }
    }

    fetchData();
  }, []);

  const currentEntry = journalEntries[currentPage];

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
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="bg-white rounded-2xl shadow-lg border-2 border-gray-200 overflow-hidden">
          {/* Page Content */}
          <div className="p-6">
            {currentEntry && (
              <div className="space-y-3">
                {/* Lesson Header */}
                <div className="border-b border-gray-200 pb-4">
                  <div className="flex items-center justify-between">
                    <div>
                      <h2 className="text-xl font-bold text-gray-900">
                        Lesson {currentEntry.lesson.order_index}: {currentEntry.lesson.title}
                      </h2>
                      <p className="text-xs text-gray-500">
                        Completed on {new Date(currentEntry.completedAt).toLocaleDateString()}
                      </p>
                    </div>
                    <div className="flex items-center space-x-2">
                      <CheckCircle className="h-6 w-6 text-green-500" />
                      <span className="text-sm font-medium text-green-600">Completed</span>
                    </div>
                  </div>
                </div>

                {/* Key Points */}
                <div>
                  <h3 className="text-lg font-semibold text-gray-800 mb-4 flex items-center">
                    <span className="mr-2">📝</span>
                    Key Points
                  </h3>
                  
                                     {currentEntry.keyPoints.length > 0 ? (
                     <div className="space-y-3">
                       {currentEntry.keyPoints.map((point, index) => (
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
                               <p className="text-gray-800 leading-relaxed">
                                 {point.text}
                               </p>
                             </div>
                             <button
                               onClick={() => router.push(`/lesson/${currentEntry.lesson.id}?paragraph=${point.paragraphIndex}`)}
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
                  )}
                </div>

                
              </div>
            )}
          </div>

        </div>

        {/* Navigation */}
        <div className="flex items-center justify-between mt-4 mb-6">
          <button
            onClick={() => setCurrentPage(Math.max(0, currentPage - 1))}
            disabled={currentPage === 0}
            className="flex items-center space-x-2 px-4 py-2 bg-white border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
          >
            <ChevronLeft className="h-4 w-4" />
            <span>Previous</span>
          </button>

          <div className="flex space-x-2">
            {Array.from({ length: Math.min(5, totalPages) }, (_, i) => {
              const pageIndex = Math.max(0, Math.min(totalPages - 5, currentPage - 2)) + i;
              return (
                <button
                  key={pageIndex}
                  onClick={() => setCurrentPage(pageIndex)}
                  className={`w-8 h-8 rounded-lg text-sm font-medium transition-colors ${
                    pageIndex === currentPage
                      ? 'bg-green-600 text-white'
                      : 'bg-white border border-gray-300 text-gray-700 hover:bg-gray-50'
                  }`}
                >
                  {pageIndex + 1}
                </button>
              );
            })}
          </div>

          <button
            onClick={() => setCurrentPage(Math.min(totalPages - 1, currentPage + 1))}
            disabled={currentPage === totalPages - 1}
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
