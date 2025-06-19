'use client';

import { useState, useEffect } from 'react';
import { Trophy, Star } from 'lucide-react';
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
  const [loading, setLoading] = useState(true);

  // Toggle module expansion
  const toggleModuleExpansion = (moduleId: string) => {
    if (expandedModules.includes(moduleId)) {
      setExpandedModules(expandedModules.filter(id => id !== moduleId));
    } else {
      setExpandedModules([...expandedModules, moduleId]);
    }
  };

  useEffect(() => {
    async function fetchData() {
      const chaptersData = await fetchEducationModulesWithDescriptions();
      const lessonsData = await fetchEducationLessons();

      // Group lessons by chapter_id
      const grouped: { [chapterId: string]: any[] } = {};
      lessonsData.forEach(lesson => {
        if (!grouped[lesson.chapter_id]) grouped[lesson.chapter_id] = [];
        grouped[lesson.chapter_id].push(lesson);
      });

      setChapters(chaptersData);
      setLessonsByChapter(grouped);
      setLoading(false);
    }
    fetchData();
  }, []);

  if (loading) return <div>Loading...</div>;

  return (
    <div className="min-h-screen animated-gradient-bg">
      {/* Header */}
      <div className="flex flex-col items-center justify-center px-5 pt-6 pb-6 bg-transparent">
        <h1 className="text-3xl font-bold text-gray-800 mb-2">Education</h1>
        <p className="text-gray-600 text-base mb-4">Complete modules to level up your financial knowledge</p>
        <div className="flex gap-6">
          <div className="flex items-center">
            <Trophy className="h-[20px] w-[20px] text-yellow-500" />
            <span className="ml-2 text-base font-semibold text-gray-800">13/68 Modules Completed</span>
          </div>
          <div className="flex items-center">
            <Star className="h-[20px] w-[20px] text-orange-500" />
            <span className="ml-2 text-base font-semibold text-gray-800">Level 8</span>
          </div>
        </div>
      </div>
        {/* Categories */}
        <div className="mb-1">
          <div className="flex space-x-3 px-5 overflow-x-auto scrollbar-hide">
            {/* Add category buttons here if needed */}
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
                        progressPercentage: 0,
                        category: 'basics',
                        inProgress: false,
                        completed: false,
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
  );
} 