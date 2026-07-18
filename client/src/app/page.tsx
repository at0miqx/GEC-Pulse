'use client';

import React, { useState, useEffect, useCallback } from 'react';
import {
  ThumbsUp,
  MessageSquare,
  AlertTriangle,
  Award,
  Send,
  ChevronDown,
  Clock,
  Gift,
  Trophy,
  PartyPopper,
  X,
} from 'lucide-react';
import { useUser, User } from './context/UserContext';
import api from './lib/api';

interface Comment {
  _id: string;
  author: { _id: string; name: string; avatarUrl: string };
  text: string;
  createdAt: string;
}

interface Post {
  _id: string;
  author: User;
  type: 'milestone' | 'codered' | 'general';
  text: string;
  streamTag: string;
  upvotes: number;
  upvotedBy: string[];
  comments: Comment[];
  createdAt: string;
}

const FILTER_TAGS = ['#all', '#generic-core', '#java-stream', '#ecc-housing', '#maitri-vs-oasis'];

const KUDOS_ENTRIES = [
  { from: 'Vikram K.', to: 'Rohan S.', badge: 'Coffee Badge', reason: 'staying up till 11 PM to fix his SQL arrays', time: '2 mins ago', initials: 'VK', color: 'bg-primary' },
  { from: 'Sneha M.', to: 'Ajit P.', badge: 'Code Ninja', reason: 'helping debug the grading script', time: '15 mins ago', initials: 'SM', color: 'bg-accent' },
  { from: 'Rahul S.', to: 'Amit P.', badge: 'Helper', reason: 'answering his Spring Boot question at midnight', time: '1h ago', initials: 'RS', color: 'bg-primary' },
  { from: 'Priya N.', to: 'Ananya R.', badge: 'Mentor Star', reason: 'running the evening Java study group', time: '2h ago', initials: 'PN', color: 'bg-success' },
];

// Live countdown to a fake FA2 date (4 days from now)
function useCountdown() {
  const [timeLeft, setTimeLeft] = useState({ days: 4, hours: 18, mins: 42 });

  useEffect(() => {
    const target = new Date();
    target.setDate(target.getDate() + 4);
    target.setHours(target.getHours() + 18);

    const interval = setInterval(() => {
      const now = new Date();
      const diff = target.getTime() - now.getTime();
      if (diff <= 0) {
        setTimeLeft({ days: 0, hours: 0, mins: 0 });
        clearInterval(interval);
        return;
      }
      setTimeLeft({
        days: Math.floor(diff / (1000 * 60 * 60 * 24)),
        hours: Math.floor((diff / (1000 * 60 * 60)) % 24),
        mins: Math.floor((diff / (1000 * 60)) % 60),
      });
    }, 1000);

    return () => clearInterval(interval);
  }, []);

  return timeLeft;
}

export default function CampusFeedPage() {
  const { activeUser, allUsers, setViewedUser } = useUser();
  const [posts, setPosts] = useState<Post[]>([]);
  const [activeFilter, setActiveFilter] = useState('#all');
  const [postText, setPostText] = useState('');
  const [postType, setPostType] = useState<'general' | 'milestone' | 'codered'>('general');
  const [showTypeMenu, setShowTypeMenu] = useState(false);
  const [attachedMilestone, setAttachedMilestone] = useState('');
  const [showMilestoneMenu, setShowMilestoneMenu] = useState(false);
  const [showCustomMilestone, setShowCustomMilestone] = useState(false);
  const [customMilestone, setCustomMilestone] = useState('');
  const [expandedComments, setExpandedComments] = useState<Set<string>>(new Set());
  const [commentTexts, setCommentTexts] = useState<Record<string, string>>({});
  const [loading, setLoading] = useState(true);
  const [menuTab, setMenuTab] = useState<'maitri' | 'oasis'>('maitri');
  const countdown = useCountdown();

  const fetchPosts = useCallback(async () => {
    try {
      const params: Record<string, string> = {};
      if (activeFilter !== '#all') params.tag = activeFilter;
      const res = await api.get('/posts', { params });
      setPosts(res.data);
    } catch (err) {
      console.error('Failed to fetch posts:', err);
    } finally {
      setLoading(false);
    }
  }, [activeFilter]);

  useEffect(() => {
    fetchPosts();
  }, [fetchPosts]);

  const handleCreatePost = async () => {
    if (!postText.trim() || !activeUser) return;
    try {
      const tagMap: Record<string, string> = {
        milestone: '#java-stream',
        codered: '#java-stream',
        general: '#all',
      };
      
      let finalType = postType;
      let finalBody = postText;
      if (attachedMilestone) {
        finalType = 'milestone';
        finalBody = `[Milestone: ${attachedMilestone}]\n${postText}`;
      }

      const res = await api.post('/posts', {
        author: activeUser._id,
        type: finalType,
        text: finalBody,
        streamTag: tagMap[finalType],
      });
      setPosts((prev) => [res.data, ...prev]);
      setPostText('');
      setPostType('general');
      setAttachedMilestone('');
    } catch (err) {
      console.error('Failed to create post:', err);
    }
  };

  const handleUpvote = async (postId: string) => {
    if (!activeUser) return;
    try {
      const res = await api.patch(`/posts/${postId}/upvote`, { userId: activeUser._id });
      setPosts((prev) => prev.map((p) => (p._id === postId ? res.data : p)));
    } catch (err) {
      console.error('Failed to upvote:', err);
    }
  };

  const handleAddComment = async (postId: string) => {
    if (!commentTexts[postId]?.trim() || !activeUser) return;
    try {
      const res = await api.post(`/posts/${postId}/comments`, {
        author: activeUser._id,
        text: commentTexts[postId],
      });
      setPosts((prev) => prev.map((p) => (p._id === postId ? res.data : p)));
      setCommentTexts((prev) => ({ ...prev, [postId]: '' }));
    } catch (err) {
      console.error('Failed to add comment:', err);
    }
  };

  const toggleComments = (postId: string) => {
    setExpandedComments((prev) => {
      const copy = new Set(prev);
      if (copy.has(postId)) copy.delete(postId);
      else copy.add(postId);
      return copy;
    });
  };

  const timeAgo = (dateStr: string) => {
    const diff = Date.now() - new Date(dateStr).getTime();
    const mins = Math.floor(diff / 60000);
    if (mins < 1) return 'just now';
    if (mins < 60) return `${mins}m ago`;
    const hrs = Math.floor(mins / 60);
    if (hrs < 24) return `${hrs}h ago`;
    return `${Math.floor(hrs / 24)}d ago`;
  };

  return (
    <div className="flex gap-6 p-6 max-w-[1200px]">
      {/* ── LEFT COLUMN: FEED ── */}
      <div className="flex-1 min-w-0 space-y-5">
        {/* Page Header */}
        <div className="flex items-center justify-between">
          <h2 className="text-2xl font-bold text-primary">Campus Feed</h2>
        </div>

        {/* Post Creator */}
        <div className="card">
          <div className="flex gap-3">
            {activeUser && (
              <img src={activeUser.avatarUrl} alt="" className="w-10 h-10 rounded-full bg-surface flex-shrink-0 mt-1" />
            )}
            <div className="flex-1">
              <textarea
                value={postText}
                onChange={(e) => setPostText(e.target.value)}
                placeholder="Share a milestone or ask for debug help..."
                className="w-full resize-none rounded-lg border border-border bg-surface p-3 text-sm text-text-primary placeholder:text-text-muted focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary transition-all min-h-[80px]"
              />
              
              {/* Milestone preview chip */}
              {attachedMilestone && (
                <div className="mt-2 flex items-center justify-between p-2.5 bg-accent-light border border-accent/20 rounded-lg">
                  <div className="flex items-center gap-2">
                    <Trophy className="w-4 h-4 text-accent" />
                    <span className="text-xs font-semibold text-accent">Attached Accomplishment:</span>
                    <span className="text-xs font-bold text-text-primary">{attachedMilestone}</span>
                  </div>
                  <button onClick={() => setAttachedMilestone('')} className="text-text-muted hover:text-error transition-colors cursor-pointer">
                    <X className="w-3.5 h-3.5" />
                  </button>
                </div>
              )}

              <div className="flex items-center justify-between mt-3">
                <div className="flex items-center gap-2">
                  {/* Post Type Selector */}
                  <div className="relative">
                    <button
                      onClick={() => setShowTypeMenu(!showTypeMenu)}
                      className="btn-ghost text-xs gap-1.5"
                    >
                      <Award className="w-4 h-4" />
                      {postType === 'milestone' ? 'Milestone' : postType === 'codered' ? 'Code Red' : 'General'}
                      <ChevronDown className="w-3 h-3" />
                    </button>
                    {showTypeMenu && (
                      <div className="absolute top-full left-0 mt-1 bg-white rounded-lg border border-border shadow-lg z-10 min-w-[160px] animate-fade-in">
                        {(['general', 'milestone', 'codered'] as const).map((type) => (
                          <button
                            key={type}
                            onClick={() => { setPostType(type); setShowTypeMenu(false); }}
                            className={`w-full text-left px-3 py-2 text-sm hover:bg-surface transition-colors first:rounded-t-lg last:rounded-b-lg ${
                              postType === type ? 'text-primary font-semibold' : 'text-text-secondary'
                            }`}
                          >
                            {type === 'milestone' && '🏆 '}
                            {type === 'codered' && '🚨 '}
                            {type === 'general' && '💬 '}
                            {type.charAt(0).toUpperCase() + type.slice(1).replace('codered', 'Code Red')}
                          </button>
                        ))}
                      </div>
                    )}
                  </div>

                  {/* Add Milestone Button */}
                  <div className="relative">
                    <button
                      onClick={() => setShowMilestoneMenu(!showMilestoneMenu)}
                      className="btn-ghost text-xs gap-1.5"
                    >
                      <Award className="w-4 h-4 text-primary" />
                      Add Milestone
                      <ChevronDown className="w-3 h-3" />
                    </button>
                    {showMilestoneMenu && (
                      <div className="absolute top-full left-0 mt-1 bg-white rounded-lg border border-border shadow-lg z-20 min-w-[240px] p-1.5 animate-fade-in space-y-1">
                        <p className="text-[10px] font-bold text-text-muted uppercase px-2 py-1">Achievements & Certifications</p>
                        {[
                          '🏆 Cleared FA1 Exam: 96%',
                          '🥇 Scored 100% on SQL Assessment',
                          '🎓 Completed Advanced Java Specialization',
                          '☁️ Certified AWS Cloud Practitioner',
                          '💻 Placed 1st in GEC Hackathon 2024'
                        ].map((m) => (
                          <button
                            key={m}
                            onClick={() => {
                              setAttachedMilestone(m);
                              setShowMilestoneMenu(false);
                            }}
                            className="w-full text-left px-2.5 py-1.5 rounded hover:bg-surface text-xs text-text-primary transition-colors cursor-pointer"
                          >
                            {m}
                          </button>
                        ))}
                        <button
                          onClick={() => {
                            setShowCustomMilestone(true);
                            setShowMilestoneMenu(false);
                          }}
                          className="w-full text-left px-2.5 py-1.5 rounded hover:bg-surface text-xs font-semibold text-primary transition-colors border-t border-border mt-1 cursor-pointer"
                        >
                          ✍️ Add Custom Accomplishment...
                        </button>
                      </div>
                    )}
                  </div>

                  {/* Quick Code Red button */}
                  <button
                    onClick={() => setPostType('codered')}
                    className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-all ${
                      postType === 'codered'
                        ? 'bg-warning text-white'
                        : 'bg-warning-light text-warning hover:bg-warning/20'
                    }`}
                  >
                    <AlertTriangle className="w-3.5 h-3.5" />
                    Code Red
                  </button>
                </div>

                <button
                  onClick={handleCreatePost}
                  disabled={!postText.trim()}
                  className="btn-primary text-sm px-5 py-2 disabled:opacity-40 disabled:cursor-not-allowed"
                >
                  Post
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* Filter Badges */}
        <div className="flex items-center gap-2 flex-wrap">
          {FILTER_TAGS.map((tag) => (
            <button
              key={tag}
              onClick={() => setActiveFilter(tag)}
              className={`px-4 py-1.5 rounded-full text-sm font-medium transition-all ${
                activeFilter === tag
                  ? 'bg-primary text-white shadow-sm'
                  : 'bg-white text-text-secondary border border-border hover:border-primary hover:text-primary'
              }`}
            >
              {tag}
            </button>
          ))}
        </div>

        {/* Posts */}
        {loading ? (
          <div className="card flex items-center justify-center py-12">
            <div className="w-8 h-8 border-2 border-primary/30 border-t-primary rounded-full animate-spin" />
          </div>
        ) : posts.length === 0 ? (
          <div className="card text-center py-12">
            <p className="text-text-muted text-sm">No posts found for this filter.</p>
          </div>
        ) : (
          <div className="space-y-4">
            {posts.map((post) => (
              <div
                key={post._id}
                className={`card animate-fade-in ${
                  post.type === 'codered'
                    ? 'border-warning/50 bg-warning-light/30'
                    : ''
                }`}
              >
                {/* Post Header */}
                <div className="flex items-start justify-between mb-3">
                  <div className="flex items-center gap-3">
                    <img
                      src={post.author.avatarUrl}
                      alt={post.author.name}
                      className="w-10 h-10 rounded-full bg-surface cursor-pointer hover:opacity-85 transition-opacity"
                      onClick={() => setViewedUser(post.author)}
                    />
                    <div>
                      <div className="flex items-center gap-2">
                        <span
                          className="text-sm font-semibold text-text-primary hover:text-primary hover:underline cursor-pointer"
                          onClick={() => setViewedUser(post.author)}
                        >
                          {post.author.name}
                        </span>
                        <span className="text-xs text-text-muted">
                          Batch 41
                        </span>
                      </div>
                      {post.type === 'milestone' && (
                        <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-accent mt-0.5">
                          <Trophy className="w-3 h-3" /> MILESTONE
                        </span>
                      )}
                      {post.type === 'codered' && (
                        <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-warning mt-0.5">
                          <AlertTriangle className="w-3 h-3" /> URGENT CODE RED
                        </span>
                      )}
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    {post.type === 'codered' && (
                      <span className="text-xs font-semibold text-error">Expires in 2h</span>
                    )}
                    <span className="text-xs text-text-muted">{timeAgo(post.createdAt)}</span>
                  </div>
                </div>

                {/* Post Body */}
                {(() => {
                  const match = post.text.match(/^\[Milestone:\s*([^\]]+)\]\n?([\s\S]*)$/);
                  if (match) {
                    const milestoneText = match[1];
                    const remainingText = match[2];
                    return (
                      <div className="space-y-3 mb-3">
                        <div className="p-4 bg-accent-light border border-accent/20 rounded-xl flex items-center gap-3">
                          <div className="w-10 h-10 rounded-full bg-accent/10 flex items-center justify-center flex-shrink-0">
                            <Trophy className="w-5 h-5 text-accent" />
                          </div>
                          <div>
                            <p className="text-[10px] font-bold text-text-muted uppercase tracking-wider">Accomplishment Verified</p>
                            <p className="text-sm font-bold text-accent">{milestoneText}</p>
                          </div>
                        </div>
                        {remainingText && (
                          <p className="text-sm text-text-primary leading-relaxed">{remainingText}</p>
                        )}
                      </div>
                    );
                  }
                  
                  // Fallback for seeded milestones
                  if (post.type === 'milestone' && (post.text.startsWith('Cleared FA1:') || post.text.startsWith('🏆') || post.text.includes('Cleared FA1'))) {
                    // Extract FA1 phrase
                    const fa1Match = post.text.match(/(Cleared FA1:?\s*\d+%)|(Passed\s*\(\d+%\))/i);
                    const milestoneTitle = fa1Match ? fa1Match[0] : 'Cleared FA1: 96%';
                    const descriptionText = post.text.replace(milestoneTitle, '').trim().replace(/^:\s*/, '').replace(/^\s*🏆\s*/, '');
                    return (
                      <div className="space-y-3 mb-3">
                        <div className="p-4 bg-accent-light border border-accent/20 rounded-xl flex items-center gap-3">
                          <div className="w-10 h-10 rounded-full bg-accent/10 flex items-center justify-center flex-shrink-0">
                            <Trophy className="w-5 h-5 text-accent" />
                          </div>
                          <div>
                            <p className="text-[10px] font-bold text-text-muted uppercase tracking-wider">Accomplishment Verified</p>
                            <p className="text-sm font-bold text-accent">🏆 {milestoneTitle}</p>
                          </div>
                        </div>
                        {descriptionText && (
                          <p className="text-sm text-text-primary leading-relaxed">{descriptionText}</p>
                        )}
                      </div>
                    );
                  }

                  return <p className="text-sm text-text-primary leading-relaxed mb-3">{post.text}</p>;
                })()}

                {/* Stream Tags */}
                {post.streamTag && post.streamTag !== '#all' && (
                  <div className="flex gap-2 mb-3">
                    {post.streamTag.split(' ').map((tag) => (
                      <span key={tag} className="px-2 py-0.5 rounded text-[11px] font-medium bg-surface text-text-muted border border-border">
                        {tag}
                      </span>
                    ))}
                  </div>
                )}

                {/* Post Actions */}
                <div className="flex items-center gap-4 pt-2 border-t border-border">
                  <button
                    onClick={() => handleUpvote(post._id)}
                    className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-sm transition-all ${
                      activeUser && post.upvotedBy.includes(activeUser._id)
                        ? 'text-primary bg-primary-light font-semibold'
                        : 'text-text-muted hover:text-primary hover:bg-surface'
                    }`}
                  >
                    <ThumbsUp className="w-4 h-4" />
                    {post.upvotes} Upvotes
                  </button>

                  <button
                    onClick={() => toggleComments(post._id)}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-sm text-text-muted hover:text-primary hover:bg-surface transition-all"
                  >
                    <MessageSquare className="w-4 h-4" />
                    {post.comments.length} Comments
                  </button>

                  {post.type === 'milestone' && (
                    <button className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-sm text-text-muted hover:text-accent hover:bg-accent-light transition-all">
                      <PartyPopper className="w-4 h-4" />
                      Celebrate
                    </button>
                  )}

                  {post.type === 'codered' && (
                    <button
                      onClick={() => toggleComments(post._id)}
                      className="btn-primary text-xs px-3 py-1.5"
                    >
                      <MessageSquare className="w-3.5 h-3.5" />
                      Answer / Debug
                    </button>
                  )}
                </div>

                {/* Expanded Comments */}
                {expandedComments.has(post._id) && (
                  <div className="mt-3 pt-3 border-t border-border space-y-3 animate-fade-in">
                    {post.comments.map((comment) => (
                      <div key={comment._id} className="flex gap-2.5">
                        <img
                          src={comment.author.avatarUrl}
                          alt=""
                          className="w-7 h-7 rounded-full bg-surface flex-shrink-0 mt-0.5 cursor-pointer hover:opacity-85 transition-opacity"
                          onClick={() => setViewedUser(comment.author as any)}
                        />
                        <div className="flex-1 bg-surface rounded-lg px-3 py-2">
                          <span
                            className="text-xs font-semibold text-text-primary hover:text-primary hover:underline cursor-pointer"
                            onClick={() => setViewedUser(comment.author as any)}
                          >
                            {comment.author.name}
                          </span>
                          <p className="text-xs text-text-secondary mt-0.5">{comment.text}</p>
                        </div>
                      </div>
                    ))}

                    {/* Add Comment */}
                    <div className="flex gap-2">
                      <input
                        type="text"
                        value={commentTexts[post._id] || ''}
                        onChange={(e) =>
                          setCommentTexts((prev) => ({ ...prev, [post._id]: e.target.value }))
                        }
                        onKeyDown={(e) => e.key === 'Enter' && handleAddComment(post._id)}
                        placeholder="Write a comment..."
                        className="flex-1 rounded-lg border border-border bg-white px-3 py-2 text-xs text-text-primary placeholder:text-text-muted focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary"
                      />
                      <button
                        onClick={() => handleAddComment(post._id)}
                        disabled={!commentTexts[post._id]?.trim()}
                        className="btn-primary text-xs px-3 py-2 disabled:opacity-40"
                      >
                        <Send className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </div>

      {/* ── RIGHT COLUMN: SIDEBAR INFO ── */}
      <div className="w-[320px] flex-shrink-0 space-y-5">
        {/* Kudos Ledger */}
        <div className="card">
          <div className="flex items-center justify-between mb-4">
            <h3 className="flex items-center gap-2 text-sm font-semibold text-text-primary">
              <Gift className="w-4 h-4 text-primary" />
              Kudos Ledger
            </h3>
          </div>
          <div className="space-y-3">
            {KUDOS_ENTRIES.map((entry, i) => {
              const fromUser = allUsers.find(u => u.name.toLowerCase().startsWith(entry.from.split(' ')[0].toLowerCase()));
              const toUser = allUsers.find(u => u.name.toLowerCase().startsWith(entry.to.split(' ')[0].toLowerCase()));
              return (
                <div key={i} className="flex gap-3 group">
                  <div
                    className={`w-8 h-8 rounded-full ${entry.color} flex items-center justify-center flex-shrink-0 cursor-pointer hover:opacity-85 transition-opacity`}
                    onClick={() => fromUser && setViewedUser(fromUser)}
                  >
                    <span className="text-[10px] font-bold text-white">{entry.initials}</span>
                  </div>
                  <div className="flex-1">
                    <p className="text-xs text-text-primary leading-relaxed">
                      <span
                        className="font-semibold cursor-pointer hover:text-primary hover:underline"
                        onClick={() => fromUser && setViewedUser(fromUser)}
                      >
                        {entry.from}
                      </span>{' '}
                      gifted a &apos;{entry.badge}&apos; to{' '}
                      <span
                        className="font-semibold cursor-pointer hover:text-primary hover:underline"
                        onClick={() => toUser && setViewedUser(toUser)}
                      >
                        {entry.to}
                      </span>{' '}
                      for {entry.reason}.
                    </p>
                    <p className="text-[10px] text-text-muted mt-0.5">{entry.time}</p>
                  </div>
                </div>
              );
            })}
          </div>
          <button className="w-full mt-4 text-xs font-semibold text-primary hover:underline">
            View All Recognition
          </button>
        </div>

        {/* Campus Live Ticker */}
        <div className="card">
          {/* Food Court Tabs */}
          <div className="flex border-b border-border mb-4">
            <button
              onClick={() => setMenuTab('maitri')}
              className={`flex-1 pb-2 text-sm font-medium transition-all border-b-2 ${
                menuTab === 'maitri' ? 'border-primary text-primary' : 'border-transparent text-text-muted hover:text-text-primary'
              }`}
            >
              Maitri Menu
            </button>
            <button
              onClick={() => setMenuTab('oasis')}
              className={`flex-1 pb-2 text-sm font-medium transition-all border-b-2 ${
                menuTab === 'oasis' ? 'border-primary text-primary' : 'border-transparent text-text-muted hover:text-text-primary'
              }`}
            >
              Oasis Menu
            </button>
          </div>

          {menuTab === 'maitri' ? (
            <div className="space-y-2">
              <MenuItem name="Paneer Butter Masala" tag="Veg" />
              <MenuItem name="Jeera Rice & Dal Tadka" tag="Veg" />
              <MenuItem name="Chicken Biryani" tag="Non-Veg" />
            </div>
          ) : (
            <div className="space-y-2">
              <MenuItem name="Chole Bhature" tag="Veg" />
              <MenuItem name="Samosa Chaat" tag="Veg" />
              <MenuItem name="Egg Fried Rice" tag="Non-Veg" />
            </div>
          )}

          {/* FA2 Countdown */}
          <div className="mt-5">
            <p className="text-[11px] font-semibold tracking-wider text-text-muted uppercase mb-3">
              Next Big Milestone
            </p>
            <div className="bg-error-light rounded-xl p-4 text-center">
              <p className="text-sm font-bold text-error mb-2">FA2 Exams Countdown</p>
              <div className="flex items-center justify-center gap-4">
                <CountdownUnit value={countdown.days} label="DAYS" />
                <CountdownUnit value={countdown.hours} label="HRS" />
                <CountdownUnit value={countdown.mins} label="MINS" />
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Custom Milestone Overlay */}
      {showCustomMilestone && (
        <div className="fixed inset-0 bg-black/45 backdrop-blur-sm z-50 flex items-center justify-center animate-fade-in">
          <div className="bg-white rounded-xl w-[400px] p-5 shadow-2xl animate-slide-up space-y-4">
            <div className="flex items-center justify-between border-b border-border pb-2.5">
              <h3 className="text-sm font-bold text-text-primary">Add Custom Accomplishment</h3>
              <button onClick={() => setShowCustomMilestone(false)} className="text-text-muted hover:text-text-primary cursor-pointer">
                <X className="w-4 h-4" />
              </button>
            </div>
            <div>
              <label className="block text-xs font-semibold text-text-muted mb-1">Accomplishment Title</label>
              <input
                type="text"
                placeholder="e.g. Scored 98% in Java OOP Module"
                value={customMilestone}
                onChange={(e) => setCustomMilestone(e.target.value)}
                className="w-full px-3 py-2 border border-border rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary"
              />
            </div>
            <div className="flex justify-end gap-2 pt-2">
              <button onClick={() => setShowCustomMilestone(false)} className="btn-ghost text-xs px-3 py-1.5 cursor-pointer">
                Cancel
              </button>
              <button
                disabled={!customMilestone.trim()}
                onClick={() => {
                  setAttachedMilestone(`🏆 ${customMilestone.trim()}`);
                  setCustomMilestone('');
                  setShowCustomMilestone(false);
                }}
                className="btn-primary text-xs px-4 py-1.5 disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
              >
                Add Achievement
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

function MenuItem({ name, tag }: { name: string; tag: string }) {
  return (
    <div className="flex items-center justify-between py-2 px-3 rounded-lg hover:bg-surface transition-colors">
      <span className="text-sm text-text-primary">{name}</span>
      <span
        className={`text-[10px] font-semibold px-2 py-0.5 rounded-full ${
          tag === 'Veg' ? 'bg-success-light text-success' : 'bg-error-light text-error'
        }`}
      >
        {tag}
      </span>
    </div>
  );
}

function CountdownUnit({ value, label }: { value: number; label: string }) {
  return (
    <div className="text-center">
      <p className="text-2xl font-bold text-error">{String(value).padStart(2, '0')}</p>
      <p className="text-[10px] font-semibold text-error/60 tracking-wider">{label}</p>
    </div>
  );
}
