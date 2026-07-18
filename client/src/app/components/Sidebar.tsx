'use client';

import React from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Rss, Map, CalendarCheck, FileText, Settings, HelpCircle, Flame, User } from 'lucide-react';
import { useUser } from '../context/UserContext';
import UserSwitcher from './UserSwitcher';

const navItems = [
  { href: '/', label: 'Campus Feed', icon: Rss },
  { href: '/roadmap', label: 'My Trek', icon: Map },
  { href: '/booking', label: 'Change Agent Booking', icon: CalendarCheck },
  { href: '/wiki', label: 'GEC Wiki Vault', icon: FileText },
];

export default function Sidebar() {
  const pathname = usePathname();
  const { activeUser, setViewedUser } = useUser();

  return (
    <aside className="fixed left-0 top-0 w-64 h-screen bg-white border-r border-border flex flex-col z-40">
      {/* Brand */}
      <div className="px-5 pt-6 pb-4">
        <h1 className="text-2xl font-bold text-primary tracking-tight">GEC Pulse</h1>
        <p className="text-[11px] font-medium text-text-muted tracking-wider uppercase mt-0.5">
          Frontrunners Initiative
        </p>
      </div>

      {/* Navigation */}
      <nav className="flex-1 px-3 mt-2">
        <ul className="space-y-1">
          {navItems.map((item) => {
            const isActive =
              item.href === '/' ? pathname === '/' : pathname.startsWith(item.href);
            const Icon = item.icon;

            return (
              <li key={item.href}>
                <Link
                  href={item.href}
                  className={`
                    flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-all relative
                    ${
                      isActive
                        ? 'text-primary bg-primary-light font-semibold'
                        : 'text-text-secondary hover:bg-surface hover:text-text-primary'
                    }
                  `}
                >
                  {isActive && (
                    <span className="absolute left-0 top-1/2 -translate-y-1/2 w-[3px] h-5 bg-primary rounded-r-full" />
                  )}
                  <Icon className={`w-[18px] h-[18px] ${isActive ? 'text-primary' : ''}`} />
                  {item.label}
                </Link>
              </li>
            );
          })}
        </ul>
      </nav>

      {/* Karma XP Badge */}
      {activeUser && (
        <div className="mx-4 mb-3">
          <div className="flex items-center justify-between px-3 py-2 rounded-lg bg-accent-light">
            <div className="flex items-center gap-2">
              <span className="text-xs font-semibold text-accent">Karma XP</span>
              <Flame className="w-3.5 h-3.5 text-accent" />
            </div>
            <span className="text-sm font-bold text-accent">{activeUser.karmaXp}</span>
          </div>
        </div>
      )}

      {/* Bottom Section */}
      <div className="border-t border-border px-3 pt-2">
        <button
          onClick={() => activeUser && setViewedUser(activeUser)}
          className="flex items-center gap-3 px-3 py-2 rounded-lg text-sm text-text-secondary hover:bg-surface hover:text-text-primary transition-colors w-full cursor-pointer"
        >
          <User className="w-[18px] h-[18px]" />
          My Profile
        </button>
        <button className="flex items-center gap-3 px-3 py-2 rounded-lg text-sm text-text-secondary hover:bg-surface hover:text-text-primary transition-colors w-full cursor-pointer">
          <Settings className="w-[18px] h-[18px]" />
          Settings
        </button>
        <button className="flex items-center gap-3 px-3 py-2 rounded-lg text-sm text-text-secondary hover:bg-surface hover:text-text-primary transition-colors w-full cursor-pointer">
          <HelpCircle className="w-[18px] h-[18px]" />
          Help Center
        </button>
      </div>

      {/* User Switcher */}
      <div className="border-t border-border px-3 py-2">
        <UserSwitcher />
      </div>
    </aside>
  );
}
