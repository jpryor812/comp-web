import Image from 'next/image';
import { Medal } from 'lucide-react';

export default function Header() {
  // Mock data
  const username = 'Jane Doe';
  const profilePic = '/profile_picture.jpg'; // Use a placeholder image in your public folder
  const userTitle = 'Senior Analyst';
  const userLevel = 8;
  const badgeCounts = {
    bronze: { count: 3, total: 12 },
    silver: { count: 2, total: 9 },
    gold: { count: 1, total: 6 },
  };
  const modulesCompleted = 13;
  const modulesTotal = 68;
  const challengesCompleted = 5;
  const challengesTotal = 30;
  const competitions = [
    { name: 'PPS Investment League', progress: 72, total: 300 },
    { name: 'Jane Street Options Trading', progress: 32, total: 400 },
  ];

  return (
    <header className="sticky top-0 z-30 bg-white border-b border-gray-100 flex items-center justify-between px-8 py-4 h-24 w-full">
      {/* Main Progress Area */}
      <div className="flex-1 flex justify-evenly items-center gap-8">
        {/* Education Modules */}
        <div className="flex flex-col w-64">
          <span className="text-sm font-semibold text-gray-700 mb-1">Education Modules completed</span>
          <div className="flex items-center gap-3">
            <div className="flex-1 h-3 bg-gray-200 rounded-full overflow-hidden">
              <div
                className="h-full bg-green-500 rounded-full transition-all"
                style={{ width: `${(modulesCompleted / modulesTotal) * 100}%` }}
              />
            </div>
            <span className="text-xs font-semibold text-gray-600 whitespace-nowrap ml-2">{modulesCompleted}/{modulesTotal} ({Math.round((modulesCompleted / modulesTotal) * 100)}%)</span>
          </div>
        </div>
        {/* Challenges */}
        <div className="flex flex-col w-64">
          <span className="text-sm font-semibold text-gray-700 mb-1">Challenges completed</span>
          <div className="flex items-center gap-3">
            <div className="flex-1 h-3 bg-gray-200 rounded-full overflow-hidden">
              <div
                className="h-full bg-blue-500 rounded-full transition-all"
                style={{ width: `${(challengesCompleted / challengesTotal) * 100}%` }}
              />
            </div>
            <span className="text-xs font-semibold text-gray-600 whitespace-nowrap ml-2">{challengesCompleted}/{challengesTotal} ({Math.round((challengesCompleted / challengesTotal) * 100)}%)</span>
          </div>
        </div>
        {/* Active Competitions */}
        <div className="flex flex-col w-72">
          <span className="text-sm font-semibold text-gray-700 mb-1">Active competitions: {competitions.length}</span>
          <div className="flex flex-col gap-1 mt-1">
            {/* Example hardcoded percentiles for each competition, with progress/total */}
            <div className="flex items-center justify-between text-xs text-gray-700">
              <span className="truncate max-w-[140px]">PPS Investment League:</span>
              <span className="ml-2 font-semibold">72/300</span>
              <span className="ml-2 font-semibold text-purple-600">73rd percentile</span>
            </div>
            <div className="flex items-center justify-between text-xs text-gray-700">
              <span className="truncate max-w-[140px]">Jane Street Options Trading:</span>
              <span className="ml-2 font-semibold">32/400</span>
              <span className="ml-2 font-semibold text-purple-600">92nd percentile</span>
            </div>
          </div>
        </div>
      </div>
      {/* User Info */}
      <div className="flex items-center gap-6 ml-8">
        {/* Badges */}
        <div className="flex flex-col items-center gap-1">
          <div className="flex gap-2">
            <div className="flex flex-col items-center">
              <Medal className="h-6 w-6 text-[#cd7f32]" />
              <span className="text-xs font-semibold text-gray-700 mt-0.5">{badgeCounts.bronze.count}/{badgeCounts.bronze.total}</span>
            </div>
            <div className="flex flex-col items-center">
              <Medal className="h-6 w-6 text-[#bfc1c2]" />
              <span className="text-xs font-semibold text-gray-700 mt-0.5">{badgeCounts.silver.count}/{badgeCounts.silver.total}</span>
            </div>
            <div className="flex flex-col items-center">
              <Medal className="h-6 w-6 text-[#ffd700]" />
              <span className="text-xs font-semibold text-gray-700 mt-0.5">{badgeCounts.gold.count}/{badgeCounts.gold.total}</span>
            </div>
          </div>
        </div>
        {/* Username and Title with Level Banner */}
        <div className="flex flex-col items-end mr-2 relative">
          <span className="font-semibold text-gray-800 text-base flex items-center">
            {username}
            <span className="ml-2 px-2 py-0.5 bg-purple-600 text-white text-xs font-bold rounded-full shadow-sm absolute -top-3 right-0 translate-x-1/2">
              Lv.{userLevel}
            </span>
          </span>
          <span className="text-xs text-gray-500 italic mt-0.5">"{userTitle}"</span>
        </div>
        {/* Profile Pic */}
        <div className="w-10 h-10 rounded-full overflow-hidden border-2 border-gray-200">
          <Image src={profilePic} alt="Profile" width={40} height={40} className="object-cover w-full h-full" />
        </div>
      </div>
    </header>
  );
} 