'use client';

import { useState, useEffect, useRef } from 'react';
import { Trophy, Star, BookOpen, BarChart2, Zap, Flame, Play, CheckCircle, Lock } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { supabase, fetchEducationModulesWithDescriptions, fetchEducationLessons } from '@/utils/supabase';

type EducationChapter = {
  id: string;
  title: string;
  order_index: number;
  ai_description: string;
};

// Seeded random function for consistent results
const seededRandom = (seed: number) => {
  const x = Math.sin(seed) * 10000;
  return x - Math.floor(x);
};

// Generate continuous stock chart path with hardcoded lessons per unit for styling
const generateContinuousStockChartPath = (chapters: EducationChapter[], chartWidth: number, chartHeight: number) => {
  // Hardcode 5-10 lessons per unit for now
  const lessonsPerUnit = [7, 6, 8, 5, 9, 6]; // Different amounts per unit
  const totalLessons = chapters.reduce((sum, _, index) => sum + (lessonsPerUnit[index] || 6), 0);
  
  if (totalLessons === 0) return { allPoints: [] };
  
  const path: Array<{
    x: number;
    y: number;
    chapterIndex: number;
    lessonIndex: number;
    lesson: { id: string; order_index: number; title: string };
  }> = [];
  const stepX = chartWidth / Math.max(totalLessons - 1, 1);
  let currentY = chartHeight * 0.85; // Start lower for more room to grow
  let globalLessonIndex = 0;
  
  chapters.forEach((chapter, chapterIndex) => {
    const numLessons = lessonsPerUnit[chapterIndex] || 6;
    
    // Generate lessons for this chapter
    for (let localIndex = 0; localIndex < numLessons; localIndex++) {
      const x = globalLessonIndex * stepX;
      
      // Calculate overall progress through all lessons (0 to 1)
      const overallProgress = globalLessonIndex / Math.max(totalLessons - 1, 1);
      
      // Use seeded random for consistent results
      const seed = globalLessonIndex * 123.456; // Fixed seed based on lesson index
      const random1 = seededRandom(seed);
      const random2 = seededRandom(seed + 1);
      const random3 = seededRandom(seed + 2);
      const random4 = seededRandom(seed + 3);
      
      // More aggressive movements for jerky stock chart feel (but consistent)
      const randomChange = (random1 - 0.45) * 50; // Bigger swings, slight upward bias
      
      // Overall upward trend - gradual but consistent
      const globalTrend = -overallProgress * chartHeight * 0.7; // More upward movement
      
      // Add some local volatility within each chapter
      const volatility = (random2 - 0.5) * 30; // Pure randomness for jerkiness
      
      // Occasional big jumps (10% chance)
      const bigJump = random3 < 0.1 ? (random4 - 0.3) * 60 : 0;
      
      currentY = Math.max(
        chartHeight * 0.05, // Minimum 5% from top
        Math.min(chartHeight * 0.95, currentY + randomChange + globalTrend * 0.08 + volatility + bigJump)
      );
      
      // Create fake lesson data
      const lesson = {
        id: `lesson-${chapterIndex}-${localIndex}`,
        order_index: localIndex + 1,
        title: `Lesson ${localIndex + 1}`
      };
      
      path.push({ 
        x, 
        y: currentY, 
        chapterIndex, 
        lessonIndex: localIndex,
        lesson 
      });
      
      globalLessonIndex++;
    }
  });
  
  return { allPoints: path };
};

// Lesson circle component
const LessonCircle = ({ 
  x, 
  y, 
  lesson, 
  isCompleted, 
  isLocked, 
  isCurrent, 
  onClick 
}: {
  x: number;
  y: number;
  lesson: any;
  isCompleted: boolean;
  isLocked: boolean;
  isCurrent: boolean;
  onClick: () => void;
}) => {
  return (
    <g>
      <circle
        cx={x}
        cy={y}
        r={20}
        fill={isCompleted ? "#10b981" : isLocked ? "#9ca3af" : isCurrent ? "#3b82f6" : "#e5e7eb"}
        stroke={isCurrent ? "#1d4ed8" : "white"}
        strokeWidth={isCurrent ? 3 : 2}
        className={`transition-all duration-200 ${!isLocked ? 'cursor-pointer hover:scale-110' : 'cursor-not-allowed'}`}
        onClick={!isLocked ? onClick : undefined}
      />
      {isCompleted ? (
        <g>
          <circle cx={x} cy={y} r={8} fill="white" />
          <path 
            d={`M ${x-4} ${y} L ${x-1} ${y+3} L ${x+4} ${y-2}`}
            stroke="#10b981" 
            strokeWidth="2" 
            fill="none"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </g>
      ) : isLocked ? (
        <g>
          <rect x={x-6} y={y-4} width={12} height={8} rx={2} fill="white" stroke="#9ca3af" strokeWidth={1} />
          <rect x={x-4} y={y-7} width={8} height={6} rx={2} fill="none" stroke="#9ca3af" strokeWidth={1.5} />
        </g>
      ) : (
        <polygon 
          points={`${x-4},${y-3} ${x-4},${y+3} ${x+3},${y}`}
          fill="white"
        />
      )}
      {/* Lesson number */}
      <text
        x={x}
        y={y + 40}
        textAnchor="middle"
        className="text-xs font-semibold fill-gray-600"
      >
        {lesson.order_index}
      </text>
    </g>
  );
};

export default function EducationPage() {
  const router = useRouter();
  const scrollContainerRef = useRef<HTMLDivElement>(null);
  const [chapters, setChapters] = useState<EducationChapter[]>([]);
  const [lessonsByChapter, setLessonsByChapter] = useState<{ [chapterId: string]: any[] }>({});
  const [completedLessons, setCompletedLessons] = useState<Set<string>>(new Set());
  const [loading, setLoading] = useState(true);
  const [currentUnit, setCurrentUnit] = useState<string>('');
  const [scrollX, setScrollX] = useState(0);

  // Calculate total lessons completed and stats (hardcoded for demo)
  const lessonsPerUnit = [7, 6, 8, 5, 9, 6];
  const totalLessons = chapters.reduce((sum, _, index) => sum + (lessonsPerUnit[index] || 6), 0);
  const completedCount = 8; // Hardcoded for demo - first 8 lessons completed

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

        // Sort lessons within each chapter by order_index
        Object.keys(grouped).forEach(chapterId => {
          grouped[chapterId].sort((a, b) => a.order_index - b.order_index);
        });

        setChapters(chaptersData);
        setLessonsByChapter(grouped);
        setCompletedLessons(completedLessonIds);
        setCurrentUnit(chaptersData[0]?.title || '');
        setLoading(false);
      } catch (error) {
        console.error('Error fetching education data:', error);
        setLoading(false);
      }
    }
    fetchData();
  }, []);

  // Handle scroll to update current unit and create smooth diagonal scroll
  const handleScroll = (e: React.UIEvent<HTMLDivElement>) => {
    const scrollLeft = e.currentTarget.scrollLeft;
    setScrollX(scrollLeft);
    
    // Determine which unit is currently visible
    const unitWidth = 800; // Approximate width per unit
    const currentUnitIndex = Math.floor(scrollLeft / unitWidth);
    if (chapters[currentUnitIndex]) {
      setCurrentUnit(chapters[currentUnitIndex].title);
    }
    
    // Calculate smooth diagonal scroll
    // Total horizontal distance = (chapters.length - 1) * unitWidth
    // Total vertical distance = (chapters.length - 1) * 250
    const totalHorizontalDistance = (chapters.length - 1) * unitWidth;
    const totalVerticalDistance = (chapters.length - 1) * 250;
    
    // Calculate the ratio of horizontal progress (0 to 1)
    const horizontalProgress = Math.min(scrollLeft / totalHorizontalDistance, 1);
    
    // Calculate the target vertical scroll position based on horizontal progress
    // As we scroll right, we scroll up (so we invert the progress)
    const targetScrollTop = totalVerticalDistance * (1 - horizontalProgress);
    
    // Smoothly adjust vertical scroll to create fluid diagonal movement
    if (scrollContainerRef.current) {
      scrollContainerRef.current.scrollTop = targetScrollTop;
    }
  };

  if (loading) return (
    <div className="min-h-screen bg-gray-50 flex items-center justify-center">
      <div className="text-xl font-semibold text-gray-600">Loading your learning journey...</div>
    </div>
  );

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Sticky Header */}
      <div className="sticky top-0 z-50 bg-white/90 backdrop-blur-sm border-b border-green-200">
        <div className="max-w-7xl mx-auto px-6 py-4">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-2xl font-bold text-gray-900">Learning Journey</h1>
              <p className="text-sm text-gray-600">Currently viewing: <span className="font-semibold text-green-700">{currentUnit}</span></p>
            </div>
            <div className="flex items-center space-x-6">
              <div className="text-center">
                <div className="text-2xl font-bold text-green-600">{completedCount}</div>
                <div className="text-xs text-gray-500">Completed</div>
              </div>
              <div className="text-center">
                <div className="text-2xl font-bold text-blue-600">{totalLessons}</div>
                <div className="text-xs text-gray-500">Total Lessons</div>
              </div>
              <div className="text-center">
                <div className="text-2xl font-bold text-purple-600">{Math.round((completedCount / Math.max(totalLessons, 1)) * 100)}%</div>
                <div className="text-xs text-gray-500">Progress</div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Main Scrollable Content - Horizontal and Vertical */}
      <div 
        ref={scrollContainerRef}
        className="overflow-x-auto overflow-y-auto"
        onScroll={handleScroll}
        style={{ height: 'calc(100vh - 120px)' }}
      >
        {(() => {
          // Generate the continuous chart path across all units
          const chartWidth = chapters.length * 800 - 100; // Total width minus padding
          const chartHeight = 400;
          const svgHeight = 600;
          const { allPoints } = generateContinuousStockChartPath(chapters, chartWidth, chartHeight);
          
          // Create SVG path string for the continuous line
          const pathString = allPoints.map((point, index) => 
            `${index === 0 ? 'M' : 'L'} ${point.x} ${point.y}`
          ).join(' ');

          return (
            <div 
              className="relative"
              style={{ 
                width: `${chapters.length * 800}px`,
                height: `${1200 + (chapters.length * 300)}px` // Taller container for vertical scrolling
              }}
            >
              {/* Unit sections with ascending layout */}
              {chapters.map((chapter, chapterIndex) => {
                // Calculate vertical offset - first unit at bottom, others go higher
                const verticalOffset = (chapters.length - 1 - chapterIndex) * 250; // First unit at bottom, others go up
                
                // Filter lessons for this chapter
                const chapterLessons = allPoints.filter(point => point.chapterIndex === chapterIndex);
                
                return (
                  <div 
                    key={chapter.id}
                    className="absolute"
                    style={{ 
                      left: `${chapterIndex * 800}px`,
                      top: `${50 + verticalOffset}px`, // First unit at bottom, others go up
                      width: '800px',
                      height: '600px'
                    }}
                  >
                    {/* Unit Header */}
                    <div className="absolute top-0 left-8 right-8 z-10 text-center">
                      <div className="bg-emerald-500 rounded-xl px-6 py-4 shadow-lg">
                        <h2 className="text-2xl font-bold text-white">
                          Unit {chapter.order_index}: {chapter.title}
                        </h2>
                      </div>
                    </div>

                    {/* Chart section for this unit */}
                    <div className="absolute top-20 left-8">
                      <svg 
                        width="750" 
                        height="500"
                        className="overflow-visible"
                      >
                        {/* Chart background grid for this section */}
                        <defs>
                          <pattern id={`grid-${chapterIndex}`} width="50" height="50" patternUnits="userSpaceOnUse">
                            <path d="M 50 0 L 0 0 0 50" fill="none" stroke="#e5e7eb" strokeWidth="1" opacity="0.3"/>
                          </pattern>
                        </defs>
                        <rect width="750" height="400" fill={`url(#grid-${chapterIndex})`} />
                        
                        {/* Lesson circles for this chapter */}
                        {chapterLessons.map((point, lessonIdx) => {
                          const lesson = point.lesson;
                          const globalIndex = allPoints.indexOf(point);
                          
                          // Adjust x position to be relative to this unit (0-750px range)
                          const relativeX = (point.x % 800) * (750 / 800);
                          
                          // For demo purposes, make first few lessons completed, some current, rest locked
                          const isCompleted = globalIndex < 8;
                          const isCurrent = globalIndex === 8;
                          const isLocked = globalIndex > 8;
                          
                          return (
                            <LessonCircle
                              key={lesson.id}
                              x={relativeX}
                              y={point.y}
                              lesson={lesson}
                              isCompleted={isCompleted}
                              isLocked={isLocked}
                              isCurrent={isCurrent}
                              onClick={() => {
                                if (!isLocked) {
                                  console.log(`Navigate to lesson: ${lesson.title}`);
                                  // router.push(`/lesson/${lesson.id}`);
                                }
                              }}
                            />
                          );
                        })}
                      </svg>
                    </div>

                    {/* Vertical divider line at the end of this unit (except for last unit) */}
                    {chapterIndex < chapters.length - 1 && (
                      <div 
                        className="absolute top-20 right-0 w-0.5 h-96 opacity-60"
                        style={{
                          background: 'repeating-linear-gradient(to bottom, #9ca3af 0, #9ca3af 8px, transparent 8px, transparent 12px)'
                        }}
                      />
                    )}
                  </div>
                );
              })}

              {/* Continuous connecting line between units */}
              <div className="absolute top-32 left-8">
                <svg 
                  width={chartWidth + 100} 
                  height={1200 + (chapters.length * 300)}
                  className="overflow-visible"
                >
                  {/* Continuous stock chart line spanning all units */}
                  <path
                    d={(() => {
                      // Adjust path points to account for vertical offsets
                      return allPoints.map((point, index) => {
                        const chapterIndex = point.chapterIndex;
                        const verticalOffset = (chapters.length - 1 - chapterIndex) * 250; // Match unit positioning
                        
                        const adjustedY = point.y + verticalOffset + 52; // 52px offset for header space
                        
                        return `${index === 0 ? 'M' : 'L'} ${point.x} ${adjustedY}`;
                      }).join(' ');
                    })()}
                    fill="none"
                    stroke="#10b981"
                    strokeWidth="4"
                    className="drop-shadow-sm"
                  />
                </svg>
              </div>
            </div>
          );
        })()}
      </div>

      {/* Navigation hints */}
      <div className="absolute bottom-4 right-4 bg-white/90 backdrop-blur-sm rounded-lg px-4 py-2 shadow-lg border border-green-200">
        <p className="text-xs text-gray-600">← → Scroll horizontally • ↑ ↓ Scroll vertically</p>
      </div>
    </div>
  );
}