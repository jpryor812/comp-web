'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
  BookOpen,
  Trophy,
  Target,
  Briefcase,
  User,
  MessageCircle,
  Settings,
  Gift,
  TrendingUp,
  User2,
  Building2,
  Home,
  FileText,
  Users,
  Check,
  Search,
  Calendar,
  Calculator,
  CreditCard,
  BookText,
} from 'lucide-react';
import MessageCountBadge from './MessageCountBadge';

interface SidebarProps {
  userType?: 'student' | 'recruiter';
}

const studentNavLinks = [
  { name: 'Dashboard', href: '/', icon: Home, color: 'text-blue-500' },
  { name: 'Learn', href: '/education', icon: BookOpen, color: 'text-purple-500' },
  { name: 'Journal', href: '/journal', icon: BookText, color: 'text-indigo-500' },
  { name: 'Challenges', href: '/challenges', icon: Target, color: 'text-orange-500' },
  { name: 'Invest', href: '/invest', icon: TrendingUp, color: 'text-emerald-500' },
  { name: 'Wealth Calculator', href: '/wealth-calculator', icon: Calculator, color: 'text-yellow-500' },
  { name: 'Credit Builder', href: '/credit-card', icon: CreditCard, color: 'text-indigo-500' },
  { name: 'Explore', href: '/explore', icon: Search, color: 'text-pink-500' },
  { name: 'Compete', href: '/compete', icon: Trophy, color: 'text-amber-500' },
  { name: 'Events', href: '/events', icon: Calendar, color: 'text-cyan-500' },
  { name: 'Careers', href: '/careers', icon: Briefcase, color: 'text-red-500' },
  { name: 'Applied Jobs', href: '/applied-jobs', icon: FileText, color: 'text-teal-500' },
  { name: 'Profile', href: '/profile', icon: User, color: 'text-violet-500' },
];

const recruiterNavLinks = [
  { name: 'Dashboard', href: '/recruit', icon: Home, color: 'text-blue-500' },
  { name: 'Post Jobs', href: '/recruit/post-job', icon: Briefcase, color: 'text-red-500' },
  { name: 'Applicants', href: '/applicants', icon: Users, color: 'text-purple-500' },
  { name: 'All Users', href: '/users', icon: Users, color: 'text-indigo-500' },
  { name: 'Events', href: '/events', icon: Calendar, color: 'text-cyan-500' },
  { name: 'Company Profile', href: '/company-about-us', icon: Building2, color: 'text-orange-500' },
  { name: 'User Valuations', href: '/explore', icon: TrendingUp, color: 'text-emerald-500' },
  { name: 'Credit Builder', href: '/credit-card', icon: CreditCard, color: 'text-yellow-500' },
  { name: 'Competitions', href: '/compete', icon: Trophy, color: 'text-amber-500' },
];

const studentBottomLinks = [
  { name: 'Messages', href: '/messages', icon: MessageCircle, color: 'text-pink-500' },
  { name: 'Settings', href: '/settings', icon: Settings, color: 'text-gray-500' },
];

const recruiterBottomLinks = [
  { name: 'Settings', href: '/settings', icon: Settings, color: 'text-gray-500' },
  { name: 'Messages', href: '/messages', icon: MessageCircle, color: 'text-pink-500' },
  { name: 'Refer', href: '/refer', icon: Gift, color: 'text-green-500' },
];

export default function Sidebar({ userType = 'student' }: SidebarProps) {
  const pathname = usePathname();
  
  const navLinks = userType === 'student' ? studentNavLinks : recruiterNavLinks;
  const bottomLinks = userType === 'student' ? studentBottomLinks : recruiterBottomLinks;
  
  const getActiveColor = () => {
    return userType === 'student' ? 'bg-green-50 text-green-600' : 'bg-emerald-50 text-emerald-600';
  };
  
  const getActiveIconColor = () => {
    return userType === 'student' ? 'text-green-500' : 'text-emerald-500';
  };
  
  const getActiveBadgeColor = () => {
    return userType === 'student' ? 'bg-green-400' : 'bg-emerald-400';
  };

  return (
    <aside className={`fixed top-0 left-0 h-screen w-64 bg-white border-r border-gray-100 flex flex-col justify-between z-40 ${
      userType === 'student' ? 'border-green-100' : 'border-emerald-100'
    }`}>
      <nav className="flex-1 pt-8 pb-2 px-4">
        <div className="mb-6 px-4">
          <h2 className={`text-lg font-bold ${
            userType === 'student' ? 'text-green-900' : 'text-emerald-900'
          }`}>
            {userType === 'student' ? 'Student Portal' : 'Recruiter Portal'}
          </h2>
        </div>
        <ul className="space-y-2">
          {navLinks.map(({ name, href, icon: Icon, color }) => {
            const isActive =
              href === '/'
                ? pathname === '/'
                : href === '/recruit'
                ? pathname === '/recruit'
                : pathname.startsWith(href) && href !== '/';
            return (
              <li key={name}>
                <Link
                  href={href}
                  className={`flex items-center px-4 py-2 rounded-xl transition-colors font-medium text-base gap-3
                    ${isActive ? getActiveColor() : 'text-gray-900 hover:bg-gray-50'}`}
                >
                  <Icon className={`h-5 w-5 ${isActive ? getActiveIconColor() : color} self-center`} />
                  {name}
                  {isActive && (
                    <span className="ml-auto">
                      <span className={`w-5 h-5 rounded-full ${getActiveBadgeColor()} text-white flex`}>
                        <Check className="w-5 h-5 text-white relative top-[1px]" />
                      </span>
                    </span>
                  )}
                </Link>
              </li>
            );
          })}
        </ul>
      </nav>
      <div className="px-4 pb-8">
        <ul className="space-y-2">
          {bottomLinks.map(({ name, href, icon: Icon, color }) => (
            <li key={name}>
              <Link
                href={href}
                className="flex items-center px-4 py-2 rounded-xl transition-colors font-medium text-base gap-3 text-gray-900 hover:bg-gray-50"
              >
                <Icon className={`h-5 w-5 ${color}`} />
                {name}
                {name === 'Messages' && (
                  <MessageCountBadge className="ml-auto" />
                )}
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </aside>
  );
} 