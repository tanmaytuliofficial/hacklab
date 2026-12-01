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
              className="rounded-2xl border border-white/10 bg-[#0B0B0E] overflow-hidden hover:border-[#FFFFFF]/40 hover:shadow-[0_0_25px_-5px_rgba(255,255,255,0.15)] transition-all cursor-pointer group flex flex-col justify-between"
            >
              <div className="relative h-60 overflow-hidden bg-white/5">
                <img
                  src={item.url}
                  alt={item.title}
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                />
                <div className="absolute top-3 left-3 px-2 py-0.5 rounded bg-black/80 backdrop-blur-md border border-white/10 text-[10px] font-mono text-[#FFFFFF]">
                  {item.album}
                </div>
                <div className="absolute bottom-3 right-3 p-1.5 rounded-lg bg-black/70 backdrop-blur-md text-white opacity-0 group-hover:opacity-100 transition-opacity">
                  <Maximize2 className="w-4 h-4" />
                </div>
              </div>

              <div className="p-5 space-y-2">
                <div className="flex items-center justify-between text-[11px] font-mono text-[#9CA3AF]">
                  <span>{item.date}</span>
                </div>
                <h3 className="text-base font-bold text-white group-hover:text-[#FFFFFF] transition-colors">
                  {item.title}
                </h3>
                <p className="text-xs text-[#9CA3AF] line-clamp-2 leading-relaxed">
                  {item.caption}
                </p>

                <div className="flex flex-wrap gap-1.5 pt-2">
                  {item.tags.map((tag) => (
                    <span
                      key={tag}
                      className="text-[10px] font-mono px-2 py-0.5 rounded bg-white/[0.04] text-[#9CA3AF]"
                    >
                      #{tag}
                    </span>
                  ))}
                </div>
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
