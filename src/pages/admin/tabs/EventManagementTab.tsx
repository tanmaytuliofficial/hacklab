import React, { useState } from 'react';
import { DataService } from '../../../services/dataService';
import { useAuth } from '../../../context/AuthContext';
import { useToast } from '../../../context/ToastContext';
import { Event } from '../../../types';
import {
  Calendar,
  Plus,
  Edit,
  Trash2,
  Clock,
  MapPin,
  Users,
  CheckCircle2,
} from 'lucide-react';

export const EventManagementTab: React.FC = () => {
  const { isCoreCouncil } = useAuth();
  const { success, error } = useToast();

  const [events, setEvents] = useState<Event[]>(() => DataService.getEvents());
  const [showModal, setShowModal] = useState(false);
  const [editingEvent, setEditingEvent] = useState<Event | null>(null);

  // Form state
  const [title, setTitle] = useState('');
  const [type, setType] = useState<Event['type']>('hackathon');
  const [description, setDescription] = useState('');
  const [date, setDate] = useState('2026-12-15');
  const [time, setTime] = useState('09:00 AM - 09:00 PM EST');
  const [location, setLocation] = useState('Main Auditorium');
  const [isVirtual, setIsVirtual] = useState(false);
  const [virtualLink, setVirtualLink] = useState('');
  const [bannerUrl, setBannerUrl] = useState('');
  const [maxRegistrations, setMaxRegistrations] = useState(100);
  const [status, setStatus] = useState<Event['status']>('upcoming');

  const refreshList = () => {
    setEvents(DataService.getEvents());
  };

  const handleOpenCreate = () => {
    setEditingEvent(null);
    setTitle('');
    setType('workshop');
    setDescription('');
    setDate('2026-12-18');
    setTime('03:00 PM - 06:00 PM EST');
    setLocation('Hardware Lab 3B');
    setIsVirtual(false);
    setVirtualLink('');
    setBannerUrl('https://images.unsplash.com/photo-1540575467063-178a50c2df87?w=1200&auto=format&fit=crop&q=80');
    setMaxRegistrations(60);
    setStatus('upcoming');
    setShowModal(true);
  };

  const handleOpenEdit = (evt: Event) => {
    setEditingEvent(evt);
    setTitle(evt.title);
    setType(evt.type);
    setDescription(evt.description);
    setDate(evt.date);
    setTime(evt.time);
    setLocation(evt.location);
    setIsVirtual(evt.isVirtual);
    setVirtualLink(evt.virtualLink || '');
    setBannerUrl(evt.bannerUrl);
    setMaxRegistrations(evt.maxRegistrations);
    setStatus(evt.status);
    setShowModal(true);
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title || !description) {
      error('Error', 'Title and description are required.');
      return;
    }

    if (editingEvent) {
      DataService.updateEvent(editingEvent.id, {
        title,
        type,
        description,
        date,
        time,
        location,
        isVirtual,
        virtualLink,
        bannerUrl,
        maxRegistrations,
        status,
        isCompleted: status === 'completed',
      });
      success('Event Updated', `${title} has been updated.`);
    } else {
      DataService.createEvent({
        title,
        type,
        description,
        date,
        time,
        location,
        isVirtual,
        virtualLink,
        bannerUrl,
        maxRegistrations,
        status,
      });
      success('Event Created', `${title} published to calendar.`);
    }

    setShowModal(false);
    refreshList();
  };

  const handleDelete = (evt: Event) => {
    if (!window.confirm(`Delete event "${evt.title}"?`)) return;
    DataService.deleteEvent(evt.id);
    success('Event Deleted', `${evt.title} removed.`);
    refreshList();
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-extrabold text-white">Event & Sprint Management</h2>
          <p className="text-xs text-[#9CA3AF] mt-0.5">
            Organize internal hackathons, workshops, guest lectures, and track participant RSVPs.
          </p>
        </div>

        {isCoreCouncil && (
          <button
            onClick={handleOpenCreate}
            className="px-4 py-2.5 rounded-xl bg-gradient-to-r from-[#FFFFFF] to-[#D4D4D8] text-black font-bold text-xs flex items-center justify-center gap-2 shadow-lg shadow-[#FFFFFF]/20 hover:brightness-105 transition-all cursor-pointer"
          >
            <Plus className="w-4 h-4 stroke-[2.5]" />
            <span>Create New Event</span>
          </button>
        )}
      </div>

      {/* Events Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {events.map((evt) => (
          <div
            key={evt.id}
            className="rounded-2xl border border-white/10 bg-[#0B0B0E] overflow-hidden flex flex-col justify-between hover:border-white/20 transition-all"
          >
            <div>
              <div className="relative h-44 overflow-hidden bg-white/5">
                <img src={evt.bannerUrl} alt={evt.title} className="w-full h-full object-cover" />
                <div className="absolute top-3 left-3 px-2 py-0.5 rounded bg-black/80 backdrop-blur-md border border-white/10 text-[10px] font-mono text-[#FFFFFF] uppercase font-bold">
                  {evt.type}
                </div>
                <div className="absolute top-3 right-3 px-2 py-0.5 rounded bg-black/80 backdrop-blur-md border border-white/10 text-[10px] font-mono text-white/90 uppercase">
                  {evt.status}
                </div>
              </div>

              <div className="p-5 space-y-2.5">
                <div className="flex items-center gap-3 text-xs font-mono text-[#9CA3AF]">
                  <span>{evt.date}</span>
                  <span>•</span>
                  <span>{evt.location}</span>
                </div>

                <h3 className="text-base font-bold text-white">{evt.title}</h3>
                <p className="text-xs text-[#9CA3AF] line-clamp-2 leading-relaxed">
                  {evt.description}
                </p>

                <div className="pt-2 text-xs font-mono text-[#FFFFFF]">
                  {evt.registrationCount} / {evt.maxRegistrations} Registered
                </div>
              </div>
            </div>

            <div className="p-5 pt-3 border-t border-white/[0.06] flex items-center justify-between">
              <span className="text-[10px] font-mono text-white/40">{evt.time}</span>

              {isCoreCouncil && (
                <div className="flex items-center gap-1.5">
                  <button
                    onClick={() => handleOpenEdit(evt)}
                    className="p-1.5 rounded-lg bg-white/[0.04] text-white hover:bg-white/10"
                  >
                    <Edit className="w-3.5 h-3.5 text-blue-400" />
                  </button>
                  <button
                    onClick={() => handleDelete(evt)}
                    className="p-1.5 rounded-lg bg-white/[0.04] text-red-400 hover:bg-red-500/10"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              )}
            </div>
          </div>
        ))}
      </div>

      {/* Modal */}
      {showModal && (
        <div
          onClick={() => setShowModal(false)}
          className="fixed inset-0 z-50 bg-black/80 backdrop-blur-md flex items-center justify-center p-4"
        >
          <form
            onSubmit={handleSave}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-lg rounded-2xl border border-white/15 bg-[#111115] p-6 sm:p-8 space-y-4 shadow-2xl relative max-h-[90vh] overflow-y-auto"
          >
            <div className="flex items-center justify-between border-b border-white/10 pb-3">
              <h3 className="text-lg font-bold text-white">
                {editingEvent ? `Edit Event: ${editingEvent.title}` : 'Publish New Event'}
              </h3>
              <button
                type="button"
                onClick={() => setShowModal(false)}
                className="text-[#9CA3AF] hover:text-white text-xs font-mono"
              >
                ✕
              </button>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div className="col-span-2">
                <label className="text-xs text-white/80 block mb-1">Event Title *</label>
                <input
                  type="text"
                  required
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl bg-white/[0.04] border border-white/10 text-xs text-white focus:outline-none focus:border-[#FFFFFF]/50"
                />
              </div>

              <div>
                <label className="text-xs text-white/80 block mb-1">Event Type</label>
                <select
                  value={type}
                  onChange={(e) => setType(e.target.value as any)}
                  className="w-full px-3 py-2 rounded-xl bg-white/[0.04] border border-white/10 text-xs text-white focus:outline-none"
                >
                  <option value="hackathon" className="bg-[#0B0B0E]">Hackathon</option>
                  <option value="workshop" className="bg-[#0B0B0E]">Technical Workshop</option>
                  <option value="tech_talk" className="bg-[#0B0B0E]">Tech Talk / Keynote</option>
                  <option value="demo_day" className="bg-[#0B0B0E]">Demo Day</option>
                  <option value="meetup" className="bg-[#0B0B0E]">Meetup</option>
                </select>
              </div>

              <div>
                <label className="text-xs text-white/80 block mb-1">Status</label>
                <select
                  value={status}
                  onChange={(e) => setStatus(e.target.value as any)}
                  className="w-full px-3 py-2 rounded-xl bg-white/[0.04] border border-white/10 text-xs text-white focus:outline-none"
                >
                  <option value="upcoming" className="bg-[#0B0B0E]">Upcoming</option>
                  <option value="ongoing" className="bg-[#0B0B0E]">Ongoing</option>
                  <option value="completed" className="bg-[#0B0B0E]">Completed</option>
                </select>
              </div>

              <div>
                <label className="text-xs text-white/80 block mb-1">Date</label>
                <input
                  type="date"
                  value={date}
                  onChange={(e) => setDate(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl bg-white/[0.04] border border-white/10 text-xs text-white focus:outline-none"
                />
              </div>

              <div>
                <label className="text-xs text-white/80 block mb-1">Time Schedule</label>
                <input
                  type="text"
                  value={time}
                  onChange={(e) => setTime(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl bg-white/[0.04] border border-white/10 text-xs text-white focus:outline-none"
                />
              </div>

              <div className="col-span-2">
                <label className="text-xs text-white/80 block mb-1">Location or Virtual Platform</label>
                <input
                  type="text"
                  value={location}
                  onChange={(e) => setLocation(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl bg-white/[0.04] border border-white/10 text-xs text-white focus:outline-none"
                />
              </div>

              <div className="col-span-2">
                <label className="text-xs text-white/80 block mb-1">Description *</label>
                <textarea
                  required
                  rows={3}
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  className="w-full p-3 rounded-xl bg-white/[0.04] border border-white/10 text-xs text-white focus:outline-none"
                />
              </div>

              <div className="col-span-2">
                <label className="text-xs text-white/80 block mb-1">Banner Image URL</label>
                <input
                  type="url"
                  value={bannerUrl}
                  onChange={(e) => setBannerUrl(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl bg-white/[0.04] border border-white/10 text-xs text-white focus:outline-none"
                />
              </div>

              <div>
                <label className="text-xs text-white/80 block mb-1">Capacity Limit</label>
                <input
                  type="number"
                  value={maxRegistrations}
                  onChange={(e) => setMaxRegistrations(Number(e.target.value))}
                  className="w-full px-3 py-2 rounded-xl bg-white/[0.04] border border-white/10 text-xs text-white focus:outline-none"
                />
              </div>
            </div>

            <div className="pt-3 border-t border-white/10 flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setShowModal(false)}
                className="px-4 py-2 rounded-xl border border-white/10 text-xs text-white"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-5 py-2 rounded-xl bg-[#FFFFFF] text-black font-bold text-xs"
              >
                Save Event
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
};
