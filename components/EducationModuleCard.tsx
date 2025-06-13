'use client';

import { useState, useEffect, useRef } from 'react';
import { useRouter } from 'next/navigation';
import { BookOpen, Lock, ChevronDown, CheckCircle, Circle } from 'lucide-react';
import Image from 'next/image';

interface Lesson {
  id: string;
  title: string;
  completed: boolean;
}

interface Module {
  id: string;
  title: string;
  description: string;
  lessons: number;
  progressPercentage: number;
  category: string;
  inProgress: boolean;
  completed: boolean;
  locked: boolean;
  iconBg: string;
  lessonsList?: Lesson[];
}

interface Props {
  module: Module;
  isExpanded: boolean;
  toggleExpansion: (id: string) => void;
}

export default function EducationModuleCard({ module, isExpanded, toggleExpansion }: Props) {
  const router = useRouter();
  const [scale, setScale] = useState(1);
  const prevProgressRef = useRef(module.progressPercentage);

  // Calculate earnings based on progress (starts at $1, grows with progress)
  const currentEarnings = Math.max(1, Math.round(module.progressPercentage * 0.1 + 1));

  // Animation effect when progress changes
  useEffect(() => {
    if (module.progressPercentage > prevProgressRef.current) {
      // Animate scale up then back down when progress increases
      setScale(1.3);
      const timer = setTimeout(() => setScale(1), 200);
      return () => clearTimeout(timer);
    }
    prevProgressRef.current = module.progressPercentage;
  }, [module.progressPercentage]);

  return (
    <div className="mb-4 rounded-xl overflow-hidden shadow-lg border border-gray-200">
      <div className="relative">
        <Image
          src="/images/bg-w-chart.png"
          alt="Background"
          fill
          className="object-cover opacity-100"
        />
        <button 
          className="relative w-full flex items-center p-4"
          onClick={() => !module.locked && toggleExpansion(module.id)}
        >
          <div className="mr-4">
            {module.locked ? (
              <div className="w-10 h-10 rounded-full bg-gray-300 flex items-center justify-center">
                <Lock className="h-5 w-5 text-white" />
              </div>
            ) : (
              <div 
                className="w-10 h-10 rounded-full flex items-center justify-center"
                style={{ backgroundColor: module.iconBg }}
              >
                <BookOpen className="h-5 w-5 text-white" />
              </div>
            )}
          </div>
          
          <div className="flex-1">
            <h3 className="text-base font-semibold text-gray-800 mb-1">{module.title}</h3>
            <div className="flex items-center">
              <span className="text-xs text-gray-400">{module.lessons} lessons</span>
              {module.inProgress && (
                <div className="flex items-center ml-2.5">
                  <div className="w-[50px] h-1.5 bg-gray-200 rounded-full overflow-hidden">
                    <div 
                      className="h-full rounded-full"
                      style={{ 
                        width: `${module.progressPercentage}%`,
                        backgroundColor: module.iconBg || '#6C5CE7'
                      }}
                    />
                  </div>
                  <span className="text-xs text-gray-500 ml-1.5">{module.progressPercentage}%</span>
                  <div 
                    className="ml-2 bg-emerald-500 rounded-lg px-1.5 py-0.5 shadow-md"
                    style={{ transform: `scale(${scale})`, transition: 'transform 0.2s ease-in-out' }}
                  >
                    <span className="text-[11px] font-bold text-white">${currentEarnings}</span>
                  </div>
                </div>
              )}
            </div>
          </div>
          
          {!module.locked && (
            <div className="p-2.5">
              <ChevronDown 
                className={`h-5 w-5 text-gray-500 transition-transform duration-200 ${
                  isExpanded ? 'rotate-180' : ''
                }`}
              />
            </div>
          )}
          
          {module.completed && (
            <div className="absolute top-4 right-4 bg-emerald-500 px-2 py-1 rounded">
              <span className="text-[10px] font-semibold text-white">COMPLETED</span>
            </div>
          )}
        </button>
      </div>
      
      {/* Lessons dropdown */}
      {isExpanded && !module.locked && module.lessonsList && (
        <div className="p-4 pt-0 border-t border-gray-100 bg-white">
          {module.lessonsList.map(lesson => (
            <button
              key={lesson.id}
              className="w-full flex items-center py-2"
              onClick={() => router.push(`/lesson/${lesson.id}`)}
            >
              {lesson.completed ? (
                <CheckCircle className="h-4 w-4 text-emerald-500 mr-2.5" />
              ) : (
                <Circle className="h-4 w-4 text-gray-400 mr-2.5" />
              )}
              <span className={`text-sm ${
                lesson.completed ? 'text-gray-800 font-medium' : 'text-gray-500'
              }`}>
                {lesson.title}
              </span>
            </button>
          ))}
        </div>
      )}
    </div>
  );
} 