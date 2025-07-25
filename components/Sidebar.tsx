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
} from 'lucide-react';
import MessageCountBadge from './MessageCountBadge';

interface SidebarProps {
  userType?: 'student' | 'recruiter';
}

const studentNavLinks = [
  { name: 'Dashboard', href: '/', icon: Home },
  { name: 'Learn', href: '/education', icon: BookOpen },
  { name: 'Challenges', href: '/challenges', icon: Target },
  { name: 'Invest', href: '/invest', icon: TrendingUp },
  { name: 'Wealth Calculator', href: '/wealth-calculator', icon: Calculator },
  { name: 'Credit Builder', href: '/credit-card', icon: CreditCard },
  { name: 'Explore', href: '/explore', icon: Search },
  { name: 'Compete', href: '/compete', icon: Trophy },
  { name: 'Events', href: '/events', icon: Calendar },
  { name: 'Careers', href: '/careers', icon: Briefcase },
  { name: 'Applied Jobs', href: '/applied-jobs', icon: FileText },
  { name: 'Profile', href: '/profile', icon: User },
];

const recruiterNavLinks = [
  { name: 'Dashboard', href: '/recruit', icon: Home },
  { name: 'Post Jobs', href: '/recruit/post-job', icon: Briefcase },
  { name: 'Applicants', href: '/applicants', icon: Users },
  { name: 'All Users', href: '/users', icon: Users },
  { name: 'Events', href: '/events', icon: Calendar },
  { name: 'Company Profile', href: '/company-about-us', icon: Building2 },
  { name: 'User Valuations', href: '/explore', icon: TrendingUp },
  { name: 'Credit Builder', href: '/credit-card', icon: CreditCard },
  { name: 'Competitions', href: '/compete', icon: Trophy },


];

const studentBottomLinks = [
  { name: 'Messages', href: '/messages', icon: MessageCircle },
  { name: 'Settings', href: '/settings', icon: Settings },
];

const recruiterBottomLinks = [
  { name: 'Settings', href: '/settings', icon: Settings },
  { name: 'Messages', href: '/messages', icon: MessageCircle },
  { name: 'Refer', href: '/refer', icon: Gift },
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
      <nav className="flex-1 pt-8 pb-4 px-4">
        <div className="mb-6 px-4">
          <h2 className={`text-lg font-bold ${
            userType === 'student' ? 'text-green-900' : 'text-emerald-900'
          }`}>
            {userType === 'student' ? 'Student Portal' : 'Recruiter Portal'}
          </h2>
        </div>
        <ul className="space-y-2">
          {navLinks.map(({ name, href, icon: Icon }) => {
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
                  <Icon className={`h-5 w-5 ${isActive ? getActiveIconColor() : 'text-gray-500'} self-center`} />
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
          {bottomLinks.map(({ name, href, icon: Icon }) => (
            <li key={name}>
              <Link
                href={href}
                className="flex items-center px-4 py-2 rounded-xl transition-colors font-medium text-base gap-3 text-gray-900 hover:bg-gray-50"
              >
                <Icon className="h-5 w-5 text-gray-500" />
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