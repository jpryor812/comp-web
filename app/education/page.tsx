'use client';

import { useState, useEffect, useRef } from 'react';
import { Trophy, Star, BookOpen, BarChart2, Zap, Flame, Play, CheckCircle, Lock, DollarSign, GraduationCap, Coins } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { supabase, fetchEducationModulesWithDescriptions, fetchEducationLessons } from '@/utils/supabase';
import confetti from 'canvas-confetti';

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
const generateContinuousStockChartPath = (chapters: EducationChapter[], lessonsByChapter: { [chapterId: string]: any[] }, chartWidth: number, chartHeight: number) => {
  const path: Array<{
    x: number;
    y: number;
    chapterIndex: number;
    lessonIndex: number;
    lesson: { id: string; order_index: number; title: string; reward?: number };
  }> = [];
  
  let globalLessonIndex = 0;
  
                // Predefined Y positions for each circle - creates smooth upward trend
              const yPositions = [
                // Unit 1 (7 lessons) - starts lower, more dramatic variation
                360, 240, 300, 260, 310, 200, 160,
                // Unit 2 (6 lessons) - continues upward with bigger swings
                320, 260, 300, 230, 200, 120,
                // Unit 3 (8 lessons) - higher position, more dramatic variation
                280, 250, 290, 220, 200, 230, 170, 140,
                // Unit 4 (5 lessons) - continues climbing with bigger drops
                290, 300, 180, 160, 150,
                // Unit 5 (9 lessons) - higher still with more variance
                130, 125, 140, 115, 110, 125, 100, 95, 85,
                // Unit 6 (6 lessons) - near the top with final dramatic swings
                70, 65, 80, 60, 55, 45
              ];
  
  chapters.forEach((chapter, chapterIndex) => {
    // Get real lessons for this chapter from Supabase
    const chapterLessons = lessonsByChapter[chapter.id] || [];
    
    // Calculate equidistant spacing within the unit container (750px width)
    const unitWidth = 750;
    const spacing = chapterLessons.length > 1 ? unitWidth / (chapterLessons.length - 1) : unitWidth / 2;
    
    // Generate lessons for this chapter using real data
    chapterLessons.forEach((lesson: any, localIndex: number) => {
      // Calculate X position within the unit container
      const x = localIndex * spacing;
      
      // Use predefined Y position - ensure we don't go beyond the array
      const y = yPositions[globalLessonIndex] || yPositions[yPositions.length - 1] || 100;
      
      path.push({ 
        x, 
        y, 
        chapterIndex, 
        lessonIndex: localIndex,
        lesson: {
          id: lesson.id,
          order_index: lesson.order_index,
          title: lesson.title,
          reward: lesson.reward
        }
      });
      
      globalLessonIndex++;
    });
  });
  
  return { allPoints: path };
};

// Lesson circle component
const LessonCircle = ({ 
  x, 
  y, 
  lesson, 
  isCompleted, 
  isNewlyCompleted,
  isLocked, 
  isCurrent, 
  onClick,
  lessonIndex,
  totalLessonsInUnit
}: {
  x: number;
  y: number;
  lesson: any;
  isCompleted: boolean;
  isNewlyCompleted: boolean;
  isLocked: boolean;
  isCurrent: boolean;
  onClick: () => void;
  lessonIndex: number;
  totalLessonsInUnit: number;
}) => {
  // Determine lesson type based on reward value
  const isLastLesson = lessonIndex === totalLessonsInUnit - 1;
  const hasReward = lesson.reward && lesson.reward > 0;
  const isMoneyLesson = hasReward; // Lessons with reward > 0 are money lessons
  

  
  // Get appropriate colors based on lesson type
  let gradientColors = {
    light: (isCompleted && !isNewlyCompleted) ? "#86efac" : "#d1d5db",
    dark: (isCompleted && !isNewlyCompleted) ? "#4ade80" : "#9ca3af"
  };
  
  if (isMoneyLesson && isCompleted && !isNewlyCompleted) {
    gradientColors = { light: "#fde047", dark: "#eab308" }; // Gold gradient for money lessons
  }
  
  const numberColor = (isCompleted && !isNewlyCompleted) ? "black" : "white";
  return (
    <g style={{ zIndex: 10 }} className="group">
      {/* 3D Circle with gradient and shadow */}
      <defs>
        <filter id={`shadow-${lesson.id}`} x="-50%" y="-50%" width="200%" height="200%">
          <feDropShadow dx="3.2" dy="6.4" stdDeviation="4.8" floodColor="rgba(0,0,0,0.3)"/>
        </filter>
        <linearGradient id={`gradient-${lesson.id}`} x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor={gradientColors.light} />
          <stop offset="100%" stopColor={gradientColors.dark} />
        </linearGradient>
        <style>
          {`
            #gradient-${lesson.id} stop {
              transition: stop-color 0.8s ease-in-out;
            }
          `}
        </style>
        <linearGradient id={`inner-glow-${lesson.id}`} x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor="rgba(255,255,255,0.4)" />
          <stop offset="100%" stopColor="rgba(255,255,255,0)" />
        </linearGradient>
      </defs>
      
      {isLastLesson ? (
        // Star shape for final lesson
        <g>
          {/* Gray background star (always visible) */}
          <path
            d={`M ${x} ${y-33.6} L ${x+9.6} ${y-9.6} L ${x+33.6} ${y-9.6} L ${x+14.4} ${y+9.6} L ${x+19.2} ${y+33.6} L ${x} ${y+19.2} L ${x-19.2} ${y+33.6} L ${x-14.4} ${y+9.6} L ${x-33.6} ${y-9.6} L ${x-9.6} ${y-9.6} Z`}
            fill="#d1d5db"
            stroke="white"
            strokeWidth={3.6}
            filter={`url(#shadow-${lesson.id})`}
            className={`${!isLocked ? 'cursor-pointer' : 'cursor-not-allowed'}`}
            onClick={!isLocked ? onClick : undefined}
          />
          
          {/* Gold overlay star for final lessons with rewards, green for others */}
          {isCompleted && !isNewlyCompleted && (
            <path
              d={`M ${x} ${y-33.6} L ${x+9.6} ${y-9.6} L ${x+33.6} ${y-9.6} L ${x+14.4} ${y+9.6} L ${x+19.2} ${y+33.6} L ${x} ${y+19.2} L ${x-19.2} ${y+33.6} L ${x-14.4} ${y+9.6} L ${x-33.6} ${y-9.6} L ${x-9.6} ${y-9.6} Z`}
              fill={hasReward ? "#fde047" : "#86efac"}
              stroke="white"
              strokeWidth={3.6}
              className="lesson-sweep"
              style={{ pointerEvents: 'none' }}
            />
          )}
          {/* Inner highlight for 3D effect */}
          <path
            d={`M ${x} ${y-24} L ${x+7.2} ${y-7.2} L ${x+24} ${y-7.2} L ${x+10.8} ${y+7.2} L ${x+14.4} ${y+24} L ${x} ${y+14.4} L ${x-14.4} ${y+24} L ${x-10.8} ${y+7.2} L ${x-24} ${y-7.2} L ${x-7.2} ${y-7.2} Z`}
            fill={`url(#inner-glow-${lesson.id})`}
            style={{ pointerEvents: 'none' }}
          />
          {/* Show coin icon for final lessons with rewards, number for others */}
          {hasReward ? (
            <foreignObject x={x-19.2} y={y-19.2} width={38.4} height={38.4}>
              <div style={{ width: '100%', height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                <Coins size={28.8} color={isCompleted && !isNewlyCompleted ? "black" : "white"} />
              </div>
            </foreignObject>
          ) : (
            <text
              x={x}
              y={y + 9.6}
              textAnchor="middle"
              fontSize="21.6"
              fontWeight="bold"
              fill={isCompleted && !isNewlyCompleted ? "#3b82f6" : "white"}
              className={isCompleted && !isNewlyCompleted ? "number-transition" : ""}
              style={{ pointerEvents: 'none' }}
            >
              {lesson.order_index}
            </text>
          )}
          
          {/* Tooltip for star lessons */}
          <foreignObject x={x-60} y={y-80} width={120} height={60} style={{ pointerEvents: 'none' }}>
            <div className="bg-gray-800 text-white text-xs px-2 py-1 rounded opacity-0 group-hover:opacity-100 transition-opacity duration-200 text-center">
              <div className="font-bold text-blue-300">Unit Complete!</div>
              {hasReward && <div className="text-yellow-400 font-bold">${lesson.reward} Reward</div>}
            </div>
          </foreignObject>
        </g>
      ) : isMoneyLesson ? (
        // Money bag icon for money lessons
        <g>
          {/* Gray background circle (always visible) */}
          <circle
            cx={x}
            cy={y}
            r={33.6}
            fill="#d1d5db"
            stroke="white"
            strokeWidth={3.6}
            filter={`url(#shadow-${lesson.id})`}
            className={`${!isLocked ? 'cursor-pointer' : 'cursor-not-allowed'}`}
            onClick={!isLocked ? onClick : undefined}
          />
          
          {/* Gold overlay circle (sweeps in from left) */}
          {isCompleted && !isNewlyCompleted && (
            <circle
              cx={x}
              cy={y}
              r={33.6}
              fill="#fde047"
              stroke="white"
              strokeWidth={3.6}
              className="lesson-sweep"
              style={{ pointerEvents: 'none' }}
            />
          )}
          
          {/* Inner highlight for 3D effect */}
          <circle
            cx={x - 9.6}
            cy={y - 9.6}
            r={14.4}
            fill={`url(#inner-glow-${lesson.id})`}
            style={{ pointerEvents: 'none' }}
          />
          
          {/* Coins icon */}
          <foreignObject x={x-19.2} y={y-19.2} width={38.4} height={38.4}>
            <div style={{ width: '100%', height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <Coins size={28.8} color={isCompleted && !isNewlyCompleted ? "black" : "white"} />
            </div>
          </foreignObject>
          
          {/* Tooltip for money lessons */}
          <foreignObject x={x-80} y={y-80} width={160} height={60} style={{ pointerEvents: 'none' }}>
            <div className="bg-gray-800 text-yellow-400 text-xs px-2 py-1 rounded opacity-0 group-hover:opacity-100 transition-opacity duration-200 text-center">
              <div className="font-bold text-yellow-300">Dividend Level</div>
              <div className="text-yellow-400 font-bold">${lesson.reward} Reward</div>
            </div>
          </foreignObject>
        </g>
      ) : (
        // Regular circle for other lessons
        <g>
          {/* Gray background circle (always visible) */}
          <circle
            cx={x}
            cy={y}
            r={33.6}
            fill="#d1d5db"
            stroke="white"
            strokeWidth={3.6}
            filter={`url(#shadow-${lesson.id})`}
            className={`${!isLocked ? 'cursor-pointer' : 'cursor-not-allowed'}`}
            onClick={!isLocked ? onClick : undefined}
          />
          
          {/* Green overlay circle (sweeps in from left) */}
          {isCompleted && !isNewlyCompleted && (
            <circle
              cx={x}
              cy={y}
              r={33.6}
              fill="#86efac"
              stroke="white"
              strokeWidth={3.6}
              className="lesson-sweep"
              style={{ pointerEvents: 'none' }}
            />
          )}
          
          {/* Inner highlight for 3D effect */}
          <circle
            cx={x - 9.6}
            cy={y - 9.6}
            r={14.4}
            fill={`url(#inner-glow-${lesson.id})`}
            style={{ pointerEvents: 'none' }}
          />
          
          {/* Bold number inside circle */}
          <text
            x={x}
            y={y + 9.6}
            textAnchor="middle"
            fontSize="24"
            fontWeight="bold"
            fill={isCompleted && !isNewlyCompleted ? "#3b82f6" : "white"}
            className={isCompleted && !isNewlyCompleted ? "number-transition" : ""}
            style={{ pointerEvents: 'none' }}
          >
            {lesson.order_index}
          </text>
          
        </g>
      )}
      
      {/* Lesson number */}
      <text
        x={x}
        y={y + 50}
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
  const [newlyCompletedLessons, setNewlyCompletedLessons] = useState<Set<string>>(new Set());
  const [loading, setLoading] = useState(true);
  const [pageReady, setPageReady] = useState(false);
  const [currentUnit, setCurrentUnit] = useState<string>('');
  const [totalReward, setTotalReward] = useState(0);
  const [earnedReward, setEarnedReward] = useState(0);
  const [scrollX, setScrollX] = useState(0);

  // Calculate total lessons completed and stats from real data
  const lessonsPerUnit = [7, 6, 8, 5, 9, 6];
  const totalLessons = chapters.reduce((sum, _, index) => sum + (lessonsPerUnit[index] || 6), 0);
  const completedCount = completedLessons.size; // Use real completion data

  // Function to trigger confetti for lesson completion
  const triggerLessonConfetti = (x: number, y: number) => {
    confetti({
      particleCount: 50,
      spread: 60,
      origin: { 
        x: (x + 400) / 800, // Convert SVG coordinates to viewport coordinates
        y: (y + 200) / 600 
      },
      colors: ['#10b981', '#f59e0b', '#3b82f6', '#8b5cf6', '#ef4444']
    });
  };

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

        // Check if user is coming from lesson completion (check URL or session storage)
        const isFromLessonCompletion = sessionStorage.getItem('lessonJustCompleted');
        let lessonToAnimate: string | null = null;
        
        if (isFromLessonCompletion) {
          // Get the lesson ID that was just completed
          lessonToAnimate = sessionStorage.getItem('completedLessonId');
          sessionStorage.removeItem('lessonJustCompleted');
          sessionStorage.removeItem('completedLessonId');
          
          // Mark this lesson as newly completed for animation
          if (lessonToAnimate) {
            setNewlyCompletedLessons(new Set([lessonToAnimate]));
          }
        }

        // Check for newly completed lessons (no confetti)
        const previousCompleted = completedLessons;
        const newlyCompleted = Array.from(completedLessonIds).filter(id => !previousCompleted.has(id));

        // Calculate total and earned rewards
        let totalRewardAmount = 0;
        let earnedRewardAmount = 0;
        
        lessonsData.forEach((lesson: any) => {
          const lessonReward = lesson.reward || 0;
          totalRewardAmount += lessonReward;
          if (completedLessonIds.has(lesson.id)) {
            earnedRewardAmount += lessonReward;
          }
        });
        
        setTotalReward(totalRewardAmount);
        setEarnedReward(earnedRewardAmount);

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
        
        // Set page as ready after a small delay to ensure smooth rendering
        setTimeout(() => {
          setPageReady(true);
        }, 300);
      } catch (error) {
        console.error('Error fetching education data:', error);
        setLoading(false);
      }
    }
    fetchData();
    
    // Refresh data when page becomes visible (user returns from lesson)
    const handleVisibilityChange = () => {
      if (!document.hidden) {
        fetchData();
      }
    };
    
    document.addEventListener('visibilitychange', handleVisibilityChange);
    
    return () => {
      document.removeEventListener('visibilitychange', handleVisibilityChange);
    };
  }, []);

  // Animate newly completed lessons after page is ready
  useEffect(() => {
    if (pageReady && newlyCompletedLessons.size > 0) {
      // Wait for page to be fully rendered, then animate the lessons
      const timer = setTimeout(() => {
        // Clear the newly completed state to show completed colors
        setNewlyCompletedLessons(new Set());
      }, 1000); // 1 second delay to ensure smooth page rendering

      return () => clearTimeout(timer);
    }
  }, [pageReady, newlyCompletedLessons]);

  // Force re-render after component mounts to fix initial rendering issue
  useEffect(() => {
    if (!loading && chapters.length > 0) {
      // Trigger a small scroll to force the content to render
      setTimeout(() => {
        if (scrollContainerRef.current) {
          scrollContainerRef.current.scrollLeft = 1;
          scrollContainerRef.current.scrollLeft = 0;
        }
      }, 100);
    }
  }, [loading, chapters.length]);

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

  // Handle mouse wheel for horizontal scrolling
  const handleWheel = (e: React.WheelEvent<HTMLDivElement>) => {
    e.preventDefault();
    if (scrollContainerRef.current) {
      scrollContainerRef.current.scrollLeft += e.deltaY;
    }
  };

  if (loading) return (
    <div className="min-h-screen bg-gray-50 flex items-center justify-center">
      <div className="text-xl font-semibold text-gray-600">Loading your learning journey...</div>
    </div>
  );

            return (
        <div className={`max-h-screen transition-opacity duration-500 ${pageReady ? 'opacity-100' : 'opacity-0'}`}>
        <style jsx>{`
          .education-scrollbar::-webkit-scrollbar {
            width: 0px;
            height: 0px;
            display: none;
          }
          
          .education-scrollbar:hover::-webkit-scrollbar {
            width: 0px;
            height: 16px;
            display: block !important;
          }
          
          .education-scrollbar::-webkit-scrollbar-track {
            background: #e5e7eb;
            border-radius: 6px;
            display: none;
            border: 2px solid #d1d5db;
          }
          
          .education-scrollbar:hover::-webkit-scrollbar-track {
            display: block !important;
          }
          
          .education-scrollbar::-webkit-scrollbar-thumb {
            background-color: #10b981;
            border-radius: 6px;
            border: 2px solid #f1f5f9;
            display: none;
          }
          
          .education-scrollbar:hover::-webkit-scrollbar-thumb {
            display: block !important;
          }
          
          .education-scrollbar::-webkit-scrollbar-thumb:hover {
            background-color: #059669;
          }
          
          .education-scrollbar::-webkit-scrollbar-corner {
            background: #f1f5f9;
            display: none;
          }
          
          .education-scrollbar:hover::-webkit-scrollbar-corner {
            display: block;
          }
        `}</style>
      {/* Sticky Header */}

      {/* Main Content Container - Split Layout */}
      <div className="flex h-full" style={{ height: 'calc(100vh - 96px)' }}>
                  {/* Chart Section - 65% width */}
          <div style={{ width: '70%' }} className="flex flex-col h-full">
            {/* Chart Scrollable Container */}
                      <div 
              ref={scrollContainerRef}
              className="overflow-x-scroll overflow-y-hidden education-scrollbar"
              onScroll={handleScroll}
              onWheel={handleWheel}
              style={{ 
                height: 'calc(100vh - 120px)',
                paddingBottom: '20px',
                scrollbarWidth: 'thin',
                scrollbarColor: '#10b981 #f1f5f9',
                overflowX: 'scroll',
              }}
            >
        {(() => {
          // Generate the continuous chart path across all units
          const chartWidth = chapters.length * 800 - 100; // Total width minus padding
          const chartHeight = 400;
          const svgHeight = 600;
          const { allPoints } = generateContinuousStockChartPath(chapters, lessonsByChapter, chartWidth, chartHeight);
          
          // Create SVG path string for the continuous line
          const pathString = allPoints.map((point, index) => 
            `${index === 0 ? 'M' : 'L'} ${point.x} ${point.y}`
          ).join(' ');

          return (
            <div 
              className="relative"
              style={{ 
                width: `${Math.max(chapters.length * 800, 2000)}px`,
                height: `${300 + (chapters.length * 40)}px`, // Much smaller to force scrollbar into viewport
                paddingLeft: '16px'
              }}
            >
                              {/* Continuous connecting line between units - render first so circles appear on top */}
                <div className="absolute top-32 left-8">
                <svg 
                  width={Math.max(chartWidth + 100, 2100)} 
                  height={300 + (chapters.length * 40)}
                  className="overflow-visible"
                >
                  {/* Continuous stock chart line spanning all units */}
                                              <path
                              d={(() => {
                                // Use the same positioning as the circles
                                return allPoints.map((point, index) => {
                                  const chapterIndex = point.chapterIndex;
                                  const verticalOffset = (chapters.length - 1 - chapterIndex) * 250; // Match unit positioning
                                  
                                  // Use the same Y position as the circles, with unit offset
                                  const adjustedY = point.y + verticalOffset; // Match the circle positioning exactly
                                  
                                  // Adjust X position to match circle positioning within units
                                  const relativeX = (point.x % 800) * (750 / 800);
                                  const unitOffsetX = (chapterIndex * 800) + 32; // Add the same 32px offset as the unit sections
                                  const adjustedX = unitOffsetX + relativeX;
                                  
                                  return `${index === 0 ? 'M' : 'L'} ${adjustedX} ${adjustedY}`;
                                }).join(' ');
                              })()}
                              fill="none"
                              stroke="#4ade80"
                              strokeWidth="4"
                              className="drop-shadow-sm"
                            />
                </svg>
              </div>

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
                      left: `${(chapterIndex * 800) + 32}px`,
                      top: `${50 + verticalOffset}px`, // First unit at bottom, others go up
                      width: '800px',
                      height: '600px'
                    }}
                  >
                    {/* Unit Header */}
                    <div className="absolute top-2 left-8 right-8 z-10 text-center px-24">
                      {/* Animated Arrow and Text - Only for first unit */}
                      {chapterIndex === 0 && (
                        <>
                          {/* Progress stats in top left */}
                          <div className="fixed top-8 left-8 bg-white/90 backdrop-blur-sm rounded-lg p-3 shadow-lg border border-green-200 z-50">
                            <div className="text-xs font-semibold text-gray-700 mb-2">Your Progress</div>
                            <div className="space-y-2">
                              <div className="flex items-center space-x-2">
                                <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></div>
                                <span className="text-sm font-medium text-gray-800">{completedCount}/{totalLessons}</span>
                                <span className="text-xs text-gray-600">modules completed</span>
                              </div>
                              <div className="flex items-center space-x-2">
                                <div className="w-2 h-2 bg-yellow-500 rounded-full animate-pulse"></div>
                                <span className="text-sm font-bold text-yellow-600">${Math.max(0, totalReward - earnedReward)}</span>
                                <span className="text-xs text-gray-600">left to earn</span>
                              </div>
                            </div>
                            <div className="mt-2 text-xs text-green-600 font-medium">
                              {completedCount === 0 ? '🚀 Start your learning journey!' : 
                               completedCount < totalLessons / 2 ? '🚀 Keep going! You\'re making progress!' :
                               '🚀 You\'re crushing it! Almost there!'}
                            </div>
                          </div>
                          
                          <div className="flex justify-end mb-2">
                            <div className="animate-bounce-x">
                              <svg className="w-12 h-12 text-green-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 7l5 5m0 0l-5 5m5-5H6" />
                              </svg>
                            </div>
                          </div>
                          
                          {/* Scroll instruction text */}
                          <div className="flex justify-end mb-12 -mt-4">
                              <p className="text-sm text-green-500 font-medium">
                              Scroll right or up to view more chapters
                            </p>
                          </div>
                        </>
                      )}
                      
                      <div className="bg-green-500 rounded-xl px-2 py-2 shadow-lg ">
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
                          
                          // Use real completion data from database
                          const isCompleted = completedLessons.has(lesson.id);
                          const isNewlyCompleted = newlyCompletedLessons.has(lesson.id);
                          const isLocked = false; // All lessons are unlocked for now
                          const isCurrent = !isCompleted && !isLocked;
                          
                          return (
                            <LessonCircle
                              key={lesson.id}
                              x={relativeX}
                              y={point.y}
                              lesson={lesson}
                              isCompleted={isCompleted}
                              isNewlyCompleted={isNewlyCompleted}
                              isLocked={isLocked}
                              isCurrent={isCurrent}
                              lessonIndex={lessonIdx}
                              totalLessonsInUnit={chapterLessons.length}
                              onClick={() => {
                                if (!isLocked) {
                                  console.log(`Navigate to lesson: ${lesson.title}`);
                                  router.push(`/lesson/${lesson.id}`);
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
                        className="absolute -top-10 right-0 w-0.5 h-296 opacity-60"
                        style={{
                          background: 'repeating-linear-gradient(to bottom, #9ca3af 0, #9ca3af 8px, transparent 8px, transparent 12px)'
                        }}
                      />
                    )}
                  </div>
                );
              })}
            </div>
          );
        })()}
          </div>


        </div>

        {/* Leaderboard Section - 25% width */}
        <div className="w-[30%] bg-gray-50 overflow-y-auto border-l border-gray-200">
          <div className="p-4">
            {/* Daily Quests Section */}
            <div className="mb-8">
              <h3 className="text-xl font-bold text-gray-800 mb-4">Daily Quests</h3>
              
              {/* Daily Quest Progress Bar */}
              <div className="bg-white rounded-lg p-3 shadow-sm mb-4 border-l-4 border-yellow-500">
                <div className="flex items-center justify-between mb-2">
                  <div className="text-sm font-medium text-gray-600">Complete all challenges for an earnings multiplier!</div>
                  <div className="text-sm font-medium text-gray-600">0/3</div>
                </div>
                <div className="w-full bg-gray-200 rounded-full h-2 relative">
                  <div className="bg-yellow-500 h-2 rounded-full" style={{ width: '0%' }}></div>
                  <div className="absolute -right-1 top-1/2 transform -translate-y-1/2">
                    <span className="text-2xl">💰</span>
                  </div>
                </div>
              </div>
              
              {/* Separator line */}
              <div className="border-t border-gray-200 my-4"></div>
              
              <div className="space-y-3">
                {/* Quest 1 */}
                <div className="bg-white rounded-lg p-3 shadow-sm border-l-4 border-blue-500">
                  <div className="flex items-center justify-between mb-2">
                    <div className="flex items-center space-x-3">
                      <div className="w-8 h-8 bg-blue-100 rounded-full flex items-center justify-center">
                        <span className="text-blue-600 text-sm">📚</span>
                      </div>
                      <div>
                        <div className="font-medium text-gray-800">Complete 5 modules</div>
                      </div>
                    </div>
                    <div className="text-sm font-medium text-gray-600">0/5</div>
                  </div>
                  <div className="w-full bg-gray-200 rounded-full h-2">
                    <div className="bg-blue-500 h-2 rounded-full" style={{ width: '0%' }}></div>
                  </div>
                </div>

                {/* Quest 2 */}
                <div className="bg-white rounded-lg p-3 shadow-sm border-l-4 border-green-500">
                  <div className="flex items-center justify-between mb-2">
                    <div className="flex items-center space-x-3">
                      <div className="w-8 h-8 bg-green-100 rounded-full flex items-center justify-center">
                        <span className="text-green-600 text-sm">✅</span>
                      </div>
                      <div>
                        <div className="font-medium text-gray-800">Pass a quiz with no mistakes</div>
                      </div>
                    </div>
                    <div className="text-sm font-medium text-gray-600">0/1</div>
                  </div>
                  <div className="w-full bg-gray-200 rounded-full h-2">
                    <div className="bg-green-500 h-2 rounded-full" style={{ width: '0%' }}></div>
                  </div>
                </div>

                {/* Quest 3 */}
                <div className="bg-white rounded-lg p-3 shadow-sm border-l-4 border-purple-500">
                  <div className="flex items-center justify-between mb-2">
                    <div className="flex items-center space-x-3">
                      <div className="w-8 h-8 bg-purple-100 rounded-full flex items-center justify-center">
                        <span className="text-purple-600 text-sm">🏆</span>
                      </div>
                      <div>
                        <div className="font-medium text-gray-800">Move up 3 spots in leaderboard</div>
                      </div>
                    </div>
                    <div className="text-sm font-medium text-gray-600">0/3</div>
                  </div>
                  <div className="w-full bg-gray-200 rounded-full h-2">
                    <div className="bg-purple-500 h-2 rounded-full" style={{ width: '0%' }}></div>
                  </div>
                </div>
              </div>
            </div>

            {/* Leaderboard Title */}
            <div className="relative mb-8">
              <div className="absolute inset-0 bg-gradient-to-br from-amber-50 to-orange-50 rounded-lg opacity-60"></div>
              <h2 className="relative text-3xl font-bold text-gray-800 text-center py-4">Leaderboard</h2>
            </div>

            {/* Top 3 Section */}
            <div className="mb-8">
              <div className="flex justify-center items-end space-x-4 mb-6">
                {/* Rank #2 */}
                <div className="flex flex-col items-center">
                  <div className="w-16 h-16 rounded-full bg-gray-300 mb-2 flex items-center justify-center">
                    <span className="text-2xl">🤖</span>
                  </div>
                  <div className="text-center mb-2">
                    <div className="font-semibold text-gray-800">Jack Nicklson</div>
                    <div className="bg-orange-100 text-gray-700 px-3 py-1 rounded-full text-sm flex items-center">
                      <span className="mr-1">💎</span> 48,105
                    </div>
                  </div>
                  <div className="bg-orange-200 w-20 h-24 rounded-lg flex items-center justify-center">
                    <span className="font-bold text-gray-800">#2</span>
                  </div>
                </div>

                {/* Rank #1 */}
                <div className="flex flex-col items-center">
                  <div className="w-16 h-16 rounded-full bg-gray-300 mb-2 flex items-center justify-center">
                    <span className="text-2xl">🤖</span>
                  </div>
                  <div className="text-center mb-2">
                    <div className="font-semibold text-gray-800">Brody Bellson</div>
                    <div className="bg-green-100 text-gray-700 px-3 py-1 rounded-full text-sm flex items-center">
                      <span className="mr-1">💎</span> 65,322
                    </div>
                  </div>
                  <div className="bg-green-200 w-20 h-32 rounded-lg flex items-center justify-center">
                    <span className="font-bold text-gray-800">#1</span>
                  </div>
                </div>

                {/* Rank #3 */}
                <div className="flex flex-col items-center">
                  <div className="w-16 h-16 rounded-full bg-gray-300 mb-2 flex items-center justify-center">
                    <span className="text-2xl">🤖</span>
                  </div>
                  <div className="text-center mb-2">
                    <div className="font-semibold text-gray-800">Timoty Bell</div>
                    <div className="bg-pink-100 text-gray-700 px-3 py-1 rounded-full text-sm flex items-center">
                      <span className="mr-1">💎</span> 21,780
                    </div>
                  </div>
                  <div className="bg-pink-200 w-20 h-16 rounded-lg flex items-center justify-center">
                    <span className="font-bold text-gray-800">#3</span>
                  </div>
                </div>
              </div>
            </div>

            {/* Ranked List */}
            <div className="space-y-3">
              {[4, 5, 6, 6, 7].map((rank, index) => (
                <div key={index} className="bg-white rounded-lg p-3 flex items-center space-x-3 shadow-sm">
                  <div className="font-bold text-gray-800 min-w-[30px]">#{rank}</div>
                  <div className="w-10 h-10 rounded-full bg-gray-300 flex items-center justify-center">
                    <span className="text-lg">🤖</span>
                  </div>
                  <div className="flex-1">
                    <div className="font-semibold text-gray-800">Brody Bennet</div>
                    <div className="bg-gray-100 text-gray-700 px-2 py-1 rounded-full text-xs flex items-center">
                      <span className="mr-1">💎</span> {[19231, 15322, 15101, 13899, 12456][index]}
                    </div>
                  </div>
                  <div className={`w-0 h-0 border-l-4 border-r-4 border-b-8 ${
                    index % 2 === 0 ? 'border-l-transparent border-r-transparent border-b-green-500' : 'border-l-transparent border-r-transparent border-b-red-500'
                  }`}></div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>


    </div>
  );
}