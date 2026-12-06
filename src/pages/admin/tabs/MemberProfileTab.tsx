import React, { useState } from 'react';
import { useAuth } from '../../../context/AuthContext';
import { useToast } from '../../../context/ToastContext';
import { MemberIdCard } from '../../../components/member/MemberIdCard';
import { Github, Linkedin } from '../../../components/common/Icons';
import {
  User,
  ShieldCheck,
  Coins,
  Save,
  Sparkles,
  Phone,
  BookOpen,
} from 'lucide-react';

export const MemberProfileTab: React.FC = () => {
  const { currentUser, updateCurrentUserProfile } = useAuth();
  const { success, error } = useToast();

  if (!currentUser) return null;

  const [fullName, setFullName] = useState(currentUser.fullName || '');
  const [username, setUsername] = useState(currentUser.username || '');
  const [email, setEmail] = useState(currentUser.email || '');
  const [college, setCollege] = useState(currentUser.college || '');
  const [course, setCourse] = useState(currentUser.course || '');
  const [year, setYear] = useState(currentUser.year || '');
  const [avatarUrl, setAvatarUrl] = useState(currentUser.avatarUrl || '');
  const [bio, setBio] = useState(currentUser.bio || '');
  const [skillsText, setSkillsText] = useState(currentUser.skills.join(', '));
  const [phone, setPhone] = useState(currentUser.phone || '');
  const [githubUrl, setGithubUrl] = useState(currentUser.githubUrl || '');
  const [linkedinUrl, setLinkedinUrl] = useState(currentUser.linkedinUrl || '');
  const [portfolioUrl, setPortfolioUrl] = useState(currentUser.portfolioUrl || '');

  const handleSaveProfile = (e: React.FormEvent) => {
    e.preventDefault();
    const skills = skillsText.split(',').map((s) => s.trim()).filter(Boolean);

    const ok = updateCurrentUserProfile({
      fullName: fullName.trim() || currentUser.fullName,
      username: username.trim() || currentUser.username,
      email: email.trim() || currentUser.email,
      college: college.trim(),
      course: course.trim(),
      year: year.trim(),
      avatarUrl: avatarUrl.trim() || currentUser.avatarUrl,
      bio,
      skills,
      phone,
      githubUrl,
      linkedinUrl,
      portfolioUrl,
    });

    if (ok) {
      success('Profile Saved', 'Your builder credentials have been updated.');
    }
  };

  return (
    <div className="space-y-8 animate-in fade-in duration-300">
      {/* Header */}
      <div>
        <h2 className="text-2xl font-extrabold text-white">My Builder Profile & Digital Credential</h2>
        <p className="text-xs text-[#9CA3AF] mt-0.5">
          View your verified cryptographic member credential, wallet karma, and update your personal portfolio links.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Left: Interactive Digital ID Card */}
        <div className="lg:col-span-5 space-y-4">
          <div className="p-4 rounded-3xl border border-white/10 bg-[#0B0B0E]">
            <MemberIdCard member={currentUser} />
          </div>

          <div className="p-4 rounded-2xl bg-white/[0.02] border border-white/[0.06] text-xs space-y-2 text-[#9CA3AF]">
            <div className="flex items-center gap-2 text-[#FFFFFF] font-mono font-bold">
              <ShieldCheck className="w-4 h-4" />
              <span>CRYPTOGRAPHIC VERIFICATION ACTIVE</span>
            </div>
            <p className="leading-relaxed">
              Your unique HackLab ID <strong>{currentUser.memberId}</strong> is registered on the community ledger. Flip the card above to inspect or scan your QR verification code.
            </p>
          </div>
        </div>

        {/* Right: Editable Profile Settings */}
        <div className="lg:col-span-7">
          <form
            onSubmit={handleSaveProfile}
            className="p-6 sm:p-8 rounded-3xl border border-white/10 bg-[#0B0B0E] space-y-6"
          >
            <div className="flex items-center justify-between border-b border-white/10 pb-4">
              <h3 className="text-base font-bold text-white">Permitted Profile Attributes</h3>
              <span className="text-[10px] font-mono text-[#FFFFFF] uppercase font-bold">
                ROLE: {currentUser.role}
              </span>
            </div>

            {/* Read-only system fields */}
            <div className="grid grid-cols-2 gap-4 p-4 rounded-2xl bg-white/[0.02] border border-white/[0.06] text-xs">
              <div>
                <span className="text-white/40 block text-[10px] font-mono uppercase">Member ID</span>
                <span className="text-white font-mono font-bold">{currentUser.memberId}</span>
              </div>
              <div>
                <span className="text-white/40 block text-[10px] font-mono uppercase">Designation</span>
                <span className="text-[#FFFFFF] font-semibold">{currentUser.designation}</span>
              </div>
            </div>

            {/* Editable Fields */}
            <div className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="text-xs text-white/80 block mb-1">Full Name</label>
                  <input
                    type="text"
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-white/[0.04] border border-white/10 text-xs text-white focus:outline-none"
                  />
                </div>
                <div>
                  <label className="text-xs text-white/80 block mb-1">Username</label>
                  <input
                    type="text"
                    value={username}
                    onChange={(e) => setUsername(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-white/[0.04] border border-white/10 text-xs text-white font-mono focus:outline-none"
                  />
                </div>
                <div>
                  <label className="text-xs text-white/80 block mb-1">Email Address</label>
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-white/[0.04] border border-white/10 text-xs text-white focus:outline-none"
                  />
                </div>
                <div>
                  <label className="text-xs text-white/80 block mb-1">College / University</label>
                  <input
                    type="text"
                    value={college}
                    onChange={(e) => setCollege(e.target.value)}
                    placeholder="e.g. IIT / NIT / University"
                    className="w-full px-3.5 py-2.5 rounded-xl bg-white/[0.04] border border-white/10 text-xs text-white focus:outline-none"
                  />
                </div>
                <div>
                  <label className="text-xs text-white/80 block mb-1">Course / Branch</label>
                  <input
                    type="text"
                    value={course}
                    onChange={(e) => setCourse(e.target.value)}
                    placeholder="e.g. B.Tech CSE"
                    className="w-full px-3.5 py-2.5 rounded-xl bg-white/[0.04] border border-white/10 text-xs text-white focus:outline-none"
                  />
                </div>
                <div>
                  <label className="text-xs text-white/80 block mb-1">Year</label>
                  <input
                    type="text"
                    value={year}
                    onChange={(e) => setYear(e.target.value)}
                    placeholder="e.g. 2nd Year"
                    className="w-full px-3.5 py-2.5 rounded-xl bg-white/[0.04] border border-white/10 text-xs text-white focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="text-xs text-white/80 block mb-1">Avatar Image URL</label>
                <input
                  type="url"
                  value={avatarUrl}
                  onChange={(e) => setAvatarUrl(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-white/[0.04] border border-white/10 text-xs text-white focus:outline-none"
                />
              </div>
              <div>
                <label className="text-xs text-white/80 block mb-1">Builder Bio / Focus</label>
                <textarea
                  rows={3}
                  value={bio}
                  onChange={(e) => setBio(e.target.value)}
                  className="w-full p-3.5 rounded-xl bg-white/[0.04] border border-white/10 text-xs text-white focus:outline-none focus:border-[#FFFFFF]/50 leading-relaxed"
                />
              </div>

              <div>
                <label className="text-xs text-white/80 block mb-1">
                  Technical Skills & Frameworks (Comma separated)
                </label>
                <input
                  type="text"
                  value={skillsText}
                  onChange={(e) => setSkillsText(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-white/[0.04] border border-white/10 text-xs text-white focus:outline-none focus:border-[#FFFFFF]/50"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="text-xs text-white/80 block mb-1">Phone / WhatsApp</label>
                  <input
                    type="tel"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-white/[0.04] border border-white/10 text-xs text-white focus:outline-none"
                  />
                </div>

                <div>
                  <label className="text-xs text-white/80 block mb-1">Portfolio Website</label>
                  <input
                    type="url"
                    value={portfolioUrl}
                    onChange={(e) => setPortfolioUrl(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-white/[0.04] border border-white/10 text-xs text-white focus:outline-none"
                  />
                </div>

                <div>
                  <label className="text-xs text-white/80 block mb-1">GitHub Profile URL</label>
                  <input
                    type="url"
                    value={githubUrl}
                    onChange={(e) => setGithubUrl(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-white/[0.04] border border-white/10 text-xs text-white focus:outline-none"
                  />
                </div>

                <div>
                  <label className="text-xs text-white/80 block mb-1">LinkedIn Profile URL</label>
                  <input
                    type="url"
                    value={linkedinUrl}
                    onChange={(e) => setLinkedinUrl(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-white/[0.04] border border-white/10 text-xs text-white focus:outline-none"
                  />
                </div>
              </div>
            </div>

            <div className="pt-4 border-t border-white/10 flex justify-end">
              <button
                type="submit"
                className="px-6 py-2.5 rounded-xl bg-gradient-to-r from-[#FFFFFF] to-[#D4D4D8] text-black font-bold text-xs flex items-center gap-2 shadow-lg shadow-[#FFFFFF]/20 hover:brightness-105 transition-all cursor-pointer"
              >
                <Save className="w-4 h-4 stroke-[2.5]" />
                <span>Save Profile Credentials</span>
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};
