import Image from 'next/image';
import { Medal, Trophy, BarChart, Book } from 'lucide-react';

export default function Header() {
  // Mock data
  const username = 'Jane Doe';
  const profilePic = '/profile_picture.jpg';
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
    { name: 'PPS Investment League', progress: 72, total: 300, percentile: 73 },
    { name: 'Jane Street Options', progress: 32, total: 400, percentile: 92 },
  ];

  const StatCard = ({ title, value, icon: Icon, color, children }: any) => (
    <div className="flex-1">
      <div className="flex items-center gap-2">
        <Icon className={`w-4 h-4 ${color}`} />
        <span className="text-sm font-semibold text-gray-600">{title}</span>
      </div>
      <div className="mt-2">{children}</div>
    </div>
  );

  const ProgressBar = ({ value, total, color }: any) => (
    <div className="flex items-center gap-3">
      <div className="flex-1 h-2 bg-gray-200 rounded-full overflow-hidden">
        <div
          className={`h-full rounded-full transition-all ${color}`}
          style={{ width: `${(value / total) * 100}%` }}
        />
      </div>
      <span className="text-xs font-semibold text-gray-500 whitespace-nowrap">{value}/{total}</span>
    </div>
  );

  return (
    <header className="sticky top-0 z-30 bg-white/70 backdrop-blur-lg border-b border-gray-200 flex items-center justify-between px-6 py-3 h-24 w-full">
      {/* Main Progress Area */}
      <div className="flex-1 flex justify-evenly items-center gap-8">
        <StatCard title="Education" icon={Book} color="text-green-500">
          <ProgressBar value={modulesCompleted} total={modulesTotal} color="bg-green-500" />
        </StatCard>
        
        <StatCard title="Challenges" icon={Trophy} color="text-blue-500">
          <ProgressBar value={challengesCompleted} total={challengesTotal} color="bg-blue-500" />
        </StatCard>
        
        <StatCard title="Competitions" icon={BarChart} color="text-purple-600">
          <div className="flex flex-col gap-1 mt-1">
            {competitions.map(comp => (
              <div key={comp.name} className="flex items-center justify-between text-xs text-gray-600">
                <span className="text-xs font-semibold text-gray-600">{comp.name}: 192/8000</span>
                <span className="font-semibold text-purple-600">{comp.percentile}th percentile</span>
              </div>
            ))}
          </div>
        </StatCard>
      </div>

      {/* User Info */}
      <div className="flex items-center gap-4 ml-8">
        {/* Badges */}
        <div className="flex gap-3">
          <div className="flex flex-col items-center" title="Bronze Badges">
            <Medal className="h-6 w-6 text-[#cd7f32]" />
            <span className="text-xs font-semibold text-gray-500 mt-1">{badgeCounts.bronze.count}/{badgeCounts.bronze.total}</span>
          </div>
          <div className="flex flex-col items-center" title="Silver Badges">
            <Medal className="h-6 w-6 text-[#bfc1c2]" />
            <span className="text-xs font-semibold text-gray-500 mt-1">{badgeCounts.silver.count}/{badgeCounts.silver.total}</span>
          </div>
          <div className="flex flex-col items-center" title="Gold Badges">
            <Medal className="h-6 w-6 text-[#ffd700]" />
            <span className="text-xs font-semibold text-gray-500 mt-1">{badgeCounts.gold.count}/{badgeCounts.gold.total}</span>
          </div>
        </div>

        {/* Username and Title */}
        <div className="text-right">
          <span className="font-semibold text-gray-800 text-base">{username}</span>
          <p className="text-xs text-gray-500 italic">"{userTitle}"</p>
        </div>

        {/* Profile Pic with Level */}
        <div className="relative">
          <div className="w-12 h-12 rounded-full overflow-hidden ring-2 ring-offset-2 ring-offset-white ring-purple-500">
            <Image src={profilePic} alt="Profile" width={48} height={48} className="object-cover w-full h-full" />
          </div>
          <span className="absolute -top-1 -right-2 px-2 py-0.5 bg-gradient-to-r from-purple-600 to-blue-500 text-white text-[10px] font-bold rounded-full shadow-lg">
            LVL {userLevel}
          </span>
        </div>
      </div>
    </header>
  );
} 