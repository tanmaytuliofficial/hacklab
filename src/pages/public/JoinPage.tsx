import React, { useState } from 'react';
import { DataService } from '../../services/dataService';
import { useToast } from '../../context/ToastContext';
import confetti from 'canvas-confetti';
import { Github, Linkedin } from '../../components/common/Icons';
import {
  Sparkles,
  ArrowRight,
  CheckCircle2,
  Shield,
  Terminal,
  Zap,
} from 'lucide-react';

interface JoinPageProps {
  onNavigate: (page: string) => void;
}

export const JoinPage: React.FC<JoinPageProps> = ({ onNavigate }) => {
  const { success, error } = useToast();

  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [college, setCollege] = useState('');
  const [course, setCourse] = useState('');
  const [year, setYear] = useState('2nd Year');
  const [skillsText, setSkillsText] = useState('');
  const [interestsText, setInterestsText] = useState('');
  const [github, setGithub] = useState('');
  const [linkedin, setLinkedin] = useState('');
  const [whyJoin, setWhyJoin] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submittedAppId, setSubmittedAppId] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!fullName || !email || !college || !github || !whyJoin) {
      error('Missing Required Fields', 'Please complete all required fields including GitHub and proof of work.');
      return;
    }

    setIsSubmitting(true);

    try {
      const skills = skillsText.split(',').map((s) => s.trim()).filter(Boolean);
      const interests = interestsText.split(',').map((s) => s.trim()).filter(Boolean);

      const newApp = DataService.submitApplication({
        fullName,
        email,
        phone,
        college,
        course,
        year,
        skills: skills.length > 0 ? skills : ['Software Development', 'Problem Solving'],
        interests: interests.length > 0 ? interests : ['Hackathons', 'Artificial Intelligence'],
        github,
        linkedin,
        whyJoin,
      });

      try {
        await fetch('/api/applications/submit', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(newApp),
        });
      } catch {
        // Non-fatal if offline
      }

      confetti({
        particleCount: 120,
        spread: 70,
        origin: { y: 0.6 },
        colors: ['#FFFFFF', '#D4D4D8', '#ffffff'],
      });

      setSubmittedAppId(newApp.id);
      success('Application Received!', 'Your builder application has been logged to the President Command Center.');
    } catch (err) {
      error('Submission Error', 'Failed to submit application. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#050507] text-white py-16 px-4 sm:px-6 lg:px-8">
      <div className="max-w-4xl mx-auto space-y-12">
        {/* Header */}
        <div className="text-center space-y-4 max-w-2xl mx-auto">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#FFFFFF]/10 border border-[#FFFFFF]/25 text-[#FFFFFF] text-xs font-mono tracking-widest uppercase">
            <Sparkles className="w-3.5 h-3.5" />
            <span>SELECTIVE BUILDER ADMISSIONS</span>
          </div>
          <h1 className="text-4xl sm:text-5xl font-extrabold tracking-tight">
            Apply to HackLab Community.
          </h1>
          <p className="text-base text-[#9CA3AF] leading-relaxed">
            We are looking for self-driven student software engineers, AI tinkerers, and robotics hackers who want to build serious systems and dominate international hackathons.
          </p>
        </div>

        {submittedAppId ? (
          /* Confirmation State */
          <div className="p-8 sm:p-12 rounded-3xl border border-[#FFFFFF]/30 bg-[#0B0B0E] text-center space-y-6 shadow-[0_0_50px_-10px_rgba(255,255,255,0.2)] animate-in zoom-in-95">
            <div className="w-16 h-16 rounded-2xl bg-[#FFFFFF]/10 border border-[#FFFFFF]/30 flex items-center justify-center text-[#FFFFFF] mx-auto">
              <CheckCircle2 className="w-8 h-8" />
            </div>

            <div className="space-y-2">
              <h2 className="text-2xl sm:text-3xl font-extrabold text-white">
                Application Submitted Successfully
              </h2>
              <p className="text-xs font-mono text-[#FFFFFF]">
                APPLICATION ID: {submittedAppId}
              </p>
              <p className="text-sm text-[#9CA3AF] max-w-md mx-auto leading-relaxed pt-2">
                Thank you, <strong className="text-white">{fullName}</strong>. Your profile and GitHub repos have been queued for the President and Core Council review. Decisions are dispatched via email within 48 hours.
              </p>
            </div>

            <div className="pt-4 flex flex-col sm:flex-row items-center justify-center gap-4">
              <button
                onClick={() => onNavigate('home')}
                className="w-full sm:w-auto px-6 py-2.5 rounded-xl border border-white/20 text-white text-xs font-semibold hover:bg-white/5 transition-colors"
              >
                Return to Home
              </button>
              <button
                onClick={() => onNavigate('projects')}
                className="w-full sm:w-auto px-6 py-2.5 rounded-xl bg-[#FFFFFF] text-black text-xs font-bold hover:brightness-105 transition-all shadow-md shadow-[#FFFFFF]/20"
              >
                Explore Shipped Projects
              </button>
            </div>
          </div>
        ) : (
          /* The Application Form */
          <form
            onSubmit={handleSubmit}
            className="p-8 sm:p-10 rounded-3xl border border-white/10 bg-[#0B0B0E] space-y-8 shadow-2xl relative"
          >
            {/* Step 1: Personal Details */}
            <div className="space-y-4">
              <div className="border-b border-white/[0.08] pb-2 flex items-center justify-between">
                <h3 className="text-sm font-mono font-bold text-[#FFFFFF] uppercase tracking-wider">
                  01. Personal & University Details
                </h3>
                <span className="text-[11px] font-mono text-[#9CA3AF]">* Required</span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="text-xs text-white/80 block mb-1">Full Legal Name *</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Liam Vance"
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-white/[0.03] border border-white/10 text-xs text-white placeholder-[#9CA3AF] focus:outline-none focus:border-[#FFFFFF]/50"
                  />
                </div>

                <div>
                  <label className="text-xs text-white/80 block mb-1">Primary Email Address *</label>
                  <input
                    type="email"
                    required
                    placeholder="e.g. liam@student.edu"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-white/[0.03] border border-white/10 text-xs text-white placeholder-[#9CA3AF] focus:outline-none focus:border-[#FFFFFF]/50"
                  />
                </div>

                <div>
                  <label className="text-xs text-white/80 block mb-1">Phone Number (WhatsApp/Telegram)</label>
                  <input
                    type="tel"
                    placeholder="e.g. +1 (555) 019-2831"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-white/[0.03] border border-white/10 text-xs text-white placeholder-[#9CA3AF] focus:outline-none focus:border-[#FFFFFF]/50"
                  />
                </div>

                <div>
                  <label className="text-xs text-white/80 block mb-1">College / University Name *</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Imperial Institute of Technology"
                    value={college}
                    onChange={(e) => setCollege(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-white/[0.03] border border-white/10 text-xs text-white placeholder-[#9CA3AF] focus:outline-none focus:border-[#FFFFFF]/50"
                  />
                </div>

                <div>
                  <label className="text-xs text-white/80 block mb-1">Degree Course / Major</label>
                  <input
                    type="text"
                    placeholder="e.g. B.Tech Computer Science & AI"
                    value={course}
                    onChange={(e) => setCourse(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-white/[0.03] border border-white/10 text-xs text-white placeholder-[#9CA3AF] focus:outline-none focus:border-[#FFFFFF]/50"
                  />
                </div>

                <div>
                  <label className="text-xs text-white/80 block mb-1">Academic Year</label>
                  <select
                    value={year}
                    onChange={(e) => setYear(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-white/[0.03] border border-white/10 text-xs text-white focus:outline-none cursor-pointer"
                  >
                    <option value="1st Year" className="bg-[#0B0B0E]">1st Year (Freshman)</option>
                    <option value="2nd Year" className="bg-[#0B0B0E]">2nd Year (Sophomore)</option>
                    <option value="3rd Year" className="bg-[#0B0B0E]">3rd Year (Junior)</option>
                    <option value="4th Year" className="bg-[#0B0B0E]">4th Year (Senior)</option>
                    <option value="Postgraduate" className="bg-[#0B0B0E]">Postgraduate / Research</option>
                  </select>
                </div>
              </div>
            </div>

            {/* Step 2: Proof of Work & Links */}
            <div className="space-y-4">
              <div className="border-b border-white/[0.08] pb-2">
                <h3 className="text-sm font-mono font-bold text-[#FFFFFF] uppercase tracking-wider">
                  02. Proof of Work & Online Profiles
                </h3>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="text-xs text-white/80 block mb-1">GitHub Profile URL *</label>
                  <div className="relative">
                    <Github className="w-4 h-4 text-[#9CA3AF] absolute left-3 top-1/2 -translate-y-1/2" />
                    <input
                      type="url"
                      required
                      placeholder="https://github.com/yourhandle"
                      value={github}
                      onChange={(e) => setGithub(e.target.value)}
                      className="w-full pl-9 pr-3.5 py-2.5 rounded-xl bg-white/[0.03] border border-white/10 text-xs text-white placeholder-[#9CA3AF] focus:outline-none focus:border-[#FFFFFF]/50"
                    />
                  </div>
                </div>

                <div>
                  <label className="text-xs text-white/80 block mb-1">LinkedIn Profile URL</label>
                  <div className="relative">
                    <Linkedin className="w-4 h-4 text-[#9CA3AF] absolute left-3 top-1/2 -translate-y-1/2" />
                    <input
                      type="url"
                      placeholder="https://linkedin.com/in/yourhandle"
                      value={linkedin}
                      onChange={(e) => setLinkedin(e.target.value)}
                      className="w-full pl-9 pr-3.5 py-2.5 rounded-xl bg-white/[0.03] border border-white/10 text-xs text-white placeholder-[#9CA3AF] focus:outline-none focus:border-[#FFFFFF]/50"
                    />
                  </div>
                </div>
              </div>

              <div>
                <label className="text-xs text-white/80 block mb-1">
                  Technical Skills (Comma separated)
                </label>
                <input
                  type="text"
                  placeholder="e.g. Rust, PyTorch, ROS 2, Next.js, Embedded C, Docker"
                  value={skillsText}
                  onChange={(e) => setSkillsText(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-white/[0.03] border border-white/10 text-xs text-white placeholder-[#9CA3AF] focus:outline-none focus:border-[#FFFFFF]/50"
                />
              </div>

              <div>
                <label className="text-xs text-white/80 block mb-1">
                  Primary Interests & Division Preference
                </label>
                <input
                  type="text"
                  placeholder="e.g. HackLab Alpha (Robotics), Agentic AI, High-Throughput Compilers"
                  value={interestsText}
                  onChange={(e) => setInterestsText(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-white/[0.03] border border-white/10 text-xs text-white placeholder-[#9CA3AF] focus:outline-none focus:border-[#FFFFFF]/50"
                />
              </div>
            </div>

            {/* Step 3: Motivation & Technical Project */}
            <div className="space-y-4">
              <div className="border-b border-white/[0.08] pb-2">
                <h3 className="text-sm font-mono font-bold text-[#FFFFFF] uppercase tracking-wider">
                  03. Motivation & Engineering Experience
                </h3>
              </div>

              <div>
                <label className="text-xs text-white/80 block mb-1">
                  Why do you want to join HackLab? Describe the most challenging technical project you have built. *
                </label>
                <textarea
                  required
                  rows={5}
                  placeholder="Tell us what you built, what broke, how you debugged it, and what you want to achieve with HackLab..."
                  value={whyJoin}
                  onChange={(e) => setWhyJoin(e.target.value)}
                  className="w-full p-3.5 rounded-xl bg-white/[0.03] border border-white/10 text-xs text-white placeholder-[#9CA3AF] focus:outline-none focus:border-[#FFFFFF]/50 leading-relaxed"
                />
              </div>
            </div>

            {/* Submit */}
            <div className="pt-4 border-t border-white/10 flex flex-col sm:flex-row items-center justify-between gap-4">
              <p className="text-[11px] text-[#9CA3AF] font-mono">
                ✓ Applications are reviewed directly by the President & Core Council.
              </p>

              <button
                type="submit"
                disabled={isSubmitting}
                className="w-full sm:w-auto px-8 py-3.5 rounded-xl bg-gradient-to-r from-[#FFFFFF] to-[#D4D4D8] text-black font-bold text-xs uppercase tracking-wider shadow-lg shadow-[#FFFFFF]/25 hover:brightness-105 active:scale-95 transition-all flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50"
              >
                <span>{isSubmitting ? 'Transmitting Application...' : 'Transmit Application'}</span>
                <ArrowRight className="w-4 h-4 stroke-[2.5]" />
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
};
