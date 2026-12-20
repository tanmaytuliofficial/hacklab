import React, { useState } from 'react';
import { useAuth } from '../../../context/AuthContext';
import { useToast } from '../../../context/ToastContext';
import { compressImageToDataUrl } from '../../../utils/imageUpload';
import { Github, Linkedin, Instagram } from '../../../components/common/Icons';
import {
  Save,
  Globe,
  Upload,
  Coins,
  ShieldCheck,
  User,
} from 'lucide-react';

export const MemberProfileTab: React.FC = () => {
  const { currentUser, updateCurrentUserProfile } = useAuth();
  const { success, error } = useToast();

  if (!currentUser) return null;

  const [fullName, setFullName] = useState(currentUser.fullName || '');
  const [username, setUsername] = useState(currentUser.username || '');
  const [email] = useState(currentUser.email || '');
  const [college, setCollege] = useState(currentUser.college || '');
  const [course, setCourse] = useState(currentUser.course || '');
  const [year, setYear] = useState(currentUser.year || '');
  const [avatarUrl, setAvatarUrl] = useState(currentUser.avatarUrl || '');
  const [bio, setBio] = useState(currentUser.bio || '');
  const [skillsText, setSkillsText] = useState(currentUser.skills.join(', '));
  const [phone, setPhone] = useState(currentUser.phone || '');
  const [githubUrl, setGithubUrl] = useState(currentUser.githubUrl || '');
  const [linkedinUrl, setLinkedinUrl] = useState(currentUser.linkedinUrl || '');
  const [instagramUrl, setInstagramUrl] = useState(currentUser.instagramUrl || '');
  const [portfolioUrl, setPortfolioUrl] = useState(currentUser.portfolioUrl || '');
  const [uploadingAvatar, setUploadingAvatar] = useState(false);

  const handleAvatarUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadingAvatar(true);
    try {
      const dataUrl = await compressImageToDataUrl(file, 512, 0.85);
      setAvatarUrl(dataUrl);
      success('Photo Ready', 'Click Save Profile to apply your new avatar.');
    } catch (err: any) {
      error('Upload Failed', err?.message || 'Could not process image.');
    } finally {
      setUploadingAvatar(false);
    }
  };

  const handleSaveProfile = (e: React.FormEvent) => {
    e.preventDefault();
    const skills = skillsText.split(',').map((s) => s.trim()).filter(Boolean);

    const ok = updateCurrentUserProfile({
      fullName: fullName.trim() || currentUser.fullName,
      username: username.trim() || currentUser.username,
      college: college.trim(),
      course: course.trim(),
      year: year.trim(),
      avatarUrl: avatarUrl.trim() || currentUser.avatarUrl,
      bio,
      skills,
      phone,
      githubUrl,
      linkedinUrl,
      instagramUrl,
      portfolioUrl,
    });

    if (ok) {
      success('Profile Saved', 'Your builder credentials have been updated.');
    }
  };

  const parsedSkills = skillsText.split(',').map((s) => s.trim()).filter(Boolean);

  return (
    <div className="space-y-6 animate-in fade-in duration-300">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h2 className="text-2xl font-extrabold text-white flex items-center gap-2.5">
            <User className="w-6 h-6 text-[#38BDF8]" />
            <span>My Builder Profile</span>
          </h2>
          <p className="text-xs text-[#9CA3AF] mt-0.5">
            Customize your public builder card, academic info, skills, and social links.
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left Column: Live Profile Card Preview */}
        <div className="lg:col-span-4 rounded-3xl border border-white/10 bg-[#090B10] overflow-hidden shadow-xl">
          <div className="h-24 bg-gradient-to-r from-[#0055FF]/35 via-[#0088FF]/20 to-[#090B10] relative">
            <span className="absolute top-3 right-3 px-2.5 py-0.5 rounded-full bg-black/65 border border-[#38BDF8]/35 text-[10px] font-mono font-bold text-[#38BDF8] uppercase">
              {currentUser.role.replace(/_/g, ' ')}
            </span>
          </div>

          <div className="relative z-10 px-6 pb-6 -mt-12 space-y-4">
            <div className="flex items-end justify-between gap-3">
              <img
                src={avatarUrl || currentUser.avatarUrl}
                alt={fullName || currentUser.fullName}
                className="w-24 h-24 rounded-2xl object-cover border-4 border-[#090B10] bg-[#0B0D14] shadow-lg"
              />
              <label className="px-3 py-1.5 rounded-xl bg-[#0055FF]/15 hover:bg-[#0055FF]/25 border border-[#0066FF]/40 text-[11px] font-semibold text-[#38BDF8] inline-flex items-center gap-1.5 cursor-pointer transition-colors">
                <Upload className="w-3.5 h-3.5" />
                <span>{uploadingAvatar ? 'Processing...' : 'Change Photo'}</span>
                <input type="file" accept="image/*" onChange={handleAvatarUpload} className="hidden" />
              </label>
            </div>

            <div>
              <h3 className="text-lg font-extrabold text-white">{fullName || currentUser.fullName}</h3>
              <p className="text-xs font-mono text-[#38BDF8]">
                {currentUser.username || currentUser.memberId} • {currentUser.memberId}
              </p>
              <p className="text-xs text-[#9CA3AF] mt-1">
                {currentUser.designation} {college ? `at ${college}` : ''}
              </p>
            </div>

            {bio && (
              <p className="text-xs text-zinc-300 leading-relaxed line-clamp-3">{bio}</p>
            )}

            {parsedSkills.length > 0 && (
              <div className="flex flex-wrap gap-1.5">
                {parsedSkills.slice(0, 6).map((skill) => (
                  <span
                    key={skill}
                    className="text-[10px] font-mono px-2 py-0.5 rounded-md bg-white/[0.04] border border-white/[0.08] text-zinc-300"
                  >
                    {skill}
                  </span>
                ))}
              </div>
            )}

            <div className="pt-3 border-t border-white/[0.08] flex items-center justify-between text-xs">
              <span className="inline-flex items-center gap-1.5 font-mono text-white font-bold">
                <Coins className="w-3.5 h-3.5 text-[#38BDF8]" />
                <span>{currentUser.points} PTS</span>
              </span>
              <span className="inline-flex items-center gap-1 text-[10px] font-mono text-emerald-400">
                <ShieldCheck className="w-3.5 h-3.5" />
                <span>ACTIVE</span>
              </span>
            </div>
          </div>
        </div>

        {/* Right Column: Edit Form */}
        <form
          onSubmit={handleSaveProfile}
          className="lg:col-span-8 p-6 sm:p-7 rounded-3xl border border-white/10 bg-[#0B0B0E] space-y-6"
        >
          {/* Non-editable System Strip */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 p-3.5 rounded-2xl bg-white/[0.02] border border-white/[0.07] text-xs">
            <div>
              <span className="text-white/40 block text-[10px] font-mono uppercase">Member ID</span>
              <span className="text-[#38BDF8] font-mono font-bold">{currentUser.memberId}</span>
            </div>
            <div>
              <span className="text-white/40 block text-[10px] font-mono uppercase">Role</span>
              <span className="text-white font-semibold truncate block">
                {currentUser.role.replace(/_/g, ' ')}
              </span>
            </div>
            <div>
              <span className="text-white/40 block text-[10px] font-mono uppercase">Designation</span>
              <span className="text-white font-semibold truncate block">{currentUser.designation}</span>
            </div>
            <div>
              <span className="text-white/40 block text-[10px] font-mono uppercase">Email</span>
              <span className="text-zinc-300 font-mono text-[11px] truncate block">{email}</span>
            </div>
          </div>

          {/* 1. Photo */}
          <div className="flex items-center gap-4 p-4 rounded-2xl bg-white/[0.02] border border-white/[0.06]">
            <img
              src={avatarUrl || currentUser.avatarUrl}
              alt={fullName || currentUser.fullName}
              className="w-16 h-16 rounded-2xl object-cover border border-white/15 bg-[#090B10] shrink-0"
            />
            <div className="flex-1 min-w-0">
              <p className="text-xs font-semibold text-white">Profile Photo</p>
              <p className="text-[11px] text-[#9CA3AF]">Upload a square photo or paste an image URL.</p>
              <div className="flex flex-wrap items-center gap-2 mt-2">
                <label className="px-3 py-1.5 rounded-xl bg-[#0055FF]/15 hover:bg-[#0055FF]/25 border border-[#0066FF]/40 text-[11px] font-semibold text-[#38BDF8] inline-flex items-center gap-1.5 cursor-pointer transition-colors">
                  <Upload className="w-3.5 h-3.5" />
                  <span>{uploadingAvatar ? 'Processing...' : 'Upload Photo'}</span>
                  <input type="file" accept="image/*" onChange={handleAvatarUpload} className="hidden" />
                </label>
                <input
                  type="text"
                  value={avatarUrl}
                  onChange={(e) => setAvatarUrl(e.target.value)}
                  placeholder="Or paste photo URL..."
                  className="flex-1 min-w-[180px] px-3 py-1.5 rounded-xl bg-white/[0.04] border border-white/10 text-[11px] text-white focus:outline-none focus:border-[#38BDF8]"
                />
              </div>
            </div>
          </div>

          {/* 2. Name, 3. Username, 4. Contact, 5. College, 6. Course, 7. Year */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="text-xs text-white/80 block mb-1">Name</label>
              <input
                type="text"
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl bg-white/[0.04] border border-white/10 text-xs text-white focus:outline-none focus:border-[#38BDF8]"
              />
            </div>
            <div>
              <label className="text-xs text-white/80 block mb-1">Username</label>
              <input
                type="text"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                placeholder="e.g. tanmay@hacklab"
                className="w-full px-3.5 py-2.5 rounded-xl bg-white/[0.04] border border-white/10 text-xs text-white font-mono focus:outline-none focus:border-[#38BDF8]"
              />
            </div>
            <div>
              <label className="text-xs text-white/80 block mb-1">Contact</label>
              <input
                type="text"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="+91 ..."
                className="w-full px-3.5 py-2.5 rounded-xl bg-white/[0.04] border border-white/10 text-xs text-white focus:outline-none focus:border-[#38BDF8]"
              />
            </div>
            <div>
              <label className="text-xs text-white/80 block mb-1">College</label>
              <input
                type="text"
                value={college}
                onChange={(e) => setCollege(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl bg-white/[0.04] border border-white/10 text-xs text-white focus:outline-none focus:border-[#38BDF8]"
              />
            </div>
            <div>
              <label className="text-xs text-white/80 block mb-1">Course</label>
              <input
                type="text"
                value={course}
                onChange={(e) => setCourse(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl bg-white/[0.04] border border-white/10 text-xs text-white focus:outline-none focus:border-[#38BDF8]"
              />
            </div>
            <div>
              <label className="text-xs text-white/80 block mb-1">Year</label>
              <select
                value={year}
                onChange={(e) => setYear(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl bg-[#0B0B0E] border border-white/10 text-xs text-white focus:outline-none focus:border-[#38BDF8]"
              >
                <option value="">Select Year</option>
                <option value="1st Year">1st Year</option>
                <option value="2nd Year">2nd Year</option>
                <option value="3rd Year">3rd Year</option>
                <option value="4th Year">4th Year</option>
                <option value="Alumni">Alumni</option>
              </select>
            </div>
          </div>

          {/* 8. Builder Bio & 9. Technical Skills */}
          <div className="space-y-4">
            <div>
              <label className="text-xs text-white/80 block mb-1">Builder Bio</label>
              <textarea
                rows={3}
                value={bio}
                onChange={(e) => setBio(e.target.value)}
                placeholder="What are you building?"
                className="w-full p-3.5 rounded-xl bg-white/[0.04] border border-white/10 text-xs text-white focus:outline-none focus:border-[#38BDF8]"
              />
            </div>
            <div>
              <label className="text-xs text-white/80 block mb-1">Technical Skills (comma separated)</label>
              <input
                type="text"
                value={skillsText}
                onChange={(e) => setSkillsText(e.target.value)}
                placeholder="React, TypeScript, Python, Robotics"
                className="w-full px-3.5 py-2.5 rounded-xl bg-white/[0.04] border border-white/10 text-xs text-white focus:outline-none focus:border-[#38BDF8]"
              />
            </div>
          </div>

          {/* 10. LinkedIn, 11. GitHub, 12. Instagram, 13. Portfolio */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2 border-t border-white/10">
            <div>
              <label className="text-xs text-white/80 flex items-center gap-1.5 mb-1">
                <Linkedin className="w-3.5 h-3.5 text-[#9CA3AF]" />
                <span>LinkedIn</span>
              </label>
              <input
                type="text"
                value={linkedinUrl}
                onChange={(e) => setLinkedinUrl(e.target.value)}
                placeholder="https://linkedin.com/in/..."
                className="w-full px-3.5 py-2 rounded-xl bg-white/[0.04] border border-white/10 text-xs text-white focus:outline-none focus:border-[#38BDF8]"
              />
            </div>
            <div>
              <label className="text-xs text-white/80 flex items-center gap-1.5 mb-1">
                <Github className="w-3.5 h-3.5 text-[#9CA3AF]" />
                <span>GitHub</span>
              </label>
              <input
                type="text"
                value={githubUrl}
                onChange={(e) => setGithubUrl(e.target.value)}
                placeholder="https://github.com/..."
                className="w-full px-3.5 py-2 rounded-xl bg-white/[0.04] border border-white/10 text-xs text-white focus:outline-none focus:border-[#38BDF8]"
              />
            </div>
            <div>
              <label className="text-xs text-white/80 flex items-center gap-1.5 mb-1">
                <Instagram className="w-3.5 h-3.5 text-[#9CA3AF]" />
                <span>Instagram</span>
              </label>
              <input
                type="text"
                value={instagramUrl}
                onChange={(e) => setInstagramUrl(e.target.value)}
                placeholder="https://instagram.com/..."
                className="w-full px-3.5 py-2 rounded-xl bg-white/[0.04] border border-white/10 text-xs text-white focus:outline-none focus:border-[#38BDF8]"
              />
            </div>
            <div>
              <label className="text-xs text-white/80 flex items-center gap-1.5 mb-1">
                <Globe className="w-3.5 h-3.5 text-[#9CA3AF]" />
                <span>Portfolio</span>
              </label>
              <input
                type="text"
                value={portfolioUrl}
                onChange={(e) => setPortfolioUrl(e.target.value)}
                placeholder="https://..."
                className="w-full px-3.5 py-2 rounded-xl bg-white/[0.04] border border-white/10 text-xs text-white focus:outline-none focus:border-[#38BDF8]"
              />
            </div>
          </div>

          <div className="pt-3 border-t border-white/10 flex justify-end">
            <button
              type="submit"
              className="px-6 py-2.5 rounded-xl bg-gradient-to-r from-[#0055FF] to-[#0099FF] text-white font-bold text-xs inline-flex items-center gap-2 shadow-[0_0_20px_-4px_rgba(0,102,255,0.5)] hover:brightness-110 transition-all cursor-pointer"
            >
              <Save className="w-4 h-4" />
              <span>Save Profile</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
