'use client';

import { useState, useEffect } from 'react';
import { Trophy, Star, BookOpen, BarChart2, Zap, Flame } from 'lucide-react';
import EducationModuleCard from '@/components/EducationModuleCard';
import EarningsProgressCard from '@/components/EarningsProgressCard';
import { supabase, fetchEducationModulesWithDescriptions, fetchEducationLessons } from '@/utils/supabase';

type EducationChapter = {
  id: string;
  title: string;
  order_index: number;
  ai_description: string;
};

const Arrow = ({ direction }: { direction: 'left' | 'right' }) => (
  <svg width="80" height="80" className="mx-auto" style={{ display: 'block' }}>
    {direction === 'right' ? (
      <path d="M10,10 Q70,40 10,70" stroke="#888" strokeWidth="2" fill="none" markerEnd="url(#arrowhead)" />
    ) : (
      <path d="M70,10 Q10,40 70,70" stroke="#888" strokeWidth="2" fill="none" markerEnd="url(#arrowhead)" />
    )}
    <defs>
      <marker id="arrowhead" markerWidth="8" markerHeight="8" refX="4" refY="4" orient="auto">
        <polygon points="0 0, 8 4, 0 8" fill="#888" />
      </marker>
    </defs>
  </svg>
);

export default function EducationPage() {
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [expandedModules, setExpandedModules] = useState<string[]>([]);
  const [chapters, setChapters] = useState<EducationChapter[]>([]);
  const [lessonsByChapter, setLessonsByChapter] = useState<{ [chapterId: string]: any[] }>({});
  const [completedLessons, setCompletedLessons] = useState<Set<string>>(new Set());
  const [loading, setLoading] = useState(true);

  // Toggle module expansion
  const toggleModuleExpansion = (moduleId: string) => {
    if (expandedModules.includes(moduleId)) {
      setExpandedModules(expandedModules.filter(id => id !== moduleId));
    } else {
      setExpandedModules([...expandedModules, moduleId]);
    }
  };

  // Refresh completion data when user returns to page
  const refreshCompletionData = async () => {
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (user) {
        const { data: completedData } = await supabase
          .from('education_user_progress')
          .select('lesson_id')
          .eq('user_id', user.id)
          .eq('completed', true);
        
        if (completedData) {
          const completedLessonIds = new Set(completedData.map(item => item.lesson_id));
          setCompletedLessons(completedLessonIds);
          
          // Update lessons with new completion status
          const updatedLessonsByChapter: { [chapterId: string]: any[] } = {};
          Object.keys(lessonsByChapter).forEach(chapterId => {
            updatedLessonsByChapter[chapterId] = lessonsByChapter[chapterId].map(lesson => ({
              ...lesson,
              completed: completedLessonIds.has(lesson.id)
            }));
          });
          setLessonsByChapter(updatedLessonsByChapter);
        }
      }
    } catch (error) {
      console.error('Error refreshing completion data:', error);
    }
  };

  // Refresh completion data when component regains focus (user returns from lesson)
  useEffect(() => {
    const handleFocus = () => {
      if (!loading) {
        refreshCompletionData();
      }
    };

    window.addEventListener('focus', handleFocus);
    return () => window.removeEventListener('focus', handleFocus);
  }, [loading, lessonsByChapter]);

  useEffect(() => {
    async function fetchData() {
      try {
        const chaptersData = await fetchEducationModulesWithDescriptions();
        const lessonsData = await fetchEducationLessons();

        // Fetch user's completed lessons
        const { data: { user } } = await supabase.auth.getUser();
        let completedLessonIds = new Set<string>();
        
        if (user) {
          const { data: completedData } = await supabase
            .from('education_user_progress')
            .select('lesson_id')
            .eq('user_id', user.id)
            .eq('completed', true);
          
          if (completedData) {
            completedLessonIds = new Set(completedData.map(item => item.lesson_id));
          }
        }

        // Group lessons by chapter_id and add completion status
        const grouped: { [chapterId: string]: any[] } = {};
        lessonsData.forEach((lesson: any) => {
          if (!grouped[lesson.chapter_id]) grouped[lesson.chapter_id] = [];
          grouped[lesson.chapter_id].push({
            ...lesson,
            completed: completedLessonIds.has(lesson.id)
          });
        });

        setChapters(chaptersData);
        setLessonsByChapter(grouped);
        setCompletedLessons(completedLessonIds);
        setLoading(false);
      } catch (error) {
        console.error('Error fetching education data:', error);
        setLoading(false);
      }
    }
    fetchData();
  }, []);

  if (loading) return <div>Loading...</div>;

  return (
    <div className="min-h-screen ">
      {/* New Header */}
      <div className="pt-12 pb-2 px-4 text-center">
        <h1 className="text-3xl md:text-4xl font-extrabold mb-3 bg-clip-text text-transparent bg-gradient-to-r from-purple-600 to-blue-500">
          Your Learning Journey
        </h1>
        <p className="text-lg text-gray-500 mb-6">Complete modules to level up your financial knowledge.</p>
        
        <div className="max-w-4xl mx-auto">
          <div className="grid grid-cols-3 gap-4 md:gap-8 mb-4">
            <div className="flex flex-col items-center p-4 bg-white/20 rounded-xl">
              <div className="flex items-center text-2xl font-bold text-purple-700">
                <BookOpen className="w-6 h-6 mr-2" />
                13<span className="text-xl text-gray-500 font-medium">/68</span>
              </div>
              <div className="text-sm text-gray-600 mt-1">Modules Completed</div>
              <div className="text-xs text-blue-400 mt-1">1,322th | 61th Percentile</div>
            </div>
            <div className="flex flex-col items-center p-4 bg-white/20 rounded-xl">
              <div className="flex items-center text-2xl font-bold text-yellow-400">
                <Zap className="w-6 h-6 mr-2" />
                +700
              </div>
              <div className="text-sm text-gray-600 mt-1">XP This Week</div>
              <div className="text-xs text-blue-400 mt-1">1,122th | 64th Percentile</div>
            </div>
            <div className="flex flex-col items-center p-4 bg-white/20 rounded-xl">
              <div className="flex items-center text-2xl font-bold text-orange-600">
                <Flame className="w-6 h-6 mr-2" />
                9
              </div>
              <div className="text-sm text-gray-600 mt-1">Day Streak</div>
              <div className="text-xs text-blue-400 mt-1">322th | 86th Percentile</div>
            </div>
          </div>
        </div>
      </div>

      <div className="pt-1">
        {/* Categories can go here if needed */}
        <div className="mb-1">
          <div className="flex space-x-3 px-5 overflow-x-auto scrollbar-hide">
          </div>
        </div>

        {/* Modules */}
        <div className="px-5">
          <div className="flex flex-col items-center w-full py-8 max-w-2xl mx-auto">
            {chapters.map((chapter, idx) => {
              const isLeft = idx % 2 === 0;
              return (
                <div
                  key={chapter.id}
                  className={`flex w-full mb-8`}
                  style={{
                    justifyContent: 'center',
                  }}
                >
                  <div
                    className="w-80 bg-white rounded-xl shadow-sm hover:shadow-md transition-all duration-200"
                    style={{
                      marginLeft: isLeft ? 0 : 'auto',
                      marginRight: isLeft ? 'auto' : 0,
                    }}
                  >
                    <EducationModuleCard
                      module={{
                        id: chapter.id,
                        title: chapter.title,
                        description: chapter.ai_description,
                        lessons: lessonsByChapter[chapter.id]?.length || 0,
                        lessonsList: lessonsByChapter[chapter.id] || [],
                        progressPercentage: (() => {
                          const chapterLessons = lessonsByChapter[chapter.id] || [];
                          if (chapterLessons.length === 0) return 0;
                          const completedCount = chapterLessons.filter(lesson => lesson.completed).length;
                          return Math.round((completedCount / chapterLessons.length) * 100);
                        })(),
                        category: 'basics',
                        inProgress: (() => {
                          const chapterLessons = lessonsByChapter[chapter.id] || [];
                          const completedCount = chapterLessons.filter(lesson => lesson.completed).length;
                          return completedCount > 0 && completedCount < chapterLessons.length;
                        })(),
                        completed: (() => {
                          const chapterLessons = lessonsByChapter[chapter.id] || [];
                          if (chapterLessons.length === 0) return false;
                          return chapterLessons.every(lesson => lesson.completed);
                        })(),
                        locked: false,
                        iconBg: '#6C5CE7',
                      }}
                      isExpanded={expandedModules.includes(chapter.id)}
                      toggleExpansion={toggleModuleExpansion}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
} 