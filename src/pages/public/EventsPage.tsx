import React, { useState } from 'react';
import { DataService } from '../../services/dataService';
import { Event } from '../../types';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import {
  Calendar,
  Clock,
  MapPin,
  Users,
  Video,
  CheckCircle2,
  Sparkles,
  ArrowRight,
  ExternalLink,
} from 'lucide-react';

interface EventsPageProps {
  onNavigate: (page: string) => void;
}

export const EventsPage: React.FC<EventsPageProps> = ({ onNavigate }) => {
  const events = DataService.getEvents();
  const { currentUser, isAuthenticated } = useAuth();
  const { success, error } = useToast();

  const [activeTab, setActiveTab] = useState<'upcoming' | 'completed'>('upcoming');
  const [registeringEvent, setRegisteringEvent] = useState<Event | null>(null);
  const [guestName, setGuestName] = useState('');
  const [guestEmail, setGuestEmail] = useState('');

  const filteredEvents = events.filter((e) =>
    activeTab === 'upcoming' ? e.status === 'upcoming' || e.status === 'ongoing' : e.status === 'completed'
  );

  const handleRegister = (e: React.FormEvent) => {
    e.preventDefault();
    if (!registeringEvent) return;

    const registrant = isAuthenticated && currentUser
      ? { id: currentUser.id, fullName: currentUser.fullName, email: currentUser.email }
      : { id: `guest-${Date.now()}`, fullName: guestName, email: guestEmail };

    if (!registrant.fullName || !registrant.email) {
      error('Missing Information', 'Please provide your full name and email address.');
      return;
    }

    const ok = DataService.registerForEvent(registeringEvent.id, registrant);
    if (ok) {
      success('Registration Confirmed', `You are registered for "${registeringEvent.title}". Check your inbox.`);
      setRegisteringEvent(null);
      setGuestName('');
      setGuestEmail('');
    } else {
      error('Registration Failed', 'This event has reached full capacity.');
    }
  };

  return (
    <div className="min-h-screen bg-[#050507] text-white py-16 px-4 sm:px-6 lg:px-8">
      <div className="max-w-7xl mx-auto space-y-16">
        {/* Header */}
        <div className="text-center space-y-4 max-w-3xl mx-auto">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#FFFFFF]/10 border border-[#FFFFFF]/25 text-[#FFFFFF] text-xs font-mono tracking-widest uppercase">
            <span>CALENDAR & SPRINTS</span>
          </div>
          <h1 className="text-4xl sm:text-5xl font-extrabold tracking-tight">
            Events & Builder Journey.
          </h1>
          <p className="text-base text-[#9CA3AF] leading-relaxed">
            From 48-hour internal hackathons to robotics hardware intensive labs and keynote fireside chats.
          </p>
        </div>

        {/* Tab switch */}
        <div className="flex items-center justify-center">
          <div className="inline-flex p-1.5 rounded-xl bg-[#0B0B0E] border border-white/10 gap-1">
            <button
              onClick={() => setActiveTab('upcoming')}
              className={`px-6 py-2 rounded-lg text-xs font-semibold uppercase tracking-wider transition-all cursor-pointer ${
                activeTab === 'upcoming'
                  ? 'bg-[#FFFFFF] text-black font-bold shadow-lg shadow-[#FFFFFF]/20'
                  : 'text-[#9CA3AF] hover:text-white'
              }`}
            >
              Upcoming Events
            </button>
            <button
              onClick={() => setActiveTab('completed')}
              className={`px-6 py-2 rounded-lg text-xs font-semibold uppercase tracking-wider transition-all cursor-pointer ${
                activeTab === 'completed'
                  ? 'bg-[#FFFFFF] text-black font-bold shadow-lg shadow-[#FFFFFF]/20'
                  : 'text-[#9CA3AF] hover:text-white'
              }`}
            >
              Past Archive & Sprints
            </button>
          </div>
        </div>

        {/* Events Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          {filteredEvents.map((evt) => (
            <div
              key={evt.id}
              className="rounded-2xl border border-white/10 bg-[#0B0B0E] overflow-hidden hover:border-[#FFFFFF]/30 transition-all flex flex-col justify-between"
            >
              <div>
                <div className="relative h-52 overflow-hidden">
                  <img
                    src={evt.bannerUrl}
                    alt={evt.title}
                    className="w-full h-full object-cover transition-transform duration-500 hover:scale-105"
                  />
                  <div className="absolute top-3 left-3 px-2.5 py-1 rounded bg-black/80 backdrop-blur-md border border-white/10 text-[10px] font-mono text-[#FFFFFF] font-bold uppercase">
                    {evt.type}
                  </div>
                  <div className="absolute top-3 right-3 px-2.5 py-1 rounded bg-black/80 backdrop-blur-md border border-white/10 text-[10px] font-mono text-white/90">
                    {evt.isVirtual ? 'VIRTUAL EVENT' : 'IN-PERSON'}
                  </div>
                </div>

                <div className="p-6 space-y-4">
                  <div className="flex flex-wrap items-center gap-4 text-xs font-mono text-[#9CA3AF]">
                    <div className="flex items-center gap-1.5">
                      <Calendar className="w-3.5 h-3.5 text-[#FFFFFF]" />
                      <span>{evt.date}</span>
                    </div>
                    <div className="flex items-center gap-1.5">
                      <Clock className="w-3.5 h-3.5 text-[#FFFFFF]" />
                      <span>{evt.time}</span>
                    </div>
                    <div className="flex items-center gap-1.5">
                      {evt.isVirtual ? (
                        <Video className="w-3.5 h-3.5 text-blue-400" />
                      ) : (
                        <MapPin className="w-3.5 h-3.5 text-red-400" />
                      )}
                      <span>{evt.location}</span>
                    </div>
                  </div>

                  <h3 className="text-xl font-bold text-white">{evt.title}</h3>
                  <p className="text-xs sm:text-sm text-[#9CA3AF] leading-relaxed">
                    {evt.description}
                  </p>

                  {/* Speaker */}
                  {evt.speaker && (
                    <div className="p-3 rounded-xl bg-white/[0.02] border border-white/[0.06] flex items-center gap-3">
                      <img
                        src={evt.speaker.avatar}
                        alt={evt.speaker.name}
                        className="w-8 h-8 rounded-full object-cover border border-[#FFFFFF]/40"
                      />
                      <div>
                        <span className="text-xs font-bold text-white block">{evt.speaker.name}</span>
                        <span className="text-[11px] text-[#9CA3AF]">
                          {evt.speaker.role} • {evt.speaker.company}
                        </span>
                      </div>
                    </div>
                  )}

                  {/* Schedule preview if present */}
                  {evt.schedule && evt.schedule.length > 0 && (
                    <div className="space-y-1.5 pt-2">
                      <p className="text-[10px] font-mono uppercase text-white/40 tracking-wider">
                        Event Schedule
                      </p>
                      {evt.schedule.map((item, idx) => (
                        <div key={idx} className="flex items-center justify-between text-xs py-1 border-b border-white/[0.04]">
                          <span className="font-mono text-[#FFFFFF] text-[11px]">{item.time}</span>
                          <span className="text-white/80">{item.activity}</span>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>

              {/* Action bar */}
              <div className="p-6 pt-3 border-t border-white/[0.06] flex items-center justify-between">
                <div className="flex items-center gap-1.5 text-xs text-[#9CA3AF] font-mono">
                  <Users className="w-4 h-4 text-[#FFFFFF]" />
                  <span>
                    {evt.registrationCount} / {evt.maxRegistrations} Registered
                  </span>
                </div>

                {evt.status === 'upcoming' && (
                  <button
                    onClick={() => setRegisteringEvent(evt)}
                    className="px-4 py-2 rounded-xl bg-gradient-to-r from-[#FFFFFF] to-[#D4D4D8] text-black text-xs font-bold shadow-md shadow-[#FFFFFF]/20 hover:brightness-105 active:scale-95 transition-all cursor-pointer"
                  >
                    RSVP / Register
                  </button>
                )}
                {evt.status === 'completed' && (
                  <span className="px-3 py-1 rounded bg-white/[0.04] text-[11px] font-mono text-white/50">
                    COMPLETED
                  </span>
                )}
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Registration Modal */}
      {registeringEvent && (
        <div
          onClick={() => setRegisteringEvent(null)}
          className="fixed inset-0 z-50 bg-black/80 backdrop-blur-md flex items-center justify-center p-4"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-md rounded-2xl border border-white/15 bg-[#111115] p-6 sm:p-8 space-y-6 shadow-2xl relative"
          >
            <div className="flex items-start justify-between">
              <div>
                <span className="text-[10px] font-mono text-[#FFFFFF] uppercase font-bold">
                  EVENT REGISTRATION
                </span>
                <h3 className="text-xl font-bold text-white mt-1">{registeringEvent.title}</h3>
                <p className="text-xs text-[#9CA3AF] mt-1">{registeringEvent.date} • {registeringEvent.time}</p>
              </div>
              <button
                onClick={() => setRegisteringEvent(null)}
                className="text-[#9CA3AF] hover:text-white p-1 text-sm font-mono"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleRegister} className="space-y-4">
              {isAuthenticated && currentUser ? (
                <div className="p-4 rounded-xl bg-white/[0.03] border border-white/[0.08] text-xs space-y-1">
                  <p className="text-white/50">Registering as authenticated member:</p>
                  <p className="font-bold text-white text-sm">{currentUser.fullName} ({currentUser.memberId})</p>
                  <p className="text-[#FFFFFF] font-mono">{currentUser.email}</p>
                </div>
              ) : (
                <>
                  <div>
                    <label className="text-xs text-white/70 block mb-1">Your Full Name</label>
                    <input
                      type="text"
                      required
                      placeholder="e.g. Maya Patel"
                      value={guestName}
                      onChange={(e) => setGuestName(e.target.value)}
                      className="w-full px-3 py-2 rounded-xl bg-white/[0.04] border border-white/10 text-xs text-white focus:outline-none focus:border-[#FFFFFF]/50"
                    />
                  </div>
                  <div>
                    <label className="text-xs text-white/70 block mb-1">Your Email Address</label>
                    <input
                      type="email"
                      required
                      placeholder="e.g. maya@student.edu"
                      value={guestEmail}
                      onChange={(e) => setGuestEmail(e.target.value)}
                      className="w-full px-3 py-2 rounded-xl bg-white/[0.04] border border-white/10 text-xs text-white focus:outline-none focus:border-[#FFFFFF]/50"
                    />
                  </div>
                </>
              )}

              <button
                type="submit"
                className="w-full py-3 rounded-xl bg-gradient-to-r from-[#FFFFFF] to-[#D4D4D8] text-black text-xs font-bold shadow-lg shadow-[#FFFFFF]/20 hover:brightness-105 transition-all cursor-pointer"
              >
                Confirm RSVP & Get Pass
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
