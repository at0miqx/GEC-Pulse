'use client';

import React, { useState, useEffect, useCallback } from 'react';
import {
  Search,
  Star,
  Calendar,
  X,
  Check,
  Clock,
  MapPin,
  Users,
  Zap,
  History,
} from 'lucide-react';
import { useUser } from '../context/UserContext';
import api from '../lib/api';

interface Mentor {
  _id: string;
  name: string;
  empId: string;
  stream: string;
  phase: string;
  aggregateScore: number;
  karmaXp: number;
  isFrontrunner: boolean;
  avatarUrl: string;
}

const TECH_FILTERS = ['All Stack', 'Java', 'Python', 'Cloud Native', 'SQL/DB'];

const MENTOR_METADATA: Record<string, { title: string; tags: string[]; rating: number; reviews: number; sessions: number }> = {};

// Time slot options for the booking modal
const TIME_SLOTS = [
  { time: '6:00 PM', location: 'GEC-2 Food Court' },
  { time: '7:30 PM', location: 'ECC 92 Lounge' },
  { time: '9:00 PM', location: 'Online MS Teams' },
];

export default function BookingPage() {
  const { activeUser, setViewedUser } = useUser();
  const [mentors, setMentors] = useState<Mentor[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [activeFilter, setActiveFilter] = useState('All Stack');
  const [loading, setLoading] = useState(true);

  // Booking modal state
  const [selectedMentor, setSelectedMentor] = useState<Mentor | null>(null);
  const [selectedSlot, setSelectedSlot] = useState<number | null>(null);
  const [showModal, setShowModal] = useState(false);
  const [bookingSuccess, setBookingSuccess] = useState(false);
  const [toast, setToast] = useState<string | null>(null);

  const fetchMentors = useCallback(async () => {
    try {
      const res = await api.get('/users/frontrunners');
      setMentors(res.data);
    } catch (err) {
      console.error('Failed to fetch mentors:', err);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchMentors();
  }, [fetchMentors]);

  // Auto-dismiss toast
  useEffect(() => {
    if (toast) {
      const timer = setTimeout(() => setToast(null), 4000);
      return () => clearTimeout(timer);
    }
  }, [toast]);

  // Generate metadata for each mentor
  const getMentorMeta = (mentor: Mentor) => {
    if (MENTOR_METADATA[mentor._id]) return MENTOR_METADATA[mentor._id];

    const streamTags: Record<string, string[]> = {
      'Full-Stack Java': ['Java', 'Spring Boot', 'Microservices'],
      'Advanced AI & Cloud': ['Python', 'AWS', 'DevOps'],
      'Core Engineering': ['SQL', 'PostgreSQL', 'Node.js'],
      'Quality Engineering': ['Selenium', 'Cypress', 'Testing'],
    };
    const titles: Record<string, string> = {
      'Full-Stack Java': 'Technical Lead @ Cloud-X',
      'Advanced AI & Cloud': 'Cloud Solutions Architect',
      'Core Engineering': 'Senior DB Admin',
      'Quality Engineering': 'QE Automation Lead',
    };

    const meta = {
      title: titles[mentor.stream] || 'Software Engineer',
      tags: streamTags[mentor.stream] || ['General'],
      rating: 4.5 + Math.random() * 0.5,
      reviews: 20 + Math.floor(Math.random() * 200),
      sessions: 40 + Math.floor(Math.random() * 170),
    };
    MENTOR_METADATA[mentor._id] = meta;
    return meta;
  };

  // Filter mentors
  const filteredMentors = mentors.filter((m) => {
    const meta = getMentorMeta(m);
    const matchesSearch =
      searchQuery === '' ||
      m.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      meta.tags.some((t) => t.toLowerCase().includes(searchQuery.toLowerCase()));
    const matchesFilter =
      activeFilter === 'All Stack' ||
      meta.tags.some((t) => t.toLowerCase().includes(activeFilter.toLowerCase()));
    return matchesSearch && matchesFilter;
  });

  const handleBookSession = async () => {
    if (!activeUser || !selectedMentor || selectedSlot === null) return;
    try {
      const slot = TIME_SLOTS[selectedSlot];
      await api.post('/bookings', {
        student: activeUser._id,
        mentor: selectedMentor._id,
        timeSlot: slot.time,
        location: slot.location,
      });
      setBookingSuccess(true);
      setTimeout(() => {
        setShowModal(false);
        setBookingSuccess(false);
        setSelectedSlot(null);
        setSelectedMentor(null);
        setToast(`Booking Confirmed! ${selectedMentor.name} has been notified via Outlook. Your session is locked.`);
      }, 1500);
    } catch (err) {
      console.error('Failed to create booking:', err);
    }
  };

  const openBookingModal = (mentor: Mentor) => {
    setSelectedMentor(mentor);
    setSelectedSlot(null);
    setBookingSuccess(false);
    setShowModal(true);
  };

  return (
    <div className="p-6 max-w-[1200px] space-y-6">
      {/* Page Header */}
      <div className="flex items-center justify-between">
        <h2 className="text-2xl font-bold text-primary">Change Agent Hub</h2>
      </div>

      {/* Hero Banner + Next Session */}
      <div className="grid grid-cols-4 gap-5">
        <div className="col-span-3 bg-primary rounded-xl p-6 text-white relative overflow-hidden">
          <div className="relative z-10">
            <p className="text-lg font-semibold opacity-90">Accelerate your growth.</p>
            <p className="text-sm opacity-75 mt-1 max-w-lg">
              Book a personalized 1-on-1 session with our top Change Agents to debug complex flows,
              master new stacks, or refine your architectural approach.
            </p>
            <div className="flex gap-3 mt-5">
              <div className="flex items-center gap-2 px-4 py-2 bg-white/15 rounded-lg border border-white/20">
                <Users className="w-4 h-4" />
                <span className="text-sm font-semibold">450+ Active Agents</span>
              </div>
              <div className="flex items-center gap-2 px-4 py-2 bg-white/15 rounded-lg border border-white/20">
                <Zap className="w-4 h-4" />
                <span className="text-sm font-semibold">2k+ Debug Sessions</span>
              </div>
            </div>
          </div>
          {/* Background decoration */}
          <div className="absolute right-0 top-0 w-40 h-full opacity-10">
            <div className="w-[200px] h-[200px] rounded-full bg-white absolute -right-10 -top-10" />
            <div className="w-[150px] h-[150px] rounded-full bg-white absolute -right-5 bottom-[-30px]" />
          </div>
        </div>

        <div className="card flex flex-col">
          <p className="text-sm font-semibold text-text-primary mb-1">Next Session</p>
          <p className="text-xs text-text-muted flex-1">
            You have no upcoming bookings.
          </p>
          <button className="btn-primary text-xs mt-4 w-full">
            <History className="w-3.5 h-3.5" />
            View History
          </button>
        </div>
      </div>

      {/* Search + Filters */}
      <div className="flex items-center gap-3">
        <div className="flex-1 relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-text-muted" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Filter agents by name or tech stack (Java, SQL, Python)..."
            className="w-full pl-10 pr-4 py-2.5 rounded-lg border border-border bg-white text-sm text-text-primary placeholder:text-text-muted focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary transition-all"
          />
        </div>
        {TECH_FILTERS.map((filter) => (
          <button
            key={filter}
            onClick={() => setActiveFilter(filter)}
            className={`px-4 py-2.5 rounded-lg text-sm font-medium transition-all flex-shrink-0 ${
              activeFilter === filter
                ? 'bg-primary text-white shadow-sm'
                : 'bg-white text-text-secondary border border-border hover:border-primary hover:text-primary'
            }`}
          >
            {filter}
          </button>
        ))}
      </div>

      {/* Mentor Grid */}
      {loading ? (
        <div className="card flex items-center justify-center py-16">
          <div className="w-8 h-8 border-2 border-primary/30 border-t-primary rounded-full animate-spin" />
        </div>
      ) : filteredMentors.length === 0 ? (
        <div className="card text-center py-16">
          <p className="text-text-muted text-sm">No mentors found matching your criteria.</p>
        </div>
      ) : (
        <div className="grid grid-cols-4 gap-5">
          {filteredMentors.map((mentor) => {
            const meta = getMentorMeta(mentor);
            return (
              <div key={mentor._id} className="card card-hover p-0 overflow-hidden animate-fade-in">
                {/* Colored top band */}
                <div className="h-[100px] bg-gradient-to-br from-primary/15 to-primary/5 relative">
                  <img
                    src={mentor.avatarUrl}
                    alt={mentor.name}
                    className="absolute -bottom-6 left-4 w-14 h-14 rounded-xl bg-white border-2 border-white shadow-sm cursor-pointer hover:opacity-85 transition-opacity"
                    onClick={() => setViewedUser(mentor as any)}
                  />
                  <div className="absolute top-3 right-3 flex items-center gap-1 bg-white/90 backdrop-blur-sm px-2 py-1 rounded-full">
                    <Star className="w-3 h-3 text-accent fill-accent" />
                    <span className="text-xs font-bold text-accent">{meta.rating.toFixed(1)}</span>
                  </div>
                </div>

                <div className="p-4 pt-8">
                  <h4
                    className="text-sm font-bold text-text-primary cursor-pointer hover:text-primary hover:underline"
                    onClick={() => setViewedUser(mentor as any)}
                  >
                    {mentor.name}
                  </h4>
                  <p className="text-xs text-text-muted mt-0.5">{meta.title}</p>

                  {/* Tags */}
                  <div className="flex flex-wrap gap-1.5 mt-3">
                    {meta.tags.map((tag) => (
                      <span key={tag} className="px-2 py-0.5 bg-surface rounded text-[10px] font-semibold text-text-muted uppercase tracking-wider border border-border">
                        {tag}
                      </span>
                    ))}
                  </div>

                  {/* Stats */}
                  <div className="grid grid-cols-2 gap-3 mt-4 pt-3 border-t border-border">
                    <div>
                      <p className="text-[10px] font-semibold text-text-muted uppercase tracking-wider">FA1 Score</p>
                      <p className="text-sm font-bold text-primary">{mentor.aggregateScore}%</p>
                    </div>
                    <div>
                      <p className="text-[10px] font-semibold text-text-muted uppercase tracking-wider">Sessions</p>
                      <p className="text-sm font-bold text-text-primary">{meta.sessions}</p>
                    </div>
                  </div>

                  <button
                    onClick={() => openBookingModal(mentor)}
                    className="btn-primary w-full mt-4 text-sm py-2.5"
                  >
                    Book Debug Session
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* ── BOOKING MODAL ── */}
      {showModal && selectedMentor && (
        <div className="fixed inset-0 bg-black/40 backdrop-blur-sm z-50 flex items-center justify-center animate-fade-in">
          <div className="bg-white rounded-2xl w-[480px] max-h-[90vh] overflow-y-auto shadow-2xl animate-slide-up">
            {bookingSuccess ? (
              /* Success State */
              <div className="p-8 text-center">
                <div className="w-16 h-16 rounded-full bg-success-light mx-auto flex items-center justify-center mb-4">
                  <Check className="w-8 h-8 text-success" />
                </div>
                <h3 className="text-xl font-bold text-text-primary">Session Booked!</h3>
                <p className="text-sm text-text-muted mt-2">
                  {selectedMentor.name} has been notified via Outlook.
                </p>
              </div>
            ) : (
              <>
                {/* Modal Header */}
                <div className="flex items-center justify-between p-5 border-b border-border">
                  <h3 className="text-lg font-bold text-text-primary">Book Debug Session</h3>
                  <button
                    onClick={() => setShowModal(false)}
                    className="w-8 h-8 rounded-full hover:bg-surface flex items-center justify-center transition-colors"
                  >
                    <X className="w-4 h-4 text-text-muted" />
                  </button>
                </div>

                {/* Mentor Info */}
                <div className="p-5">
                  <div className="flex items-center gap-4 mb-6">
                    <img
                      src={selectedMentor.avatarUrl}
                      alt={selectedMentor.name}
                      className="w-14 h-14 rounded-xl bg-surface"
                    />
                    <div>
                      <h4 className="text-base font-bold text-text-primary">{selectedMentor.name}</h4>
                      <p className="text-xs text-text-muted">{selectedMentor.stream}</p>
                      <div className="flex items-center gap-2 mt-1">
                        <span className="badge badge-accent text-[10px]">FA1: {selectedMentor.aggregateScore}%</span>
                        <span className="badge badge-primary text-[10px]">{selectedMentor.karmaXp} XP</span>
                      </div>
                    </div>
                  </div>

                  {/* Time Slots */}
                  <p className="text-sm font-semibold text-text-primary mb-3">Select a Time Slot</p>
                  <div className="space-y-2">
                    {TIME_SLOTS.map((slot, i) => (
                      <button
                        key={i}
                        onClick={() => setSelectedSlot(i)}
                        className={`w-full flex items-center gap-4 p-4 rounded-xl border-2 transition-all text-left ${
                          selectedSlot === i
                            ? 'border-primary bg-primary-light'
                            : 'border-border hover:border-primary/30'
                        }`}
                      >
                        <div className={`w-10 h-10 rounded-lg flex items-center justify-center ${
                          selectedSlot === i ? 'bg-primary text-white' : 'bg-surface text-text-muted'
                        }`}>
                          <Clock className="w-5 h-5" />
                        </div>
                        <div className="flex-1">
                          <p className="text-sm font-semibold text-text-primary">{slot.time}</p>
                          <p className="text-xs text-text-muted flex items-center gap-1 mt-0.5">
                            <MapPin className="w-3 h-3" /> {slot.location}
                          </p>
                        </div>
                        {selectedSlot === i && (
                          <Check className="w-5 h-5 text-primary" />
                        )}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Modal Footer */}
                <div className="p-5 pt-0">
                  <button
                    onClick={handleBookSession}
                    disabled={selectedSlot === null}
                    className="btn-primary w-full py-3 text-base disabled:opacity-40 disabled:cursor-not-allowed"
                  >
                    <Calendar className="w-4 h-4" />
                    Confirm Appointment
                  </button>
                </div>
              </>
            )}
          </div>
        </div>
      )}

      {/* Toast Notification */}
      {toast && (
        <div className="fixed bottom-6 right-6 bg-text-primary text-white px-5 py-3.5 rounded-xl shadow-2xl flex items-center gap-3 animate-slide-up z-50 max-w-[420px]">
          <div className="w-8 h-8 rounded-full bg-success flex items-center justify-center flex-shrink-0">
            <Check className="w-4 h-4 text-white" />
          </div>
          <p className="text-sm font-medium">{toast}</p>
        </div>
      )}
    </div>
  );
}
