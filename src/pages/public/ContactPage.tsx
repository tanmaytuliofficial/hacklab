import React, { useState } from 'react';
import { DataService } from '../../services/dataService';
import { useToast } from '../../context/ToastContext';
import { Github, Twitter, Linkedin, Instagram } from '../../components/common/Icons';
import {
  Mail,
  MapPin,
  Phone,
  Send,
  MessageSquare,
  Sparkles,
} from 'lucide-react';

interface ContactPageProps {
  onNavigate: (page: string) => void;
}

export const ContactPage: React.FC<ContactPageProps> = () => {
  const cms = DataService.getCMS();
  const { success, error } = useToast();

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [subject, setSubject] = useState('');
  const [message, setMessage] = useState('');
  const [isSending, setIsSending] = useState(false);
  const [isSent, setIsSent] = useState(false);

  const handleSendMessage = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name || !email || !message) {
      error('Missing Information', 'Please provide your name, email, and message.');
      return;
    }

    setIsSending(true);
    setTimeout(() => {
      DataService.logActivity(
        'PUBLIC_CONTACT',
        name,
        'GUEST',
        'SUBMITTED_CONTACT_FORM',
        'COMMUNICATIONS',
        `Contact message regarding "${subject || 'General Inquiry'}" from ${email}`
      );
      setIsSending(false);
      setIsSent(true);
      success('Message Dispatched', 'Your inquiry has been routed to HackLab Executive Council.');
      setName('');
      setEmail('');
      setSubject('');
      setMessage('');
    }, 600);
  };

  return (
    <div className="min-h-screen bg-[#050507] text-white py-16 px-4 sm:px-6 lg:px-8">
      <div className="max-w-6xl mx-auto space-y-16">
        {/* Header */}
        <div className="text-center space-y-4 max-w-3xl mx-auto">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#FFFFFF]/10 border border-[#FFFFFF]/25 text-[#FFFFFF] text-xs font-mono tracking-widest uppercase">
            <span>DIRECT INQUIRIES & PARTNERSHIPS</span>
          </div>
          <h1 className="text-4xl sm:text-5xl font-extrabold tracking-tight">
            Connect with HackLab.
          </h1>
          <p className="text-base text-[#9CA3AF] leading-relaxed">
            Whether you are a university partner, hackathon sponsor, venture capital scout, or prospective builder — our lines are always open.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-5 gap-10">
          {/* Contact Details Column */}
          <div className="lg:col-span-2 space-y-6">
            <div className="p-8 rounded-3xl border border-white/10 bg-[#0B0B0E] space-y-6">
              <h3 className="text-lg font-bold text-white">Direct Communications</h3>
              <p className="text-xs text-[#9CA3AF] leading-relaxed">
                Reach out to our leadership directly or visit our hardware and software bays.
              </p>

              <div className="space-y-4 pt-2 text-xs">
                <div className="flex items-start gap-3">
                  <div className="w-8 h-8 rounded-lg bg-[#FFFFFF]/10 border border-[#FFFFFF]/20 flex items-center justify-center text-[#FFFFFF] shrink-0 mt-0.5">
                    <Mail className="w-4 h-4" />
                  </div>
                  <div>
                    <span className="text-white/40 font-mono text-[10px] uppercase block">Official Email</span>
                    <a href={`mailto:${cms.contact.email}`} className="text-white font-medium hover:text-[#FFFFFF]">
                      {cms.contact.email}
                    </a>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <div className="w-8 h-8 rounded-lg bg-[#FFFFFF]/10 border border-[#FFFFFF]/20 flex items-center justify-center text-[#FFFFFF] shrink-0 mt-0.5">
                    <Mail className="w-4 h-4" />
                  </div>
                  <div>
                    <span className="text-white/40 font-mono text-[10px] uppercase block">Partnerships & Grants</span>
                    <a href={`mailto:${cms.contact.secondaryEmail}`} className="text-white font-medium hover:text-[#FFFFFF]">
                      {cms.contact.secondaryEmail}
                    </a>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <div className="w-8 h-8 rounded-lg bg-[#FFFFFF]/10 border border-[#FFFFFF]/20 flex items-center justify-center text-[#FFFFFF] shrink-0 mt-0.5">
                    <MapPin className="w-4 h-4" />
                  </div>
                  <div>
                    <span className="text-white/40 font-mono text-[10px] uppercase block">Innovation Lab</span>
                    <span className="text-white font-medium">{cms.contact.address}</span>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <div className="w-8 h-8 rounded-lg bg-[#FFFFFF]/10 border border-[#FFFFFF]/20 flex items-center justify-center text-[#FFFFFF] shrink-0 mt-0.5">
                    <Phone className="w-4 h-4" />
                  </div>
                  <div>
                    <span className="text-white/40 font-mono text-[10px] uppercase block">Phone Hotline</span>
                    <span className="text-white font-medium">{cms.contact.phone}</span>
                  </div>
                </div>
              </div>

              {/* Social links */}
              <div className="pt-4 border-t border-white/10">
                <span className="text-[10px] font-mono uppercase text-white/40 block mb-2">
                  Social Channels
                </span>
                <div className="flex items-center gap-2">
                  <a
                    href={cms.contact.githubUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="p-2 rounded-xl bg-white/[0.04] hover:bg-[#FFFFFF]/10 text-white/80 hover:text-[#FFFFFF] border border-white/10 transition-colors"
                  >
                    <Github className="w-4 h-4" />
                  </a>
                  <a
                    href={cms.contact.twitterUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="p-2 rounded-xl bg-white/[0.04] hover:bg-[#FFFFFF]/10 text-white/80 hover:text-[#FFFFFF] border border-white/10 transition-colors"
                  >
                    <Twitter className="w-4 h-4" />
                  </a>
                  <a
                    href={cms.contact.linkedinUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="p-2 rounded-xl bg-white/[0.04] hover:bg-[#FFFFFF]/10 text-white/80 hover:text-[#FFFFFF] border border-white/10 transition-colors"
                  >
                    <Linkedin className="w-4 h-4" />
                  </a>
                  <a
                    href={cms.contact.instagramUrl || 'https://www.instagram.com/teamhacklab/'}
                    target="_blank"
                    rel="noreferrer"
                    className="p-2 rounded-xl bg-white/[0.04] hover:bg-[#FFFFFF]/10 text-white/80 hover:text-[#FFFFFF] border border-white/10 transition-colors"
                  >
                    <Instagram className="w-4 h-4" />
                  </a>
                  <a
                    href={cms.contact.telegramUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="p-2 rounded-xl bg-white/[0.04] hover:bg-[#FFFFFF]/10 text-white/80 hover:text-[#FFFFFF] border border-white/10 transition-colors"
                  >
                    <Send className="w-4 h-4" />
                  </a>
                </div>
              </div>
            </div>
          </div>

          {/* Form Column */}
          <div className="lg:col-span-3">
            <form
              onSubmit={handleSendMessage}
              className="p-8 sm:p-10 rounded-3xl border border-white/10 bg-[#0B0B0E] space-y-6"
            >
              <h3 className="text-xl font-bold text-white">Send Direct Message</h3>
              <p className="text-xs text-[#9CA3AF]">
                Inquiries are automatically logged to the Command Center communications log.
              </p>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="text-xs text-white/80 block mb-1">Your Name *</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Alex Henderson"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-white/[0.03] border border-white/10 text-xs text-white focus:outline-none focus:border-[#FFFFFF]/50"
                  />
                </div>
                <div>
                  <label className="text-xs text-white/80 block mb-1">Your Email *</label>
                  <input
                    type="email"
                    required
                    placeholder="e.g. alex@partner.com"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-white/[0.03] border border-white/10 text-xs text-white focus:outline-none focus:border-[#FFFFFF]/50"
                  />
                </div>
              </div>

              <div>
                <label className="text-xs text-white/80 block mb-1">Subject / Inquiry Type</label>
                <input
                  type="text"
                  placeholder="e.g. Hackathon Sponsorship / Hardware Grant / General Inquiry"
                  value={subject}
                  onChange={(e) => setSubject(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-white/[0.03] border border-white/10 text-xs text-white focus:outline-none focus:border-[#FFFFFF]/50"
                />
              </div>

              <div>
                <label className="text-xs text-white/80 block mb-1">Message Content *</label>
                <textarea
                  required
                  rows={6}
                  placeholder="Provide details about your query or proposal..."
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  className="w-full p-3.5 rounded-xl bg-white/[0.03] border border-white/10 text-xs text-white focus:outline-none focus:border-[#FFFFFF]/50 leading-relaxed"
                />
              </div>

              <button
                type="submit"
                disabled={isSending}
                className="w-full sm:w-auto px-8 py-3 rounded-xl bg-gradient-to-r from-[#FFFFFF] to-[#D4D4D8] text-black text-xs font-bold shadow-lg shadow-[#FFFFFF]/20 hover:brightness-105 active:scale-95 transition-all flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50"
              >
                <span>{isSending ? 'Transmitting...' : 'Send Message'}</span>
                <Send className="w-3.5 h-3.5" />
              </button>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
};
