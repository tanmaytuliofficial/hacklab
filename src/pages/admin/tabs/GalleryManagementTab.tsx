import React, { useState } from 'react';
import { DataService } from '../../../services/dataService';
import { useAuth } from '../../../context/AuthContext';
import { useToast } from '../../../context/ToastContext';
import { GalleryItem } from '../../../types';
import { compressImageToDataUrl } from '../../../utils/imageUpload';
import { Image as ImageIcon, Plus, Trash2, Upload, X } from 'lucide-react';

const ALBUM_OPTIONS = ['Hackathons', 'Lab Sessions', 'Demo Days', 'Team', 'Events'];

export const GalleryManagementTab: React.FC = () => {
  const { isCoreCouncil } = useAuth();
  const { success, error } = useToast();

  const [items, setItems] = useState<GalleryItem[]>(() => DataService.getGallery());
  const [showModal, setShowModal] = useState(false);

  const [title, setTitle] = useState('');
  const [album, setAlbum] = useState('Hackathons');
  const [date, setDate] = useState(() => new Date().toISOString().slice(0, 10));
  const [url, setUrl] = useState('');
  const [caption, setCaption] = useState('');
  const [tagsText, setTagsText] = useState('');
  const [uploading, setUploading] = useState(false);

  const refresh = () => setItems(DataService.getGallery());

  const handleOpenAdd = () => {
    setTitle('');
    setAlbum('Hackathons');
    setDate(new Date().toISOString().slice(0, 10));
    setUrl('');
    setCaption('');
    setTagsText('');
    setShowModal(true);
  };

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    try {
      const dataUrl = await compressImageToDataUrl(file);
      setUrl(dataUrl);
      if (!title.trim()) {
        setTitle(file.name.replace(/\.[^/.]+$/, ''));
      }
      success('Photo Ready', 'Image compressed and attached.');
    } catch (err: any) {
      error('Upload Failed', err?.message || 'Could not process image.');
    } finally {
      setUploading(false);
    }
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !url.trim()) {
      error('Missing Fields', 'Title and photo are required.');
      return;
    }

    const tags = tagsText
      .split(',')
      .map((t) => t.trim())
      .filter(Boolean);

    DataService.createGalleryItem({
      title: title.trim(),
      type: 'image',
      url: url.trim(),
      album: album.trim() || 'General',
      date,
      caption: caption.trim(),
      tags,
    });

    success('Photo Published', `"${title.trim()}" added to the public Gallery.`);
    setShowModal(false);
    refresh();
  };

  const handleDelete = (item: GalleryItem) => {
    if (!window.confirm(`Delete "${item.title}" from Gallery?`)) return;
    DataService.deleteGalleryItem(item.id);
    success('Photo Deleted', `"${item.title}" removed.`);
    refresh();
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-extrabold text-white">Gallery Management</h2>
          <p className="text-xs text-[#9CA3AF] mt-0.5">
            Upload photos from hackathons, lab builds, and demo days to showcase on the public Gallery page.
          </p>
        </div>

        {isCoreCouncil && (
          <button
            onClick={handleOpenAdd}
            className="px-4 py-2.5 rounded-xl bg-gradient-to-r from-[#FFFFFF] to-[#D4D4D8] text-black font-bold text-xs flex items-center justify-center gap-2 shadow-lg shadow-[#FFFFFF]/20 hover:brightness-105 transition-all cursor-pointer"
          >
            <Plus className="w-4 h-4 stroke-[2.5]" />
            <span>Add Gallery Photo</span>
          </button>
        )}
      </div>

      {items.length === 0 ? (
        <div className="p-12 rounded-2xl border border-dashed border-white/15 bg-[#0B0B0E] text-center space-y-3">
          <div className="w-12 h-12 rounded-2xl bg-white/[0.04] border border-white/10 flex items-center justify-center mx-auto text-[#38BDF8]">
            <ImageIcon className="w-6 h-6" />
          </div>
          <h3 className="text-base font-bold text-white">No gallery photos yet</h3>
          <p className="text-xs text-[#9CA3AF] max-w-md mx-auto">
            Add your first photo from a hackathon, team sprint, or demo day — it will appear immediately on the public Gallery page.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {items.map((item) => (
            <div
              key={item.id}
              className="rounded-2xl border border-white/10 bg-[#0B0B0E] overflow-hidden flex flex-col justify-between group"
            >
              <div className="relative h-48 bg-white/5 overflow-hidden">
                <img
                  src={item.url}
                  alt={item.title}
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                />
                <span className="absolute top-3 left-3 px-2 py-0.5 rounded bg-black/80 border border-white/10 text-[10px] font-mono text-white uppercase">
                  {item.album}
                </span>
                {isCoreCouncil && (
                  <button
                    onClick={() => handleDelete(item)}
                    className="absolute top-3 right-3 p-1.5 rounded-lg bg-black/80 border border-white/10 text-red-400 hover:bg-red-500/20 cursor-pointer"
                    title="Delete photo"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>

              <div className="p-4 space-y-1.5">
                <div className="text-[11px] font-mono text-[#9CA3AF]">{item.date}</div>
                <h3 className="text-sm font-bold text-white truncate">{item.title}</h3>
                {item.caption && (
                  <p className="text-xs text-[#9CA3AF] line-clamp-2">{item.caption}</p>
                )}
              </div>
            </div>
          ))}
        </div>
      )}

      {showModal && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
          <form
            onSubmit={handleSave}
            className="w-full max-w-lg rounded-2xl border border-white/15 bg-[#0B0B0E] p-6 space-y-4 max-h-[90vh] overflow-y-auto"
          >
            <div className="flex items-center justify-between border-b border-white/10 pb-3">
              <h3 className="text-lg font-bold text-white">Add Gallery Photo</h3>
              <button
                type="button"
                onClick={() => setShowModal(false)}
                className="text-[#9CA3AF] hover:text-white cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="space-y-3">
              <div>
                <label className="text-xs text-white/80 block mb-1.5">Upload Photo or Paste URL *</label>
                <div className="flex flex-col sm:flex-row gap-2">
                  <label className="px-3.5 py-2 rounded-xl bg-[#0055FF]/15 border border-[#0066FF]/40 text-xs font-semibold text-[#38BDF8] hover:bg-[#0055FF]/25 cursor-pointer inline-flex items-center justify-center gap-2 shrink-0">
                    <Upload className="w-3.5 h-3.5" />
                    <span>{uploading ? 'Processing...' : 'Upload Image'}</span>
                    <input
                      type="file"
                      accept="image/*"
                      onChange={handleFileChange}
                      className="hidden"
                    />
                  </label>
                  <input
                    type="text"
                    placeholder="Or paste https://... image URL"
                    value={url}
                    onChange={(e) => setUrl(e.target.value)}
                    className="flex-1 px-3 py-2 rounded-xl bg-white/[0.04] border border-white/10 text-xs text-white focus:outline-none"
                  />
                </div>
                {url && (
                  <div className="mt-2 relative h-36 rounded-xl overflow-hidden border border-white/10 bg-black/40">
                    <img src={url} alt="Preview" className="w-full h-full object-cover" />
                    <button
                      type="button"
                      onClick={() => setUrl('')}
                      className="absolute top-2 right-2 p-1 rounded-lg bg-black/80 text-white hover:text-red-400 cursor-pointer"
                    >
                      <X className="w-3.5 h-3.5" />
                    </button>
                  </div>
                )}
              </div>

              <div>
                <label className="text-xs text-white/80 block mb-1">Title *</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. SIH Finals Demo Night"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl bg-white/[0.04] border border-white/10 text-xs text-white focus:outline-none"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-xs text-white/80 block mb-1">Album</label>
                  <select
                    value={album}
                    onChange={(e) => setAlbum(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl bg-white/[0.04] border border-white/10 text-xs text-white focus:outline-none"
                  >
                    {ALBUM_OPTIONS.map((opt) => (
                      <option key={opt} value={opt} className="bg-[#0B0B0E]">
                        {opt}
                      </option>
                    ))}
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
              </div>

              <div>
                <label className="text-xs text-white/80 block mb-1">Caption</label>
                <textarea
                  rows={2}
                  placeholder="Short description of the moment..."
                  value={caption}
                  onChange={(e) => setCaption(e.target.value)}
                  className="w-full p-3 rounded-xl bg-white/[0.04] border border-white/10 text-xs text-white focus:outline-none"
                />
              </div>

              <div>
                <label className="text-xs text-white/80 block mb-1">Tags (comma separated)</label>
                <input
                  type="text"
                  placeholder="hackathon, team, hardware"
                  value={tagsText}
                  onChange={(e) => setTagsText(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl bg-white/[0.04] border border-white/10 text-xs text-white focus:outline-none"
                />
              </div>
            </div>

            <div className="pt-3 border-t border-white/10 flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setShowModal(false)}
                className="px-4 py-2 rounded-xl border border-white/10 text-xs text-white cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={uploading}
                className="px-5 py-2 rounded-xl bg-[#FFFFFF] text-black font-bold text-xs cursor-pointer disabled:opacity-50"
              >
                Publish Photo
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
};
