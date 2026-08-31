import React, { useState } from 'react';
import { useMusicPlayer } from '../context/MusicPlayerContext';
import { PRESET_TRACKS } from '../data/mockData';
import {
  Search,
  Plus,
  Play,
  Heart,
  DownloadCloud,
  HardDrive,
} from 'lucide-react';
import { CreatePlaylistModal } from './CreatePlaylistModal';

export const LibraryScreen: React.FC = () => {
  const {
    playTrack,
    setScreen,
    likedTrackIds,
    customPlaylists,
    downloadedTrackIds,
    cachedTracks,
    history,
  } = useMusicPlayer();

  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);

  const allKnownTracks = [...cachedTracks, ...history, ...PRESET_TRACKS].filter(
    (t, idx, self) => self.findIndex((s) => s.id === t.id || (s.videoId && s.videoId === t.videoId)) === idx
  );

  const likedSongsList = allKnownTracks.filter((t) => likedTrackIds.has(t.id));

  // Get downloaded tracks (from allKnownTracks)
  const downloadedTracks = allKnownTracks.filter((t) => downloadedTrackIds.has(t.id));

  const distinctCachedTracks = cachedTracks.filter(
    (t, idx, self) => self.findIndex((s) => s.id === t.id) === idx
  );

  const handlePlayLikedSongs = () => {
    if (likedSongsList.length > 0) {
      playTrack(likedSongsList[0], likedSongsList);
    }
  };

  const handlePlayDownloaded = () => {
    if (downloadedTracks.length > 0) {
      playTrack(downloadedTracks[0], downloadedTracks);
    }
  };

  const handlePlayCached = () => {
    if (distinctCachedTracks.length > 0) {
      playTrack(distinctCachedTracks[0], distinctCachedTracks);
    }
  };

  return (
    <div className="w-full pb-36 text-[#e1e2e4] max-w-6xl mx-auto px-5 pt-6 flex flex-col gap-6">
      {/* Header */}
      <header className="sticky top-0 w-full z-20 bg-[#0A0A0F]/80 backdrop-blur-md h-16 flex items-center justify-between">
        <div>
          <h1 className="text-3xl sm:text-4xl font-extrabold text-[#d0bcff]">Library</h1>
          <p className="text-xs text-[#958ea0]">Your collection, offline songs, and custom playlists</p>
        </div>
        <button
          onClick={() => setScreen({ type: 'main', tab: 'search' })}
          className="w-10 h-10 rounded-full glass-panel flex items-center justify-center hover:bg-white/10 text-white transition-colors"
          aria-label="Search Library"
        >
          <Search className="w-5 h-5" />
        </button>
      </header>

      {/* Action Bar: Create Custom Playlist */}
      <div className="flex items-center justify-between gap-4">
        <button
          onClick={() => setIsCreateModalOpen(true)}
          className="w-full sm:w-auto h-11 px-5 rounded-2xl bg-gradient-to-r from-[#8B5CF6] to-[#A855F7] text-white font-semibold text-xs sm:text-sm flex items-center justify-center gap-2 shadow-[0_4px_20px_rgba(139,92,246,0.4)] hover:shadow-[0_4px_30px_rgba(139,92,246,0.6)] active:scale-95 transition-all cursor-pointer"
        >
          <Plus className="w-4 h-4" />
          <span>Create Custom Playlist</span>
        </button>
      </div>

      {/* Main Library Collections Grid */}
      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-5">
        {/* Card 1: Liked Songs with Heart */}
        <div
          onClick={() => setScreen({ type: 'playlist', playlistId: 'liked-songs' })}
          className="group cursor-pointer flex flex-col"
        >
          <div className="relative aspect-square rounded-[20px] overflow-hidden mb-2.5 shadow-md bg-gradient-to-br from-[#8B5CF6]/40 via-[#282a2c] to-[#191c1e] flex items-center justify-center border border-white/10 group-hover:border-[#8B5CF6]/60 transition-all">
            <div className="w-16 h-16 rounded-full bg-[#8B5CF6]/30 flex items-center justify-center text-[#d0bcff] shadow-[0_0_25px_rgba(139,92,246,0.5)] group-hover:scale-110 transition-transform">
              <Heart className="w-8 h-8 fill-current" />
            </div>
            <div className="absolute inset-0 bg-gradient-to-t from-black/80 to-transparent opacity-0 group-hover:opacity-100 transition-opacity flex items-end p-3.5">
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  handlePlayLikedSongs();
                }}
                className="w-10 h-10 rounded-full bg-[#8B5CF6] flex items-center justify-center text-white shadow-[0_0_15px_rgba(139,92,246,0.8)] hover:scale-105 transition-transform"
                aria-label="Play Liked Songs"
              >
                <Play className="w-5 h-5 fill-white ml-0.5" />
              </button>
            </div>
          </div>
          <h3 className="text-sm font-semibold text-[#d0bcff] truncate">
            Liked Songs
          </h3>
          <p className="text-xs text-[#958ea0] truncate">
            Playlist • {likedTrackIds.size} tracks
          </p>
        </div>

        {/* Card 2: Downloaded Tracks */}
        <div
          onClick={() => setScreen({ type: 'playlist', playlistId: 'downloaded' })}
          className="group cursor-pointer flex flex-col"
        >
          <div className="relative aspect-square rounded-[20px] overflow-hidden mb-2.5 shadow-md bg-gradient-to-br from-emerald-500/30 via-[#1e2922] to-[#191c1e] flex items-center justify-center border border-emerald-500/20 group-hover:border-emerald-400/60 transition-all">
            <div className="w-16 h-16 rounded-full bg-emerald-500/20 flex items-center justify-center text-emerald-300 shadow-[0_0_25px_rgba(16,185,129,0.3)] group-hover:scale-110 transition-transform">
              <DownloadCloud className="w-8 h-8" />
            </div>
            <div className="absolute inset-0 bg-gradient-to-t from-black/80 to-transparent opacity-0 group-hover:opacity-100 transition-opacity flex items-end p-3.5">
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  handlePlayDownloaded();
                }}
                className="w-10 h-10 rounded-full bg-emerald-500 flex items-center justify-center text-white shadow-[0_0_15px_rgba(16,185,129,0.8)] hover:scale-105 transition-transform"
                aria-label="Play Downloaded Songs"
              >
                <Play className="w-5 h-5 fill-white ml-0.5" />
              </button>
            </div>
          </div>
          <h3 className="text-sm font-semibold text-emerald-300 truncate group-hover:text-white transition-colors">
            Downloaded
          </h3>
          <p className="text-xs text-[#958ea0] truncate">
            Offline • {downloadedTracks.length} tracks
          </p>
        </div>

        {/* Card 3: Cached Media */}
        <div
          onClick={() => setScreen({ type: 'playlist', playlistId: 'cached' })}
          className="group cursor-pointer flex flex-col"
        >
          <div className="relative aspect-square rounded-[20px] overflow-hidden mb-2.5 shadow-md bg-gradient-to-br from-cyan-500/30 via-[#1c262b] to-[#191c1e] flex items-center justify-center border border-cyan-500/20 group-hover:border-cyan-400/60 transition-all">
            <div className="w-16 h-16 rounded-full bg-cyan-500/20 flex items-center justify-center text-cyan-300 shadow-[0_0_25px_rgba(6,182,212,0.3)] group-hover:scale-110 transition-transform">
              <HardDrive className="w-8 h-8" />
            </div>
            <div className="absolute inset-0 bg-gradient-to-t from-black/80 to-transparent opacity-0 group-hover:opacity-100 transition-opacity flex items-end p-3.5">
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  handlePlayCached();
                }}
                className="w-10 h-10 rounded-full bg-cyan-500 flex items-center justify-center text-white shadow-[0_0_15px_rgba(6,182,212,0.8)] hover:scale-105 transition-transform"
                aria-label="Play Cached Songs"
              >
                <Play className="w-5 h-5 fill-white ml-0.5" />
              </button>
            </div>
          </div>
          <h3 className="text-sm font-semibold text-cyan-300 truncate group-hover:text-white transition-colors">
            Cached Media
          </h3>
          <p className="text-xs text-[#958ea0] truncate">
            Fast Buffer • {distinctCachedTracks.length} tracks
          </p>
        </div>

          {/* Custom Playlists */}
          {customPlaylists.map((pl) => (
            <div
              key={pl.id}
              onClick={() => setScreen({ type: 'playlist', playlistId: pl.id })}
              className="group cursor-pointer flex flex-col"
            >
              <div className="relative aspect-square rounded-[20px] overflow-hidden mb-2.5 shadow-md border border-[#8B5CF6]/30 bg-[#1f1f1f]">
                <img
                  src={pl.coverImage}
                  alt={pl.title}
                  loading="lazy"
                  decoding="async"
                  className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-108"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/80 to-transparent opacity-0 group-hover:opacity-100 transition-opacity flex items-end p-3.5">
                  <button className="w-10 h-10 rounded-full bg-[#8B5CF6] flex items-center justify-center text-white shadow-[0_0_15px_rgba(139,92,246,0.8)]">
                    <Play className="w-5 h-5 fill-white ml-0.5" />
                  </button>
                </div>
              </div>
              <h3 className="text-sm font-semibold text-white truncate group-hover:text-[#d0bcff] transition-colors">
                {pl.title}
              </h3>
              <p className="text-xs text-[#958ea0] truncate">
                Custom • {pl.tracks.length} tracks
              </p>
            </div>
          ))}
      </div>

      {/* Create Playlist Modal */}
      <CreatePlaylistModal
        isOpen={isCreateModalOpen}
        onClose={() => setIsCreateModalOpen(false)}
      />
    </div>
  );
};


