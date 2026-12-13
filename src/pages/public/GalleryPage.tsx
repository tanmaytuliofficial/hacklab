import React, { useState } from 'react';
import { DataService } from '../../services/dataService';
import { GalleryItem } from '../../types';
import {
  Image as ImageIcon,
  Play,
  Maximize2,
  Calendar,
  Tag,
  Sparkles,
} from 'lucide-react';

interface GalleryPageProps {
  onNavigate: (page: string) => void;
}

export const GalleryPage: React.FC<GalleryPageProps> = ({ onNavigate }) => {
  const gallery = DataService.getGallery();
  const [selectedAlbum, setSelectedAlbum] = useState<string>('all');
  const [activeItem, setActiveItem] = useState<GalleryItem | null>(null);

  const albums = ['all', ...Array.from(new Set(gallery.map((g) => g.album)))];

  const filteredItems = gallery.filter((item) => {
    if (selectedAlbum === 'all') return true;
    return item.album === selectedAlbum;
  });

  return (
    <div className="min-h-screen bg-[#050507] text-white py-16 px-4 sm:px-6 lg:px-8">
      <div className="max-w-7xl mx-auto space-y-16">
        {/* Header */}
        <div className="text-center space-y-4 max-w-3xl mx-auto">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#FFFFFF]/10 border border-[#FFFFFF]/25 text-[#FFFFFF] text-xs font-mono tracking-widest uppercase">
            <span>MEDIA & LAB DISPATCHES</span>
          </div>
          <h1 className="text-4xl sm:text-5xl font-extrabold tracking-tight">
            HackLab In Pictures.
          </h1>
          <p className="text-base text-[#9CA3AF] leading-relaxed">
            Unfiltered captures from our hardware lab benches, midnight hackathon sprints, demo days, and global competition stages.
          </p>
        </div>

        {/* Album filters */}
        <div className="flex items-center justify-center gap-2 overflow-x-auto pb-2">
          {albums.map((album) => (
            <button
              key={album}
              onClick={() => setSelectedAlbum(album)}
              className={`px-4 py-2 rounded-xl text-xs font-semibold uppercase tracking-wider transition-all cursor-pointer whitespace-nowrap ${
                selectedAlbum === album
                  ? 'bg-[#FFFFFF] text-black font-bold shadow-md shadow-[#FFFFFF]/20'
                  : 'bg-white/[0.04] text-[#9CA3AF] hover:text-white border border-white/10'
              }`}
            >
              {album}
            </button>
          ))}
        </div>

        {/* Gallery Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredItems.map((item) => (
            <div
              key={item.id}
              onClick={() => setActiveItem(item)}
              className="relative h-72 rounded-2xl border border-white/10 bg-[#090B10] overflow-hidden hover:border-[#0066FF]/50 hover:shadow-[0_0_28px_-6px_rgba(0,102,255,0.3)] transition-all cursor-pointer group"
            >
              <img
                src={item.url}
                alt={item.title}
                className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
              />
              <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/90 via-black/30 to-transparent" />

              <div className="absolute top-3 right-3 p-1.5 rounded-lg bg-black/70 backdrop-blur-md text-white opacity-0 group-hover:opacity-100 transition-opacity">
                <Maximize2 className="w-4 h-4" />
              </div>

              <div className="absolute inset-x-0 bottom-0 p-5 space-y-1">
                <span className="block text-[10px] font-mono font-bold uppercase tracking-widest text-[#38BDF8]">
                  {item.album}
                </span>
                <h3 className="text-lg font-bold text-white leading-snug">
                  {item.title}
                </h3>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Lightbox Modal */}
      {activeItem && (
        <div
          onClick={() => setActiveItem(null)}
          className="fixed inset-0 z-50 bg-black/90 backdrop-blur-xl flex items-center justify-center p-4"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-3xl rounded-2xl border border-white/20 bg-[#111115] overflow-hidden shadow-2xl relative"
          >
            <div className="relative max-h-[65vh] bg-black">
              <img
                src={activeItem.url}
                alt={activeItem.title}
                className="w-full h-full object-contain max-h-[65vh] mx-auto"
              />
              <button
                onClick={() => setActiveItem(null)}
                className="absolute top-4 right-4 p-2 rounded-full bg-black/80 text-white hover:text-[#FFFFFF] border border-white/20 text-xs font-mono"
              >
                ESC ✕
              </button>
            </div>

            <div className="p-6 space-y-2 bg-[#0B0B0E]">
              <div className="flex items-center gap-2 text-xs font-mono text-[#FFFFFF]">
                <span>{activeItem.album}</span>
                <span>•</span>
                <span>{activeItem.date}</span>
              </div>
              <h3 className="text-xl font-bold text-white">{activeItem.title}</h3>
              <p className="text-xs sm:text-sm text-[#9CA3AF] leading-relaxed">
                {activeItem.caption}
              </p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
