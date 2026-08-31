import React, { useState } from 'react';
import { useMusicPlayer } from '../context/MusicPlayerContext';
import { X, Plus, FolderPlus } from 'lucide-react';

interface CreatePlaylistModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const CreatePlaylistModal: React.FC<CreatePlaylistModalProps> = ({ isOpen, onClose }) => {
  const { createPlaylist, setScreen } = useMusicPlayer();
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;

    const newPl = createPlaylist(title.trim(), description.trim());
    setTitle('');
    setDescription('');
    onClose();
    setScreen({ type: 'playlist', playlistId: newPl.id });
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/75 backdrop-blur-md flex items-center justify-center p-5">
      <div className="bg-[#111415] border border-white/10 rounded-2xl w-full max-w-md p-6 relative shadow-2xl">
        <button
          onClick={onClose}
          className="absolute top-4 right-4 p-2 rounded-full glass-panel text-[#958ea0] hover:text-white"
        >
          <X className="w-4 h-4" />
        </button>

        <div className="flex items-center gap-3 mb-5">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-[#8B5CF6] to-[#A855F7] flex items-center justify-center text-white shadow-md">
            <FolderPlus className="w-5 h-5" />
          </div>
          <div>
            <h2 className="text-lg font-bold text-white">Create Playlist</h2>
            <p className="text-xs text-[#958ea0]">Organize your favorite music</p>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="flex flex-col gap-4">
          <div>
            <label className="text-xs font-semibold text-[#cbc3d7] block mb-1.5 uppercase tracking-wider">
              Playlist Title
            </label>
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="My Favorite Vibes"
              required
              autoFocus
              className="w-full h-12 px-4 rounded-xl bg-[#191c1e] border border-white/10 text-white placeholder:text-[#958ea0] focus:border-[#8B5CF6] focus:outline-none"
            />
          </div>

          <div>
            <label className="text-xs font-semibold text-[#cbc3d7] block mb-1.5 uppercase tracking-wider">
              Description (Optional)
            </label>
            <textarea
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Nighttime synthwave and electronic tunes..."
              rows={3}
              className="w-full p-3 rounded-xl bg-[#191c1e] border border-white/10 text-white placeholder:text-[#958ea0] focus:border-[#8B5CF6] focus:outline-none resize-none text-sm"
            />
          </div>

          <div className="flex gap-3 mt-2">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 h-11 rounded-xl glass-panel text-white text-sm font-medium hover:bg-white/10 transition-colors"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="flex-1 h-11 rounded-xl bg-gradient-to-r from-[#8B5CF6] to-[#A855F7] text-white text-sm font-semibold shadow-md active:scale-95 transition-all"
            >
              Create
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
