import React from 'react';
import { DataService } from '../../services/dataService';
import {
  Target,
  Compass,
} from 'lucide-react';

interface AboutPageProps {
  onNavigate: (page: string) => void;
}

export const AboutPage: React.FC<AboutPageProps> = ({ onNavigate }) => {
  const cms = DataService.getCMS();

  return (
    <div className="min-h-screen bg-[#050507] text-white py-16 px-4 sm:px-6 lg:px-8">
      <div className="max-w-5xl mx-auto space-y-20">
        {/* Header */}
        <div className="text-center space-y-4 max-w-3xl mx-auto">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#FFFFFF]/10 border border-[#FFFFFF]/25 text-[#FFFFFF] text-xs font-mono tracking-widest uppercase">
            <span>ABOUT HACKLAB</span>
          </div>
          <h1 className="text-4xl sm:text-5xl font-extrabold tracking-tight">
            Not a college club.{' '}
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-[#FFFFFF] to-[#D4D4D8]">
              An engineering powerhouse.
            </span>
          </h1>
          <p className="text-base sm:text-lg text-[#9CA3AF] leading-relaxed">
            {cms.about.description}
          </p>
        </div>

        {/* Mission & Vision Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          <div className="p-8 rounded-2xl border border-white/10 bg-[#0B0B0E] relative overflow-hidden group">
            <div className="w-12 h-12 rounded-xl bg-[#FFFFFF]/10 border border-[#FFFFFF]/20 flex items-center justify-center text-[#FFFFFF] mb-6">
              <Target className="w-6 h-6" />
            </div>
            <h2 className="text-2xl font-bold text-white tracking-tight">Our Mission</h2>
            <p className="text-sm text-[#9CA3AF] mt-3 leading-relaxed">
              {cms.about.mission}
            </p>
            <div className="absolute top-0 right-0 w-32 h-32 bg-[#FFFFFF]/5 rounded-bl-full pointer-events-none" />
          </div>

          <div className="p-8 rounded-2xl border border-white/10 bg-[#0B0B0E] relative overflow-hidden group">
            <div className="w-12 h-12 rounded-xl bg-[#FFFFFF]/10 border border-[#FFFFFF]/20 flex items-center justify-center text-[#FFFFFF] mb-6">
              <Compass className="w-6 h-6" />
            </div>
            <h2 className="text-2xl font-bold text-white tracking-tight">Our Vision</h2>
            <p className="text-sm text-[#9CA3AF] mt-3 leading-relaxed">
              {cms.about.vision}
            </p>
            <div className="absolute top-0 right-0 w-32 h-32 bg-[#D4D4D8]/5 rounded-bl-full pointer-events-none" />
          </div>
        </div>

        {/* Bottom CTA */}
        <div className="text-center pt-8 border-t border-white/10 space-y-4">
          <h3 className="text-xl font-bold text-white">Ready to join our builder network?</h3>
          <button
            onClick={() => onNavigate('join')}
            className="px-8 py-3 rounded-xl bg-gradient-to-r from-[#FFFFFF] to-[#D4D4D8] text-black font-bold text-sm shadow-lg shadow-[#FFFFFF]/20 hover:brightness-105 transition-all cursor-pointer"
          >
            Submit Builder Application
          </button>
        </div>
      </div>
    </div>
  );
};
