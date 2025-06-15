'use client';

import { useState } from 'react';
import { Trophy, Star } from 'lucide-react';
import { educationModules } from '@/data/educationData';
import EducationModuleCard from '@/components/EducationModuleCard';
import EarningsProgressCard from '@/components/EarningsProgressCard';

export default function EducationPage() {
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [expandedModules, setExpandedModules] = useState<string[]>([]);

  // Toggle module expansion
  const toggleModuleExpansion = (moduleId: string) => {
    if (expandedModules.includes(moduleId)) {
      setExpandedModules(expandedModules.filter(id => id !== moduleId));
    } else {
      setExpandedModules([...expandedModules, moduleId]);
    }
  };

  const categories = [
    { id: 'all', name: 'All' },
    { id: 'basics', name: 'Basics' },
    { id: 'stocks', name: 'Stocks' },
    { id: 'options', name: 'Options' },
    { id: 'analysis', name: 'Analysis' },
  ];

  const filteredModules = selectedCategory === 'all' 
    ? educationModules 
    : educationModules.filter(module => module.category === selectedCategory);

  return (
    <div className="min-h-screen bg-white">
      {/* Header */}
      <div className="flex justify-between items-center px-5 pt-2.5 pb-4">
        <h1 className="text-2xl font-bold text-gray-800">Education</h1>
        <div className="flex">
          <div className="flex items-center ml-4">
            <Trophy className="h-[18px] w-[18px] text-yellow-500" />
            <span className="ml-1.5 text-sm font-semibold text-gray-800">1250 pts</span>
          </div>
          <div className="flex items-center ml-4">
            <Star className="h-[18px] w-[18px] text-orange-500" />
            <span className="ml-1.5 text-sm font-semibold text-gray-800">Level 8</span>
          </div>
        </div>
      </div>

      <div className="pb-24">
        {/* Earnings Progress Card */}
        <div className="px-5 mb-6">
          <EarningsProgressCard 
            currentEarnings={193} 
            targetEarnings={1000} 
          />
        </div>

        {/* Categories */}
        <div className="mb-1">
          <div className="flex space-x-3 px-5 overflow-x-auto scrollbar-hide">
            {categories.map(category => (
              <button
                key={category.id}
                className={`px-4 py-2 rounded-full whitespace-nowrap ${
                  selectedCategory === category.id
                    ? 'bg-indigo-600 text-white'
                    : 'bg-blue-50 text-gray-600'
                } font-semibold`}
                onClick={() => setSelectedCategory(category.id)}
              >
                {category.name}
              </button>
            ))}
          </div>
        </div>

        {/* Modules */}
        <div className="px-5">
          <div className="flex justify-between items-center mb-4">
            <h2 className="text-lg font-semibold text-gray-800">All Modules</h2>
          </div>
          
          <div className="space-y-4">
            {filteredModules.map(module => (
              <EducationModuleCard 
                key={module.id} 
                module={module as any}
                isExpanded={expandedModules.includes(module.id)}
                toggleExpansion={toggleModuleExpansion}
              />
            ))}
          </div>
        </div>
      </div>
    </div>
  );
} 