import React from 'react';
import { useMusicPlayer } from '../context/MusicPlayerContext';
import { PLAYLISTS } from '../data/mockData';
import { X, Check, Plus, FolderPlus } from 'lucide-react';

interface AddToPlaylistModalProps {
  isOpen: boolean;
  onClose: () => void;
  onCreateNew: () => void;
}

export const AddToPlaylistModal: React.FC<AddToPlaylistModalProps> = ({ isOpen, onClose, onCreateNew }) => {
  const { currentTrack, trackToAddToPlaylist, customPlaylists, addTrackToPlaylist } = useMusicPlayer();

  const targetTrack = trackToAddToPlaylist || currentTrack;

  if (!isOpen || !targetTrack) return null;

  const handleSelect = (playlistId: string) => {
    addTrackToPlaylist(playlistId, targetTrack);
    onClose();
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

        <h2 className="text-lg font-bold text-white mb-1">Add to Playlist</h2>
        <p className="text-xs text-[#958ea0] mb-4 truncate">
          Select a playlist for <span className="text-white font-medium">{targetTrack.title}</span>
        </p>

        <button
          onClick={() => {
            onClose();
            onCreateNew();
          }}
          className="w-full h-12 mb-4 rounded-xl border border-dashed border-[#8B5CF6]/50 hover:bg-[#8B5CF6]/10 text-[#d0bcff] flex items-center justify-center gap-2 text-sm font-semibold transition-all"
        >
          <Plus className="w-4 h-4" />
          <span>New Playlist</span>
        </button>

        <div className="flex flex-col gap-2 max-h-60 overflow-y-auto hide-scrollbar">
          {customPlaylists.length > 0 ? (
            customPlaylists.map((pl) => {
              const alreadyHas = pl.tracks.some((t) => t.id === targetTrack.id || (targetTrack.videoId && t.videoId === targetTrack.videoId));
              return (
                <div
                  key={pl.id}
                  onClick={() => !alreadyHas && handleSelect(pl.id)}
                  className={`flex items-center justify-between p-3 rounded-xl transition-all cursor-pointer ${
                    alreadyHas ? 'opacity-50 bg-white/5 cursor-default' : 'glass-panel hover:bg-white/10'
                  }`}
                >
                  <div className="truncate">
                    <p className="text-sm font-semibold text-white truncate">{pl.title}</p>
                    <p className="text-xs text-[#958ea0]">{pl.tracks.length} tracks</p>
                  </div>
                  {alreadyHas ? (
                    <span className="text-xs text-[#8B5CF6] flex items-center gap-1">
                      <Check className="w-3.5 h-3.5" /> Added
                    </span>
                  ) : (
                    <span className="text-xs text-[#d0bcff] font-medium">+ Add</span>
                  )}
                </div>
              );
            })
          ) : (
            <p className="text-xs text-center text-[#958ea0] py-4">
              No custom playlists yet. Create your first one above!
            </p>
          )}
        </div>
      </div>
    </div>
  );
};
