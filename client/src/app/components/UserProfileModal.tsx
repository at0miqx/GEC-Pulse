'use client';

import React, { useState, useEffect } from 'react';
import { useUser } from '../context/UserContext';
import { X, Trophy, Star, Award, TrendingUp, FileCheck } from 'lucide-react';
import api from '../lib/api';

interface Post {
  _id: string;
  type: string;
  text: string;
  streamTag: string;
  createdAt: string;
}

export default function UserProfileModal() {
  const { viewedUser, setViewedUser } = useUser();
  const [achievements, setAchievements] = useState<Post[]>([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!viewedUser) return;

    const fetchAchievements = async () => {
      setLoading(true);
      try {
        const res = await api.get(`/posts?author=${viewedUser._id}&type=milestone`);
        setAchievements(res.data);
      } catch (err) {
        console.error('Failed to fetch user achievements:', err);
      } finally {
        setLoading(false);
      }
    };

    fetchAchievements();
  }, [viewedUser]);

  if (!viewedUser) return null;

  // Helper to parse achievements (same parser as page.tsx)
  const parseMilestoneText = (text: string) => {
    const match = text.match(/^\[Milestone:\s*([^\]]+)\]/);
    if (match) return match[1];

    if (text.startsWith('Cleared FA1:') || text.startsWith('🏆') || text.includes('Cleared FA1')) {
      const fa1Match = text.match(/(Cleared FA1:?\s*\d+%)|(Passed\s*\(\d+%\))/i);
      return fa1Match ? `🏆 ${fa1Match[0]}` : text.split(/[!.?]/)[0];
    }
    return text.split('\n')[0];
  };

  const isAtRisk = viewedUser.aggregateScore < 65;

  return (
    <div className="fixed inset-0 bg-black/40 backdrop-blur-sm z-50 flex items-center justify-center animate-fade-in">
      <div className="bg-white rounded-2xl w-[500px] shadow-2xl overflow-hidden animate-slide-up flex flex-col max-h-[85vh]">
        {/* Cover profile head */}
        <div className="h-[120px] bg-gradient-to-br from-primary/20 to-primary/5 relative flex-shrink-0">
          <button
            onClick={() => setViewedUser(null)}
            className="absolute top-4 right-4 w-8 h-8 rounded-full bg-white/80 hover:bg-white flex items-center justify-center transition-colors cursor-pointer"
          >
            <X className="w-4 h-4 text-text-secondary" />
          </button>
          <img
            src={viewedUser.avatarUrl}
            alt={viewedUser.name}
            className="absolute -bottom-8 left-6 w-20 h-20 rounded-2xl bg-white border-4 border-white shadow-md"
          />
        </div>

        {/* User basic details */}
        <div className="p-6 pt-10 flex-shrink-0">
          <div className="flex items-start justify-between">
            <div>
              <h3 className="text-lg font-bold text-text-primary flex items-center gap-2">
                {viewedUser.name}
                {viewedUser.isFrontrunner && (
                  <span className="inline-flex items-center gap-1 text-[10px] font-bold bg-accent-light text-accent rounded-full px-2 py-0.5">
                    <Star className="w-3 h-3 fill-accent text-accent" /> FRONTRUNNER
                  </span>
                )}
              </h3>
              <p className="text-xs text-text-muted mt-0.5">Emp ID: {viewedUser.empId} · {viewedUser.phase}</p>
              <p className="text-xs font-semibold text-primary mt-1">{viewedUser.stream}</p>
            </div>
            <div className="text-right">
              <span className="badge badge-accent py-1 px-3">🔥 {viewedUser.karmaXp} XP</span>
            </div>
          </div>

          {/* Metrics grid */}
          <div className="grid grid-cols-2 gap-4 mt-6 pt-4 border-t border-border">
            <div className="p-3 bg-surface rounded-xl border border-border">
              <p className="text-[10px] font-semibold text-text-muted uppercase tracking-wider flex items-center gap-1.5">
                <TrendingUp className="w-3.5 h-3.5 text-primary" /> Aggregate Score
              </p>
              <p className={`text-xl font-bold mt-1 ${isAtRisk ? 'text-error' : 'text-text-primary'}`}>
                {viewedUser.aggregateScore}%
              </p>
              <p className="text-[9px] text-text-muted mt-0.5">
                {isAtRisk ? 'Below safety threshold (65%)' : 'Above safety threshold'}
              </p>
            </div>
            <div className="p-3 bg-surface rounded-xl border border-border">
              <p className="text-[10px] font-semibold text-text-muted uppercase tracking-wider flex items-center gap-1.5">
                <FileCheck className="w-3.5 h-3.5 text-accent" /> Assignments
              </p>
              <p className="text-xl font-bold mt-1 text-text-primary">
                {viewedUser.assignmentsCompleted} <span className="text-xs text-text-muted">/ {viewedUser.totalAssignments}</span>
              </p>
              <p className="text-[9px] text-text-muted mt-0.5">
                {viewedUser.totalAssignments - viewedUser.assignmentsCompleted} remaining in phase
              </p>
            </div>
          </div>
        </div>

        {/* Achievements tab panel */}
        <div className="flex-1 overflow-y-auto px-6 pb-6 space-y-4">
          <p className="text-xs font-bold text-text-muted uppercase tracking-wider flex items-center gap-1.5 border-b border-border pb-2">
            <Award className="w-4 h-4 text-accent" /> Accomplishments & Certifications
          </p>

          {loading ? (
            <div className="flex justify-center py-10">
              <div className="w-6 h-6 border-2 border-primary/30 border-t-primary rounded-full animate-spin" />
            </div>
          ) : achievements.length === 0 ? (
            <div className="text-center py-10 rounded-xl border border-dashed border-border bg-surface">
              <Trophy className="w-8 h-8 text-text-muted mx-auto mb-2 opacity-50" />
              <p className="text-xs text-text-muted">No accomplishments posted yet.</p>
            </div>
          ) : (
            <div className="space-y-2.5">
              {achievements.map((ach) => {
                const title = parseMilestoneText(ach.text);
                const desc = ach.text.replace(/^\[Milestone:[^\]]+\]\n?/, '').trim();
                return (
                  <div key={ach._id} className="p-3.5 bg-accent-light border border-accent/15 rounded-xl space-y-1">
                    <div className="flex items-start gap-2">
                      <Trophy className="w-4.5 h-4.5 text-accent flex-shrink-0 mt-0.5" />
                      <p className="text-xs font-bold text-accent leading-snug">{title}</p>
                    </div>
                    {desc && desc !== title && (
                      <p className="text-[11px] text-text-secondary pl-6 leading-relaxed">{desc}</p>
                    )}
                    <div className="pl-6 pt-1 flex items-center justify-between text-[9px] text-text-muted">
                      <span>{ach.streamTag}</span>
                      <span>{new Date(ach.createdAt).toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' })}</span>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
