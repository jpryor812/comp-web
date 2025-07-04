import Image from 'next/image';
import { Medal, Trophy, BarChart, Book, User, Building2, LogOut } from 'lucide-react';
import { supabase } from '@/utils/supabase';
import { useRouter } from 'next/navigation';

interface Profile {
  id: string;
  user_id: string;
  username: string;
  first_name: string;
  last_name: string;
  user_type: 'student' | 'recruiter';
  email: string;
}

interface HeaderProps {
  userType?: 'student' | 'recruiter';
  profile?: Profile | null;
}

export default function Header({ userType = 'student', profile }: HeaderProps) {
  const router = useRouter();
  
  // Detect if user is on Chrome
  const isChrome = typeof window !== 'undefined' && /Chrome/.test(navigator.userAgent) && /Google Inc/.test(navigator.vendor);
  
  const handleLogout = async (event?: React.MouseEvent) => {
    const debugMode = event?.shiftKey || false;
    
    if (debugMode) {
      console.log('🐛 DEBUG MODE ENABLED - Detailed logout debugging');
      console.log('🔍 Browser info:', {
        userAgent: navigator.userAgent,
        isChrome,
        cookieEnabled: navigator.cookieEnabled,
        language: navigator.language,
        onLine: navigator.onLine
      });
      
      // Check current auth state
      try {
        const { data: { session }, error } = await supabase.auth.getSession();
        console.log('🔐 Current session state:', {
          hasSession: !!session,
          sessionError: error?.message,
          userId: session?.user?.id,
          expiresAt: session?.expires_at
        });
      } catch (authError) {
        console.error('❌ Error checking auth state:', authError);
      }
      
      // Check storage
      const storageInfo = {
        localStorageKeys: Object.keys(localStorage).filter(key => 
          key.includes('supabase') || key.includes('auth')
        ),
        sessionStorageKeys: Object.keys(sessionStorage).filter(key => 
          key.includes('supabase') || key.includes('auth')
        )
      };
      console.log('💾 Storage info:', storageInfo);
      
      if (!confirm('Continue with logout?')) {
        return;
      }
    }
    
    console.log('🚪 Logout initiated...', { isChrome, debugMode, userAgent: navigator.userAgent });
    
    try {
      // Add loading state prevention (prevent multiple clicks)
      const button = document.querySelector('button[title="Logout"]') as HTMLButtonElement;
      if (button) {
        button.disabled = true;
        button.style.opacity = '0.5';
      }

      console.log('🔓 Calling supabase.auth.signOut()...');
      const { error } = await supabase.auth.signOut();
      
      if (error) {
        console.error('❌ Logout error:', error);
        throw error;
      }
      
      console.log('✅ Supabase logout successful');
      
      // Clear any additional browser storage that might interfere
      try {
        localStorage.removeItem('supabase.auth.token');
        sessionStorage.clear();
        console.log('🧹 Cleared additional storage');
      } catch (storageError) {
        console.warn('⚠️ Could not clear storage:', storageError);
      }
      
      // Chrome-specific handling
      if (isChrome) {
        console.log('🌐 Chrome detected - using Chrome-specific logout');
        // Longer delay for Chrome
        await new Promise(resolve => setTimeout(resolve, 300));
        
        // Force a page reload before redirect in Chrome
        window.location.replace('/login');
      } else {
        // Standard handling for other browsers
        console.log('🔄 Standard browser - using normal redirect');
        await new Promise(resolve => setTimeout(resolve, 100));
        
        if (typeof window !== 'undefined') {
          window.location.href = '/login';
        } else {
          router.push('/login');
        }
      }
      
    } catch (error) {
      console.error('💥 Logout failed:', error);
      
      // Re-enable button
      const button = document.querySelector('button[title="Logout"]') as HTMLButtonElement;
      if (button) {
        button.disabled = false;
        button.style.opacity = '1';
      }
      
      // Show user feedback
      alert('Logout failed. Please try again or refresh the page.');
      
      // Force redirect even if logout failed (as a fallback)
      if (confirm('Force logout and redirect to login page?')) {
        localStorage.clear();
        sessionStorage.clear();
        window.location.href = '/login';
      }
    }
  };

  // Mock data for students
  const studentData = {
    username: profile?.username || 'Student',
    displayName: profile ? `${profile.first_name} ${profile.last_name}` : 'Student',
    profilePic: '/profile_picture.jpg',
    userTitle: 'Finance Student',
    userLevel: 8,
    badgeCounts: {
      bronze: { count: 3, total: 12 },
      silver: { count: 2, total: 9 },
      gold: { count: 1, total: 6 },
    },
    modulesCompleted: 13,
    modulesTotal: 68,
    challengesCompleted: 5,
    challengesTotal: 30,
    competitions: [
      { name: 'Comp Quarterly Push', progress: 32, total: 400, percentile: 92 },
    ],
  };

  // Mock data for recruiters
  const recruiterData = {
    username: profile?.username || 'Recruiter',
    displayName: profile ? `${profile.first_name} ${profile.last_name}` : 'Recruiter',
    profilePic: '/profile_picture.jpg',
    userTitle: 'Talent Acquisition',
    company: 'Tech Corp',
    jobsPosted: 12,
    activeJobs: 8,
    applicantsReceived: 156,
    interviewsScheduled: 23,
  };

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

  const renderStudentContent = () => (
    <div className="flex-1 flex items-center gap-8">
      <div className="flex-[0.9]">
        <StatCard title="Education" icon={Book} color="text-blue-500">
          <ProgressBar value={studentData.modulesCompleted} total={studentData.modulesTotal} color="bg-blue-500" />
        </StatCard>
      </div>
      <div className="flex-[0.9]">
        <StatCard title="Challenges" icon={Trophy} color="text-blue-500">
          <ProgressBar value={studentData.challengesCompleted} total={studentData.challengesTotal} color="bg-blue-500" />
        </StatCard>
      </div>
      <div className="flex-[1.2]">
        <StatCard title="Competitions" icon={BarChart} color="text-blue-600">
          <div className="flex flex-col gap-1 mt-1">
            {studentData.competitions.map((comp: any) => (
              <div key={comp.name} className="flex items-center justify-between text-xs text-gray-600">
                <span className="text-xs font-semibold text-gray-600">{comp.name}: 192/8000</span>
                <span className="font-semibold text-blue-600">{comp.percentile}th percentile</span>
              </div>
            ))}
          </div>
        </StatCard>
      </div>
    </div>
  );

  const renderRecruiterContent = () => (
    <div className="flex-1 flex justify-evenly items-center gap-8">
      <StatCard title="Jobs Posted" icon={Building2} color="text-emerald-500">
        <div className="text-2xl font-bold text-emerald-600">{recruiterData.jobsPosted}</div>
        <div className="text-xs text-gray-500">Active: {recruiterData.activeJobs}</div>
      </StatCard>
      
      <StatCard title="Applicants" icon={User} color="text-emerald-500">
        <div className="text-2xl font-bold text-emerald-600">{recruiterData.applicantsReceived}</div>
        <div className="text-xs text-gray-500">Total received</div>
      </StatCard>
      
      <StatCard title="Interviews" icon={BarChart} color="text-emerald-600">
        <div className="text-2xl font-bold text-emerald-600">{recruiterData.interviewsScheduled}</div>
        <div className="text-xs text-gray-500">Scheduled this month</div>
      </StatCard>
    </div>
  );

  return (
    <header className={`sticky top-0 z-30 bg-white/70 backdrop-blur-lg border-b border-gray-200 flex items-center justify-between px-6 py-3 h-24 w-full ${
      userType === 'student' ? 'border-blue-200' : 'border-emerald-200'
    }`}>
      {/* Main Content Area */}
      {userType === 'student' ? renderStudentContent() : renderRecruiterContent()}

      {/* User Info */}
      <div className="flex items-center gap-4 ml-8">
        {userType === 'student' && (
          /* Badges for students */
          <div className="flex gap-3">
            <div className="flex flex-col items-center" title="Bronze Badges">
              <Medal className="h-6 w-6 text-[#cd7f32]" />
              <span className="text-xs font-semibold text-gray-500 mt-1">{studentData.badgeCounts.bronze.count}/{studentData.badgeCounts.bronze.total}</span>
            </div>
            <div className="flex flex-col items-center" title="Silver Badges">
              <Medal className="h-6 w-6 text-[#bfc1c2]" />
              <span className="text-xs font-semibold text-gray-500 mt-1">{studentData.badgeCounts.silver.count}/{studentData.badgeCounts.silver.total}</span>
            </div>
            <div className="flex flex-col items-center" title="Gold Badges">
              <Medal className="h-6 w-6 text-[#ffd700]" />
              <span className="text-xs font-semibold text-gray-500 mt-1">{studentData.badgeCounts.gold.count}/{studentData.badgeCounts.gold.total}</span>
            </div>
          </div>
        )}

        {/* Username and Title */}
        <div className="text-right">
          <span className="font-semibold text-gray-800 text-base">
            {userType === 'student' ? studentData.displayName : recruiterData.displayName}
          </span>
          <p className="text-xs text-gray-500 italic">
            "{userType === 'student' ? studentData.userTitle : recruiterData.userTitle}"
          </p>
          {userType === 'recruiter' && (
            <p className="text-xs text-emerald-600 font-medium">{recruiterData.company}</p>
          )}
        </div>

        {/* Profile Pic with Level/Badge */}
        <div className="relative">
          <div className={`w-12 h-12 rounded-full overflow-hidden ring-2 ring-offset-2 ring-offset-white ${
            userType === 'student' ? 'ring-blue-500' : 'ring-emerald-500'
          }`}>
            <Image 
              src={userType === 'student' ? studentData.profilePic : recruiterData.profilePic} 
              alt="Profile" 
              width={48} 
              height={48} 
              className="object-cover w-full h-full" 
            />
          </div>
          <span className={`absolute -top-1 -right-2 px-2 py-0.5 text-white text-[10px] font-bold rounded-full shadow-lg ${
            userType === 'student' 
              ? 'bg-gradient-to-r from-blue-600 to-purple-500' 
              : 'bg-gradient-to-r from-emerald-600 to-teal-500'
          }`}>
            {userType === 'student' ? `LVL ${studentData.userLevel}` : 'REC'}
          </span>
        </div>

        {/* Logout Button */}
        <button
          onClick={handleLogout}
          className="p-2 rounded-lg hover:bg-gray-100 transition-colors"
          title="Logout (Hold Shift + Click for debug mode)"
        >
          <LogOut className="h-5 w-5 text-gray-500" />
        </button>
      </div>
    </header>
  );
} 