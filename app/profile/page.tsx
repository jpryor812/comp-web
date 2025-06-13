'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { 
  Settings, 
  Bell, 
  Shield, 
  CreditCard, 
  HelpCircle, 
  LogOut, 
  ChevronRight,
  ChevronLeft,
  User,
  Trophy,
  Target,
  TrendingUp,
  BookOpen,
  Star
} from 'lucide-react';

export default function ProfilePage() {
  const router = useRouter();
  const [pushNotifications, setPushNotifications] = useState(true);
  const [emailNotifications, setEmailNotifications] = useState(false);
  const [biometricAuth, setBiometricAuth] = useState(true);

  // User stats
  const userStats = {
    level: 8,
    totalEarnings: 193,
    completedLessons: 24,
    streakDays: 7,
    rank: 'Advanced Investor'
  };

  // Achievement data
  const achievements = [
    { name: "First Investment", progress: 100, icon: "🚀", completed: true, description: "Purchase a stock and become an official investor!" },
    { name: "Investing Basics", progress: 80, icon: "📚", completed: false, description: "Complete the Investing Fundamentals education module" },
    { name: "Market Pro", progress: 60, icon: "📈", completed: false, description: "Publish five reports on stocks you purchased and sold" },
    { name: "Risk Master", progress: 40, icon: "🛡️", completed: false, description: "Complete the Risk Management education module" },
    { name: "Options Wizard", progress: 20, icon: "✨", completed: false, description: "Successfully execute your first options trade" },
  ];

  const completedAchievements = achievements.filter(a => a.completed).length;

  return (
    <div className="min-h-screen bg-white">
      {/* Header */}
      <div className="flex items-center justify-between px-5 py-4">
        <button 
          className="w-10 h-10 rounded-full bg-purple-50 flex items-center justify-center"
          onClick={() => router.back()}
        >
          <ChevronLeft className="h-6 w-6 text-purple-600" />
        </button>
        
        <h1 className="text-2xl font-bold text-gray-800">Profile</h1>
        
        <button className="w-10 h-10 rounded-full bg-purple-50 flex items-center justify-center">
          <Settings className="h-6 w-6 text-purple-600" />
        </button>
      </div>

      <div className="px-5 py-4">
        {/* User Info Card */}
        <div className="flex items-center p-6 mx-5 mb-6 bg-white rounded-2xl shadow-md">
          <div className="relative mr-4">
            <div className="w-16 h-16 rounded-full bg-purple-600 flex items-center justify-center">
              <span className="text-2xl font-bold text-white">AZ</span>
            </div>
            <div className="absolute -bottom-1 -right-1 bg-emerald-500 rounded-xl px-2 py-0.5 border-2 border-white">
              <span className="text-xs font-bold text-white">Lv {userStats.level}</span>
            </div>
          </div>
          
          <div>
            <h2 className="text-xl font-bold text-gray-800 mb-1">Alex Zhang</h2>
            <p className="text-sm font-semibold text-purple-600 mb-0.5">{userStats.rank}</p>
            <p className="text-xs text-gray-500">Member since January 2024</p>
          </div>
        </div>

        {/* Stats Section */}
        <div className="mb-8">
          <h2 className="text-lg font-bold text-gray-800 mb-4">Your Progress</h2>
          <div className="grid grid-cols-2 gap-3">
            <div className="bg-white rounded-xl p-4 shadow-sm">
              <div className="w-12 h-12 rounded-full bg-gray-50 flex items-center justify-center mb-2">
                <CreditCard className="h-6 w-6 text-emerald-600" />
              </div>
              <p className="text-xl font-bold text-gray-800 mb-1">${userStats.totalEarnings}</p>
              <p className="text-xs text-gray-500 text-center">Total Earned</p>
            </div>
            
            <div className="bg-white rounded-xl p-4 shadow-sm">
              <div className="w-12 h-12 rounded-full bg-gray-50 flex items-center justify-center mb-2">
                <BookOpen className="h-6 w-6 text-purple-600" />
              </div>
              <p className="text-xl font-bold text-gray-800 mb-1">{userStats.completedLessons}</p>
              <p className="text-xs text-gray-500 text-center">Lessons Completed</p>
            </div>
            
            <div className="bg-white rounded-xl p-4 shadow-sm">
              <div className="w-12 h-12 rounded-full bg-gray-50 flex items-center justify-center mb-2">
                <Target className="h-6 w-6 text-red-500" />
              </div>
              <p className="text-xl font-bold text-gray-800 mb-1">{userStats.streakDays}</p>
              <p className="text-xs text-gray-500 text-center">Day Streak</p>
            </div>
            
            <div className="bg-white rounded-xl p-4 shadow-sm">
              <div className="w-12 h-12 rounded-full bg-gray-50 flex items-center justify-center mb-2">
                <Trophy className="h-6 w-6 text-amber-500" />
              </div>
              <p className="text-xl font-bold text-gray-800 mb-1">{completedAchievements}</p>
              <p className="text-xs text-gray-500 text-center">Achievements</p>
            </div>
          </div>
        </div>

        {/* Recent Achievements */}
        <div className="mb-8">
          <div className="flex justify-between items-center mb-4">
            <h2 className="text-lg font-bold text-gray-800">Recent Achievements</h2>
            <button className="text-sm font-semibold text-purple-600">See All</button>
          </div>
          
          <div className="bg-white rounded-xl p-4 shadow-sm">
            {achievements.slice(0, 3).map((achievement, index) => (
              <div key={index} className="flex items-center py-3 border-b border-gray-100 last:border-0">
                <div className="w-10 h-10 rounded-full bg-yellow-100 flex items-center justify-center mr-3">
                  <span className="text-lg">{achievement.icon}</span>
                </div>
                
                <div className="flex-1">
                  <p className="text-base font-semibold text-gray-800 mb-1">{achievement.name}</p>
                  <div className="flex items-center">
                    <div className="flex-1 h-1 bg-gray-200 rounded-full mr-2">
                      <div 
                        className={`h-full rounded-full ${
                          achievement.completed ? 'bg-emerald-500' : 'bg-purple-600'
                        }`}
                        style={{ width: `${achievement.progress}%` }}
                      />
                    </div>
                    <span className="text-xs text-gray-500 w-8 text-right">{achievement.progress}%</span>
                  </div>
                </div>
                
                {achievement.completed && (
                  <div className="w-6 h-6 rounded-full bg-emerald-500 flex items-center justify-center">
                    <span className="text-xs font-bold text-white">✓</span>
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>

        {/* Settings Section */}
        <div className="mb-8">
          <h2 className="text-lg font-bold text-gray-800 mb-4">Preferences</h2>
          
          <div className="space-y-2">
            <div className="flex justify-between items-center p-4 bg-white rounded-xl shadow-sm">
              <div className="flex items-center">
                <Bell className="h-5.5 w-5.5 text-gray-500" />
                <span className="ml-3 text-base text-gray-800">Push Notifications</span>
              </div>
              <label className="relative inline-flex items-center cursor-pointer">
                <input 
                  type="checkbox" 
                  className="sr-only peer"
                  checked={pushNotifications}
                  onChange={(e) => setPushNotifications(e.target.checked)}
                />
                <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-purple-600"></div>
              </label>
            </div>

            <div className="flex justify-between items-center p-4 bg-white rounded-xl shadow-sm">
              <div className="flex items-center">
                <span className="text-xl">✉️</span>
                <span className="ml-3 text-base text-gray-800">Email Notifications</span>
              </div>
              <label className="relative inline-flex items-center cursor-pointer">
                <input 
                  type="checkbox" 
                  className="sr-only peer"
                  checked={emailNotifications}
                  onChange={(e) => setEmailNotifications(e.target.checked)}
                />
                <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-purple-600"></div>
              </label>
            </div>

            <div className="flex justify-between items-center p-4 bg-white rounded-xl shadow-sm">
              <div className="flex items-center">
                <Shield className="h-5.5 w-5.5 text-gray-500" />
                <span className="ml-3 text-base text-gray-800">Biometric Authentication</span>
              </div>
              <label className="relative inline-flex items-center cursor-pointer">
                <input 
                  type="checkbox" 
                  className="sr-only peer"
                  checked={biometricAuth}
                  onChange={(e) => setBiometricAuth(e.target.checked)}
                />
                <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-purple-600"></div>
              </label>
            </div>
          </div>
        </div>

        {/* Account Options */}
        <div className="mb-8">
          <h2 className="text-lg font-bold text-gray-800 mb-4">Account</h2>
          
          <div className="space-y-2">
            <button className="w-full flex justify-between items-center p-4 bg-white rounded-xl shadow-sm">
              <div className="flex items-center">
                <User className="h-5.5 w-5.5 text-gray-500" />
                <span className="ml-3 text-base text-gray-800">Edit Profile</span>
              </div>
              <ChevronRight className="h-5 w-5 text-gray-400" />
            </button>

            <button className="w-full flex justify-between items-center p-4 bg-white rounded-xl shadow-sm">
              <div className="flex items-center">
                <CreditCard className="h-5.5 w-5.5 text-gray-500" />
                <span className="ml-3 text-base text-gray-800">Payment Methods</span>
              </div>
              <ChevronRight className="h-5 w-5 text-gray-400" />
            </button>

            <button className="w-full flex justify-between items-center p-4 bg-white rounded-xl shadow-sm">
              <div className="flex items-center">
                <Shield className="h-5.5 w-5.5 text-gray-500" />
                <span className="ml-3 text-base text-gray-800">Privacy & Security</span>
              </div>
              <ChevronRight className="h-5 w-5 text-gray-400" />
            </button>

            <button className="w-full flex justify-between items-center p-4 bg-white rounded-xl shadow-sm">
              <div className="flex items-center">
                <HelpCircle className="h-5.5 w-5.5 text-gray-500" />
                <span className="ml-3 text-base text-gray-800">Help & Support</span>
              </div>
              <ChevronRight className="h-5 w-5 text-gray-400" />
            </button>

            <button className="w-full flex justify-between items-center p-4 bg-white rounded-xl shadow-sm mt-2">
              <div className="flex items-center">
                <LogOut className="h-5.5 w-5.5 text-red-500" />
                <span className="ml-3 text-base text-red-500">Sign Out</span>
              </div>
              <ChevronRight className="h-5 w-5 text-red-500" />
            </button>
          </div>
        </div>

        {/* Bottom padding */}
        <div className="h-24" />
      </div>
    </div>
  );
} 