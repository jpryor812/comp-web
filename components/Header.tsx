import Image from 'next/image';
import { Medal, Trophy, BarChart, Book, User, Building2, LogOut, DollarSign } from 'lucide-react';
import { supabase } from '@/utils/supabase';
import { useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';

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
  
  // Add CSS for balance animation
  useEffect(() => {
    const style = document.createElement('style');
    style.textContent = `
      @keyframes balancePulse {
        0% { transform: scale(1); }
        50% { transform: scale(1.3); }
        100% { transform: scale(1.25); }
      }
      
      @keyframes balanceGlow {
        0% { box-shadow: 0 0 5px rgba(147, 51, 234, 0.3); }
        50% { box-shadow: 0 0 20px rgba(147, 51, 234, 0.8), 0 0 30px rgba(147, 51, 234, 0.6); }
        100% { box-shadow: 0 0 5px rgba(147, 51, 234, 0.3); }
      }
      
      .balance-animation {
        animation: balancePulse 0.6s ease-out, balanceGlow 1s ease-in-out;
      }
    `;
    document.head.appendChild(style);
    
    return () => {
      document.head.removeChild(style);
    };
  }, []);
  
  const [studentData, setStudentData] = useState({
    username: profile?.username || 'Student',
    displayName: profile ? `${profile.first_name} ${profile.last_name}` : 'Student',
    profilePic: '/profile_picture.jpg',
    userTitle: '',
    userLevel: 8,
    badgeCounts: {
      bronze: { count: 3, total: 12 },
      silver: { count: 2, total: 9 },
      gold: { count: 1, total: 6 },
    },
    modulesCompleted: 0, // This will now represent completed lessons
    modulesTotal: 0, // This will now represent total lessons
    challengesCompleted: 0,
    challengesTotal: 0,
    walletBalance: 0, // Will be calculated from earned rewards
    competitions: [
      { name: 'Comp Quarterly Push', progress: 32, total: 400, percentile: 92 },
    ],
  });
  const [loading, setLoading] = useState(true);
  const [balanceAnimation, setBalanceAnimation] = useState(false);
  
  // Helper functions to fetch data
  const getUserCompletedEducationLessons = async () => {
    try {
      const { data: { user }, error: authError } = await supabase.auth.getUser();
      if (authError || !user) {
        return { success: false, error: 'Not authenticated' };
      }

      // Get all lessons
      const { data: allLessons, error: lessonsError } = await supabase
        .from('education_lessons')
        .select('id')
        .order('order_index', { ascending: true });

      if (lessonsError) {
        return { success: false, error: lessonsError.message };
      }

      if (!allLessons || allLessons.length === 0) {
        return { success: true, completedLessons: 0, totalLessons: 0 };
      }

      // Get user's completed lessons
      const { data: completedLessons, error: progressError } = await supabase
        .from('education_user_progress')
        .select('lesson_id')
        .eq('user_id', user.id)
        .eq('completed', true);

      if (progressError) {
        return { success: false, error: progressError.message };
      }

      return { 
        success: true, 
        completedLessons: completedLessons?.length || 0,
        totalLessons: allLessons.length
      };
    } catch (error) {
      return { success: false, error: 'Failed to fetch completed education lessons' };
    }
  };

  const getUserCompletedChallengesCount = async () => {
    try {
      const { data: { user }, error: authError } = await supabase.auth.getUser();
      if (authError || !user) {
        return { success: false, error: 'Not authenticated' };
      }

      const { data, error } = await supabase
        .from('challenge_results')
        .select('id')
        .eq('user_id', user.id)
        .eq('completed', true);

      if (error) {
        return { success: false, error: error.message };
      }

      return { success: true, completedChallenges: data?.length || 0 };
    } catch (error) {
      return { success: false, error: 'Failed to fetch completed challenges count' };
    }
  };

  const getTotalChallenges = async () => {
    try {
      const { data, error } = await supabase
        .from('challenges')
        .select('id')
        .order('category', { ascending: true })
        .order('difficulty', { ascending: true });

      if (error) {
        return { success: false, error: error.message };
      }

      return { success: true, totalChallenges: data?.length || 0 };
    } catch (error) {
      return { success: false, error: 'Failed to fetch total challenges' };
    }
  };

  const getUserEarnedRewards = async () => {
    try {
      const { data: { user }, error: authError } = await supabase.auth.getUser();
      if (authError || !user) {
        return { success: false, error: 'Not authenticated' };
      }

      // Get user's completed lessons with their rewards
      const { data: completedLessons, error } = await supabase
        .from('education_user_progress')
        .select(`
          lesson_id,
          education_lessons!inner(
            id,
            title,
            reward
          )
        `)
        .eq('user_id', user.id)
        .eq('completed', true);

      if (error) {
        return { success: false, error: error.message };
      }

      // Calculate total rewards (only count lessons that actually have rewards)
      const totalRewards = completedLessons?.reduce((total, progress) => {
        const lesson = progress.education_lessons as any;
        if (lesson && lesson.reward && typeof lesson.reward === 'number') {
          return total + lesson.reward;
        }
        return total;
      }, 0) || 0;

      return { success: true, totalRewards };
    } catch (error) {
      return { success: false, error: 'Failed to fetch earned rewards' };
    }
  };

  const getUserProfile = async () => {
    try {
      const { data: { user }, error: authError } = await supabase.auth.getUser();
      if (authError || !user) {
        console.error('❌ Auth error in getUserProfile:', authError);
        return { success: false, error: 'Not authenticated' };
      }

      console.log('🔍 Fetching profile for user:', user.id);

      // First, let's see what fields are actually available
      const { data: profile, error } = await supabase
        .from('profiles')
        .select('*')
        .eq('user_id', user.id)
        .single();

      if (error) {
        console.error('❌ Error fetching profile:', error);
        return { success: false, error: error.message };
      }

      console.log('✅ Profile data fetched:', profile);

      return { success: true, profile };
    } catch (error) {
      console.error('💥 Exception in getUserProfile:', error);
      return { success: false, error: 'Failed to fetch user profile' };
    }
  };

  // Fetch dynamic data for students
  useEffect(() => {
    const fetchStudentData = async () => {
      if (userType === 'student') {
        try {
          setLoading(true);
          
          // Fetch all data in parallel
          const [educationResult, challengesResult, totalChallengesResult, profileResult, rewardsResult] = await Promise.all([
            getUserCompletedEducationLessons(),
            getUserCompletedChallengesCount(),
            getTotalChallenges(),
            getUserProfile(),
            getUserEarnedRewards()
          ]);

          if (educationResult.success) {
            setStudentData(prev => ({
              ...prev,
              modulesCompleted: educationResult.completedLessons || 0,
              modulesTotal: educationResult.totalLessons || 0
            }));
          }

          if (challengesResult.success) {
            setStudentData(prev => ({
              ...prev,
              challengesCompleted: challengesResult.completedChallenges || 0
            }));
          }

          if (totalChallengesResult.success) {
            setStudentData(prev => ({
              ...prev,
              challengesTotal: totalChallengesResult.totalChallenges || 0
            }));
          }

          // Update profile data from Supabase
          if (profileResult.success && profileResult.profile) {
            const profile = profileResult.profile;
            console.log('🔄 Updating student data with profile:', profile);
            
            // Check if we have the expected fields
            console.log('🔍 Profile fields check:', {
              hasUsername: !!profile.username,
              hasFirstName: !!profile.first_name,
              hasLastName: !!profile.last_name,
              hasCurrentLevel: !!profile.current_level,
              hasProfilePic: !!profile.profile_picture_url,
              profilePicUrl: profile.profile_picture_url
            });
            
            const updatedData = {
              username: profile.username || studentData.username,
              displayName: profile.first_name && profile.last_name 
                ? `${profile.first_name} ${profile.last_name}` 
                : profile.username || studentData.displayName,
              userLevel: profile.current_level || studentData.userLevel,
              profilePic: profile.profile_picture_url || studentData.profilePic
            };
            
            console.log('📝 Updated student data:', updatedData);
            
            setStudentData(prev => ({
              ...prev,
              ...updatedData
            }));
          } else {
            console.log('⚠️ Profile result not successful:', profileResult);
            console.log('❌ Profile error details:', profileResult.error);
          }

          // Update wallet balance with earned rewards
          if (rewardsResult.success) {
            console.log('💰 Updating wallet balance with earned rewards:', rewardsResult.totalRewards);
            const newBalance = rewardsResult.totalRewards || 0;
            
            // Check if balance increased to trigger animation
            if (newBalance > studentData.walletBalance) {
              console.log('🎉 Balance increased! Triggering animation...');
              setBalanceAnimation(true);
              // Reset animation after it completes
              setTimeout(() => setBalanceAnimation(false), 1000);
            }
            
            setStudentData(prev => ({
              ...prev,
              walletBalance: newBalance
            }));
          } else {
            console.log('⚠️ Rewards result not successful:', rewardsResult);
          }

        } catch (error) {
          console.error('Error fetching student data:', error);
        } finally {
          setLoading(false);
        }
      }
    };

    fetchStudentData();
  }, [userType, profile]);

  const handleLogout = async () => {
    try {
      await supabase.auth.signOut();
      router.push('/login');
    } catch (error) {
      console.error('Logout failed:', error);
      alert('Logout failed. Please try again.');
    }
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
    <div className="flex-1 grid grid-cols-14 gap-4 items-center">
      {/* Column 1: Lessons Progress */}
      <div className="col-span-3">
        <StatCard title="Lessons" icon={Book} color="text-blue-500">
          {loading ? (
            <div className="flex items-center gap-3">
              <div className="flex-1 h-2 bg-gray-200 rounded-full overflow-hidden">
                <div className="h-full bg-gray-300 rounded-full animate-pulse" style={{ width: '60%' }} />
              </div>
              <span className="text-xs font-semibold text-gray-400">Loading...</span>
            </div>
          ) : (
            <ProgressBar value={studentData.modulesCompleted} total={studentData.modulesTotal} color="bg-blue-500" />
          )}
        </StatCard>
      </div>

      {/* Column 2: Challenges Progress */}
      <div className="col-span-3">
        <StatCard title="Challenges" icon={Trophy} color="text-blue-500">
          {loading ? (
            <div className="flex items-center gap-3">
              <div className="flex-1 h-2 bg-gray-200 rounded-full overflow-hidden">
                <div className="h-full bg-gray-300 rounded-full animate-pulse" style={{ width: '40%' }} />
              </div>
              <span className="text-xs font-semibold text-gray-400">Loading...</span>
            </div>
          ) : (
            <ProgressBar value={studentData.challengesCompleted} total={studentData.challengesTotal} color="bg-blue-500" />
          )}
        </StatCard>
      </div>

      {/* Column 3: Wallet */}
      <div className="col-span-2">
        <div className={`flex items-center gap-3 bg-gradient-to-r from-purple-50 to-indigo-50 px-4 py-2 rounded-lg border border-purple-200 ${
          balanceAnimation ? 'balance-animation bg-gradient-to-r from-purple-100 to-indigo-100 border-purple-400' : ''
        }`}>
          <DollarSign className={`h-5 w-5 text-purple-600 ${
            balanceAnimation ? 'text-purple-700' : ''
          }`} />
          <div className="text-left">
            <div className={`text-sm font-semibold text-purple-700 ${
              balanceAnimation ? 'text-purple-800 font-bold' : ''
            }`}>
              ${studentData.walletBalance.toFixed(2)}
            </div>
            <div className="text-xs text-purple-600">Balance</div>
            <div className="text-[8px] text-purple-500 font-medium leading-tight">
              Transfers: Friday, 12:00pm EST
            </div>
          </div>
        </div>
      </div>

      {/* Column 4: Badges */}
      <div className="col-span-1">
        <div className="px-2 flex gap-3 justify-start">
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
      </div>

      {/* Column 5: Profile, User Info & Logout */}
      <div className="px-2 col-span-2 flex items-center justify-end gap-3">
        <div className="relative">
          <div className="w-12 h-12 rounded-full overflow-hidden ring-2 ring-offset-2 ring-offset-white ring-blue-500 bg-gray-200">
            <Image 
              src={studentData.profilePic} 
              alt="Profile" 
              width={48} 
              height={48} 
              className="object-cover w-full h-full" 
              onError={(e) => {
                console.error('❌ Image failed to load:', studentData.profilePic);
                e.currentTarget.style.display = 'none';
              }}
              onLoad={() => {
                console.log('✅ Image loaded successfully:', studentData.profilePic);
              }}
            />
          </div>
          <span className="absolute -top-1 -right-2 px-2 py-0.5 text-white text-[10px] font-bold rounded-full shadow-lg bg-gradient-to-r from-blue-600 to-purple-500">
            LVL {studentData.userLevel}
          </span>
        </div>

        <div className="flex flex-col items-start justify-center gap-1">
          <div className="text-left">
            <span className="font-semibold text-gray-800 text-sm block">
              {studentData.displayName}
            </span>
            <p className="text-xs text-gray-500 italic">
              {studentData.userTitle}
            </p>
          </div>
          
          <button
            onClick={handleLogout}
            className="p-1 rounded-lg hover:bg-gray-100 transition-colors"
            title="Logout"
          >
            <LogOut className="h-4 w-4 text-gray-500" />
          </button>
        </div>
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
    <header className={`fixed top-0 left-64 z-30 bg-white/70 backdrop-blur-lg border-b border-gray-200 flex items-center px-6 py-1 h-24 w-full ${
      userType === 'student' ? 'border-blue-200' : 'border-emerald-200'
    }`}>
      {/* Main Content Area */}
      {userType === 'student' ? renderStudentContent() : renderRecruiterContent()}
    </header>
  );
} 