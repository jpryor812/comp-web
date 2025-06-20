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
} from 'lucide-react';

const navLinks = [
  { name: 'Learn', href: '/education', icon: BookOpen },
  { name: 'Compete', href: '/compete', icon: Trophy },
  { name: 'Challenges', href: '/challenges', icon: Target },
  { name: 'Invest', href: '/invest', icon: TrendingUp },
  { name: 'Jobs', href: '/careers', icon: Briefcase },
  { name: 'Post a Job', href: '/employer', icon: Briefcase },
  { name: 'Profile', href: '/profile', icon: User },
  { name: 'Messages', href: '/messages', icon: MessageCircle },
  { name: 'About us', href: '/company-about-us', icon: Building2 },
];

const bottomLinks = [
  { name: 'Applicants', href: '/applicants', icon: User2 },
  { name: 'Settings', href: '/settings', icon: Settings },
  { name: 'Refer', href: '/refer', icon: Gift },
];

export default function Sidebar() {
  const pathname = usePathname();

  return (
    <aside className="fixed top-0 left-0 h-screen w-64 bg-white border-r border-gray-100 flex flex-col justify-between z-40">
      <nav className="flex-1 pt-8 pb-4 px-4">
        <ul className="space-y-2">
          {navLinks.map(({ name, href, icon: Icon }) => {
            const isActive = pathname.startsWith(href);
            return (
              <li key={name}>
                <Link
                  href={href}
                  className={`flex items-center px-4 py-2 rounded-xl transition-colors font-medium text-base gap-3
                    ${isActive ? 'bg-green-50 text-green-600' : 'text-gray-900 hover:bg-gray-50'}`}
                >
                  <Icon className={`h-5 w-5 ${isActive ? 'text-green-500' : 'text-gray-500'}`} />
                  {name}
                  {isActive && (
                    <span className="ml-auto">
                      <span className="inline-block w-5 h-5 rounded-full bg-green-400 text-white flex items-center justify-center text-xs">
                        ✓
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
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </aside>
  );
} 