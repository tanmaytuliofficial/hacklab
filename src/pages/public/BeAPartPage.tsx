import React, { useState } from 'react';
import { DataService } from '../../services/dataService';
import { useToast } from '../../context/ToastContext';
import confetti from 'canvas-confetti';
import { ArrowRight, CheckCircle2, Sparkles } from 'lucide-react';

interface BeAPartPageProps {
  onNavigate: (page: string) => void;
}

const TRACK_OPTIONS = [
  'AI & Agents',
  'Full-Stack Web',
  'Mobile Apps',
  'DevOps & Cloud',
  'Robotics & Hardware',
  'Design & Motion',
  'Cybersecurity',
];

export const BeAPartPage: React.FC<BeAPartPageProps> = ({ onNavigate }) => {
  const { success, error } = useToast();

  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [college, setCollege] = useState('');
  const [course, setCourse] = useState('');
  const [year, setYear] = useState('2nd Year');
  const [selectedTracks, setSelectedTracks] = useState<string[]>(['Full-Stack Web']);
  const [skillsText, setSkillsText] = useState('');
  const [github, setGithub] = useState('');
  const [linkedin, setLinkedin] = useState('');
  const [whyJoin, setWhyJoin] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submittedId, setSubmittedId] = useState<string | null>(null);

  const toggleTrack = (track: string) => {
    setSelectedTracks((prev) =>
      prev.includes(track) ? prev.filter((t) => t !== track) : [...prev, track]
    );
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!fullName.trim() || !email.trim() || !college.trim()) {
      error('Missing Required Fields', 'Please fill in Name, Email, and College.');
      return;
    }

    setIsSubmitting(true);
    try {
      const skills = skillsText
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean);

      const created = DataService.submitApplication({
        fullName: fullName.trim(),
        email: email.trim(),
        phone: phone.trim(),
        college: college.trim(),
        course: course.trim() || 'Engineering',
        year,
        skills: skills.length > 0 ? skills : selectedTracks,
        interests: selectedTracks.length > 0 ? selectedTracks : ['Software Engineering'],
        github: github.trim(),
        linkedin: linkedin.trim(),
        whyJoin: whyJoin.trim(),
      });

      try {
        await fetch('/api/applications/submit', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(created),
        });
      } catch {
        // Non-fatal if offline
      }

      confetti({
        particleCount: 100,
        spread: 70,
        origin: { y: 0.6 },
      });

      setSubmittedId(created.id);
      success('Request Submitted!', 'Confirmation email sent — we will review your form soon!');
    } catch {
      error('Submission Failed', 'Could not submit the form. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#050507] text-white py-16 px-4 sm:px-6 lg:px-8 relative overflow-hidden">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-32 left-1/2 -translate-x-1/2 w-[720px] h-[420px] rounded-full bg-[radial-gradient(circle,rgba(0,102,255,0.16)_0%,transparent_70%)]"
      />

      <div className="max-w-3xl mx-auto relative z-10 space-y-10">
        {/* Header */}
        <div className="text-center space-y-3">
          <span className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-[#0066FF]/10 border border-[#0066FF]/30 text-[#38BDF8] text-xs font-mono tracking-widest uppercase">
            <Sparkles className="w-3.5 h-3.5" />
            <span>BE A PART OF HACKLAB</span>
          </span>
          <h1 className="text-3xl sm:text-5xl font-extrabold tracking-tight">
            Be a Part of HackLab.
          </h1>
          <p className="text-sm sm:text-base text-zinc-400 max-w-xl mx-auto leading-relaxed">
            Fill out the form below to tell us what you build, pick your tracks, and join the collective.
          </p>
        </div>

        {submittedId ? (
          <div className="rounded-3xl border border-[#0066FF]/35 bg-[#090B10]/95 p-8 sm:p-12 text-center space-y-5 shadow-2xl">
            <div className="w-14 h-14 rounded-2xl bg-emerald-500/15 border border-emerald-500/35 text-emerald-400 flex items-center justify-center mx-auto">
              <CheckCircle2 className="w-7 h-7" />
            </div>
            <div className="space-y-2">
              <h2 className="text-2xl font-bold text-white">You&apos;re on the list!</h2>
              <p className="text-xs sm:text-sm text-zinc-400 max-w-md mx-auto">
                Your submission has been sent to the HackLab team for review. Reference ID:{' '}
                <span className="font-mono text-[#38BDF8] font-bold">{submittedId}</span>
              </p>
            </div>
            <div className="pt-2 flex flex-wrap items-center justify-center gap-3">
              <button
                type="button"
                onClick={() => onNavigate('home')}
                className="px-6 py-2.5 rounded-full bg-gradient-to-r from-[#0055FF] to-[#0099FF] text-white text-xs sm:text-sm font-semibold cursor-pointer hover:brightness-110"
              >
                Back to Home
              </button>
              <button
                type="button"
                onClick={() => onNavigate('projects')}
                className="px-6 py-2.5 rounded-full border border-white/15 bg-white/[0.03] text-white text-xs sm:text-sm font-semibold cursor-pointer hover:bg-white/[0.07]"
              >
                Explore Projects
              </button>
            </div>
          </div>
        ) : (
          <form
            onSubmit={handleSubmit}
            className="rounded-3xl border border-white/[0.09] bg-[#090B10]/90 p-6 sm:p-10 space-y-6 shadow-2xl"
          >
            {/* Personal Info */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="text-xs text-zinc-300 block mb-1.5 font-medium">
                  Full Name *
                </label>
                <input
                  type="text"
                  required
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  placeholder="Your full name"
                  className="w-full px-3.5 py-2.5 rounded-xl bg-white/[0.04] border border-white/10 text-sm text-white placeholder-zinc-500 focus:outline-none focus:border-[#0088FF]"
                />
              </div>
              <div>
                <label className="text-xs text-zinc-300 block mb-1.5 font-medium">
                  Email Address *
                </label>
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@example.com"
                  className="w-full px-3.5 py-2.5 rounded-xl bg-white/[0.04] border border-white/10 text-sm text-white placeholder-zinc-500 focus:outline-none focus:border-[#0088FF]"
                />
              </div>
              <div>
                <label className="text-xs text-zinc-300 block mb-1.5 font-medium">
                  Phone / WhatsApp
                </label>
                <input
                  type="tel"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="+91 98765 43210"
                  className="w-full px-3.5 py-2.5 rounded-xl bg-white/[0.04] border border-white/10 text-sm text-white placeholder-zinc-500 focus:outline-none focus:border-[#0088FF]"
                />
              </div>
              <div>
                <label className="text-xs text-zinc-300 block mb-1.5 font-medium">
                  College / Organization *
                </label>
                <input
                  type="text"
                  required
                  value={college}
                  onChange={(e) => setCollege(e.target.value)}
                  placeholder="Your college or organization"
                  className="w-full px-3.5 py-2.5 rounded-xl bg-white/[0.04] border border-white/10 text-sm text-white placeholder-zinc-500 focus:outline-none focus:border-[#0088FF]"
                />
              </div>
              <div>
                <label className="text-xs text-zinc-300 block mb-1.5 font-medium">
                  Course / Branch
                </label>
                <input
                  type="text"
                  value={course}
                  onChange={(e) => setCourse(e.target.value)}
                  placeholder="B.Tech CSE / AI-ML"
                  className="w-full px-3.5 py-2.5 rounded-xl bg-white/[0.04] border border-white/10 text-sm text-white placeholder-zinc-500 focus:outline-none focus:border-[#0088FF]"
                />
              </div>
              <div>
                <label className="text-xs text-zinc-300 block mb-1.5 font-medium">
                  Academic Year
                </label>
                <select
                  value={year}
                  onChange={(e) => setYear(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-white/[0.04] border border-white/10 text-sm text-white focus:outline-none focus:border-[#0088FF]"
                >
                  <option value="1st Year" className="bg-[#0B0B0E]">1st Year</option>
                  <option value="2nd Year" className="bg-[#0B0B0E]">2nd Year</option>
                  <option value="3rd Year" className="bg-[#0B0B0E]">3rd Year</option>
                  <option value="4th Year" className="bg-[#0B0B0E]">4th Year</option>
                  <option value="Graduate / Working" className="bg-[#0B0B0E]">Graduate / Working</option>
                </select>
              </div>
            </div>

            {/* Tracks */}
            <div className="space-y-2">
              <label className="text-xs text-zinc-300 block font-medium">
                What do you want to build with us?
              </label>
              <div className="flex flex-wrap gap-2">
                {TRACK_OPTIONS.map((track) => {
                  const active = selectedTracks.includes(track);
                  return (
                    <button
                      key={track}
                      type="button"
                      onClick={() => toggleTrack(track)}
                      className={`px-3 py-1.5 rounded-full text-xs font-medium border transition-all cursor-pointer ${
                        active
                          ? 'bg-[#0066FF]/20 border-[#38BDF8]/60 text-white'
                          : 'bg-white/[0.03] border-white/10 text-zinc-400 hover:text-white'
                      }`}
                    >
                      {track}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Skills & Links */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="sm:col-span-2">
                <label className="text-xs text-zinc-300 block mb-1.5 font-medium">
                  Top Skills (comma separated)
                </label>
                <input
                  type="text"
                  value={skillsText}
                  onChange={(e) => setSkillsText(e.target.value)}
                  placeholder="React, TypeScript, Python, AI Agents, Docker"
                  className="w-full px-3.5 py-2.5 rounded-xl bg-white/[0.04] border border-white/10 text-sm text-white placeholder-zinc-500 focus:outline-none focus:border-[#0088FF]"
                />
              </div>
              <div>
                <label className="text-xs text-zinc-300 block mb-1.5 font-medium">
                  GitHub / Portfolio URL <span className="text-zinc-500">(Optional)</span>
                </label>
                <input
                  type="text"
                  value={github}
                  onChange={(e) => setGithub(e.target.value)}
                  placeholder="https://github.com/username"
                  className="w-full px-3.5 py-2.5 rounded-xl bg-white/[0.04] border border-white/10 text-sm text-white placeholder-zinc-500 focus:outline-none focus:border-[#0088FF]"
                />
              </div>
              <div>
                <label className="text-xs text-zinc-300 block mb-1.5 font-medium">
                  LinkedIn / Social URL <span className="text-zinc-500">(Optional)</span>
                </label>
                <input
                  type="text"
                  value={linkedin}
                  onChange={(e) => setLinkedin(e.target.value)}
                  placeholder="https://linkedin.com/in/username"
                  className="w-full px-3.5 py-2.5 rounded-xl bg-white/[0.04] border border-white/10 text-sm text-white placeholder-zinc-500 focus:outline-none focus:border-[#0088FF]"
                />
              </div>
            </div>

            {/* Proof of work / Motivation */}
            <div>
              <label className="text-xs text-zinc-300 block mb-1.5 font-medium">
                Tell us about something cool you built or want to ship at HackLab <span className="text-zinc-500">(Optional)</span>
              </label>
              <textarea
                rows={4}
                value={whyJoin}
                onChange={(e) => setWhyJoin(e.target.value)}
                placeholder="Share a project link, hackathon experience, or what excites you about building with HackLab..."
                className="w-full px-3.5 py-2.5 rounded-xl bg-white/[0.04] border border-white/10 text-sm text-white placeholder-zinc-500 focus:outline-none focus:border-[#0088FF] resize-y"
              />
            </div>

            <div className="pt-2 flex justify-end">
              <button
                type="submit"
                disabled={isSubmitting}
                className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-7 py-3 rounded-full bg-gradient-to-r from-[#0055FF] to-[#0099FF] text-white text-sm font-semibold shadow-[0_0_25px_-4px_rgba(0,102,255,0.55)] hover:brightness-110 active:scale-[0.98] transition-all cursor-pointer disabled:opacity-50"
              >
                <span>{isSubmitting ? 'Submitting...' : 'Submit & Be a Part'}</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
};
