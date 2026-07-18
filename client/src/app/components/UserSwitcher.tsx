'use client';

import React, { useState, useRef, useEffect } from 'react';
import { useUser } from '../context/UserContext';
import { ChevronUp, Check, Sparkles } from 'lucide-react';

export default function UserSwitcher() {
  const { activeUser, allUsers, switchUser } = useUser();
  const [isOpen, setIsOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  if (!activeUser) return null;

  return (
    <div ref={dropdownRef} className="relative">
      {/* Dropdown Panel — opens upward */}
      {isOpen && (
        <div className="absolute bottom-full left-0 right-0 mb-2 bg-white rounded-xl border border-border shadow-lg overflow-hidden animate-fade-in z-50">
          <div className="px-3 py-2 border-b border-border">
            <p className="text-[11px] font-semibold tracking-wider text-text-muted uppercase">
              Switch Persona
            </p>
          </div>
          <div className="max-h-[280px] overflow-y-auto">
            {allUsers.map((user) => (
              <button
                key={user._id}
                onClick={() => {
                  switchUser(user._id);
                  setIsOpen(false);
                }}
                className={`w-full flex items-center gap-3 px-3 py-2.5 text-left transition-colors hover:bg-surface ${
                  activeUser._id === user._id ? 'bg-primary-light' : ''
                }`}
              >
                <img
                  src={user.avatarUrl}
                  alt={user.name}
                  className="w-8 h-8 rounded-full bg-surface flex-shrink-0"
                />
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-semibold text-text-primary truncate">{user.name}</p>
                  <p className="text-[11px] text-text-muted truncate">{user.stream}</p>
                </div>
                {activeUser._id === user._id && (
                  <Check className="w-4 h-4 text-primary flex-shrink-0" />
                )}
                {user.isFrontrunner && (
                  <Sparkles className="w-3.5 h-3.5 text-accent flex-shrink-0" />
                )}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Trigger Button */}
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="w-full flex items-center gap-3 px-3 py-3 rounded-xl transition-colors hover:bg-surface group"
      >
        <img
          src={activeUser.avatarUrl}
          alt={activeUser.name}
          className="w-10 h-10 rounded-full bg-surface flex-shrink-0 ring-2 ring-border group-hover:ring-primary/30 transition-all"
        />
        <div className="flex-1 min-w-0 text-left">
          <p className="text-sm font-semibold text-text-primary truncate">{activeUser.name}</p>
          <p className="text-[11px] text-text-muted truncate">
            {activeUser.isFrontrunner ? 'Lead Frontrunner' : activeUser.stream}
          </p>
        </div>
        <ChevronUp
          className={`w-4 h-4 text-text-muted transition-transform ${isOpen ? '' : 'rotate-180'}`}
        />
      </button>
    </div>
  );
}
