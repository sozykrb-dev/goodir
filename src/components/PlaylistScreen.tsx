import React, { useState } from 'react';
import { motion } from 'motion/react';
import { useMusicPlayer } from '../context/MusicPlayerContext';
import { PLAYLISTS } from '../data/mockData';
import { Track } from '../types';
import { ArrowLeft, MoreVertical, Play, Shuffle, Heart, Plus, Check } from 'lucide-react';

interface PlaylistScreenProps {
  playlistId: string;
}

export const PlaylistScreen: React.FC<PlaylistScreenProps> = ({ playlistId }) => {
  const {
    playTrack,
    setScreen,
    currentTrack,
    isPlaying,
    togglePlay,
    likedTrackIds,
    toggleLike,
    customPlaylists,
    history,
    cachedTracks,
    downloadedTrackIds,
  } = useMusicPlayer();

  const [toastMessage, setToastMessage] = useState<string | null>(null);

  // All known tracks pool to resolve liked tracks from live history and cache
  const allTracksPool = [...cachedTracks, ...history].filter(
    (t, idx, self) => self.findIndex((s) => s.id === t.id || (s.videoId && s.videoId === t.videoId)) === idx
  );

  let playlist: any;
  let tracks: Track[] = [];

  if (playlistId === 'liked-songs') {
    const likedList = allTracksPool.filter((t) => likedTrackIds.has(t.id));
    playlist = {
      id: 'liked-songs',
      title: 'Liked Songs',
      description: 'Your favorite tracks from YouTube Music and search',
      curator: 'You',
      coverImage: likedList[0]?.thumbnail || 'https://images.unsplash.com/photo-1511671782779-c97d3d27a1d4?w=400',
      tracks: likedList,
      trackCount: likedList.length,
      durationFormatted: `${Math.round(likedList.length * 3.5)} min`,
    };
    tracks = likedList;
  } else if (playlistId === 'downloaded') {
    const downloadedList = allTracksPool.filter((t) => downloadedTrackIds.has(t.id));
    playlist = {
      id: 'downloaded',
      title: 'Downloaded Songs',
      description: 'Stored offline tracks for instant zero-data playback',
      curator: 'Device Storage',
      coverImage: downloadedList[0]?.thumbnail || 'https://images.unsplash.com/photo-1511671782779-c97d3d27a1d4?w=400',
      tracks: downloadedList,
      trackCount: downloadedList.length,
      durationFormatted: `${Math.round(downloadedList.length * 3.5)} min`,
    };
    tracks = downloadedList;
  } else if (playlistId === 'cached') {
    const cachedList = cachedTracks;
    playlist = {
      id: 'cached',
      title: 'Cached Media',
      description: 'Fast memory cache buffer for recently played songs',
      curator: 'Nova Cache Engine',
      coverImage: cachedList[0]?.thumbnail || 'https://images.unsplash.com/photo-1511671782779-c97d3d27a1d4?w=400',
      tracks: cachedList,
      trackCount: cachedList.length,
      durationFormatted: `${Math.round(cachedList.length * 3.5)} min`,
    };
    tracks = cachedList;
  } else {
    playlist =
      PLAYLISTS[playlistId] ||
      customPlaylists.find((p) => p.id === playlistId) ||
      PLAYLISTS['egyptian-top-hits'];
    tracks = playlist?.tracks || [];
  }

  const handlePlayAll = () => {
    if (tracks.length > 0) {
      playTrack(tracks[0], tracks);
    }
  };

  const handleShufflePlay = () => {
    if (tracks.length > 0) {
      const shuffled = [...tracks].sort(() => Math.random() - 0.5);
      playTrack(shuffled[0], shuffled);
    }
  };

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 2500);
  };

  return (
    <div className="w-full pb-36 text-[#e1e2e4] max-w-4xl mx-auto px-5 pt-4">
      {/* Top Header */}
      <div className="flex justify-between items-center mb-6">
        <button
          onClick={() => setScreen({ type: 'main', tab: 'home' })}
          className="w-10 h-10 rounded-full glass-panel flex items-center justify-center text-white hover:bg-white/10 active:scale-95 transition-all cursor-pointer"
          aria-label="Back"
        >
          <ArrowLeft className="w-5 h-5" />
        </button>

        <button
          onClick={() => showToast('Playlist link copied to clipboard')}
          className="w-10 h-10 rounded-full glass-panel flex items-center justify-center text-white hover:bg-white/10 active:scale-95 transition-all cursor-pointer"
          aria-label="More options"
        >
          <MoreVertical className="w-5 h-5" />
        </button>
      </div>

      {/* Toast */}
      {toastMessage && (
        <div className="fixed top-5 left-1/2 -translate-x-1/2 z-50 px-4 py-2 rounded-full bg-[#8B5CF6] text-white text-xs font-semibold shadow-lg animate-bounce">
          {toastMessage}
        </div>
      )}

      {/* Hero Section */}
      <section className="flex flex-col md:flex-row gap-8 items-center md:items-end mb-8">
        {/* Cover Art */}
        <div className="w-64 h-64 md:w-72 md:h-72 shrink-0 relative group">
          <img
            src={playlist.coverImage}
            alt={playlist.title}
            className="w-full h-full object-cover rounded-2xl shadow-[0_10px_40px_rgba(139,92,246,0.5)] z-10 relative"
          />
          {/* Ambient Glow */}
          <div className="absolute inset-0 bg-[#8B5CF6]/35 blur-[40px] rounded-2xl -z-10 scale-95" />
        </div>

        {/* Info */}
        <div className="flex flex-col items-center md:items-start text-center md:text-left w-full">
          <span className="text-xs font-bold text-[#d0bcff] uppercase tracking-widest mb-1.5">
            Playlist
          </span>
          <h1 className="text-2xl sm:text-4xl font-extrabold text-white mb-2 tracking-tight">
            {playlist.title}
          </h1>

          <div className="text-sm font-semibold text-[#cbc3d7] mb-2 flex items-center justify-center md:justify-start gap-2">
            {playlist.curatorAvatar && (
              <img
                src={playlist.curatorAvatar}
                alt={playlist.curator}
                className="w-6 h-6 rounded-full object-cover border border-[#d0bcff]/40"
              />
            )}
            <span>Curated by {playlist.curator}</span>
          </div>

          <p className="text-xs text-[#958ea0] mb-6 font-mono">
            {tracks.length} tracks • {playlist.durationFormatted || '1 hr 45 min'}
          </p>

          {/* Action Buttons */}
          <div className="flex gap-4 w-full md:w-auto">
            <button
              onClick={handlePlayAll}
              className="flex-1 md:flex-none h-12 px-8 rounded-full bg-gradient-to-r from-[#8B5CF6] to-[#A855F7] text-white font-semibold text-sm flex items-center justify-center gap-2 shadow-[0_0_25px_rgba(139,92,246,0.5)] hover:shadow-[0_0_35px_rgba(139,92,246,0.7)] active:scale-95 transition-all cursor-pointer"
            >
              <Play className="w-4 h-4 fill-white ml-0.5" />
              <span>Play</span>
            </button>
            <button
              onClick={handleShufflePlay}
              className="flex-1 md:flex-none h-12 px-8 rounded-full glass-panel hover:bg-white/10 text-white font-semibold text-sm flex items-center justify-center gap-2 active:scale-95 transition-all cursor-pointer"
            >
              <Shuffle className="w-4 h-4" />
              <span>Shuffle</span>
            </button>
          </div>
        </div>
      </section>

      {/* Tracklist Section */}
      <section className="glass-panel rounded-2xl overflow-hidden p-2">
        {/* Desktop Header */}
        <div className="hidden md:flex items-center px-4 py-2.5 border-b border-white/5 text-[#958ea0] text-xs font-semibold uppercase tracking-wider mb-2">
          <div className="w-8 text-center">#</div>
          <div className="flex-1 ml-3">Title</div>
          <div className="w-16 text-right">Duration</div>
        </div>

        {/* Tracks List */}
        <div className="flex flex-col gap-1">
          {tracks.map((track, index) => {
            const isCurrent = currentTrack?.id === track.id;
            const isLiked = likedTrackIds.has(track.id);

            return (
              <div
                key={track.id}
                onClick={() => playTrack(track, tracks)}
                className={`flex items-center p-3 rounded-xl cursor-pointer transition-all group ${
                  isCurrent
                    ? 'bg-[#8B5CF6]/15 border border-[#8B5CF6]/40 text-[#d0bcff]'
                    : 'hover:bg-white/5 text-white'
                }`}
              >
                {/* Index / Equalizer / Play icon */}
                <div className="w-8 text-center flex items-center justify-center flex-shrink-0">
                  {isCurrent && isPlaying ? (
                    <div className="flex gap-0.5 items-end h-3.5">
                      <div className="w-1 bg-[#8B5CF6] rounded-full animate-bounce h-full" />
                      <div
                        className="w-1 bg-[#8B5CF6] rounded-full animate-bounce h-2"
                        style={{ animationDelay: '0.15s' }}
                      />
                      <div
                        className="w-1 bg-[#8B5CF6] rounded-full animate-bounce h-3"
                        style={{ animationDelay: '0.3s' }}
                      />
                    </div>
                  ) : (
                    <>
                      <span className="text-xs text-[#958ea0] group-hover:hidden font-mono">
                        {index + 1}
                      </span>
                      <Play className="w-3.5 h-3.5 fill-current hidden group-hover:block text-[#d0bcff]" />
                    </>
                  )}
                </div>

                {/* Title & Artist */}
                <div className="flex-1 flex flex-col md:flex-row md:items-center ml-3 min-w-0">
                  <span className={`text-sm font-semibold truncate ${isCurrent ? 'text-[#d0bcff]' : 'text-white'}`}>
                    {track.title}
                  </span>
                  <span className="md:ml-2 text-xs text-[#958ea0] truncate">
                    {track.artist}
                  </span>
                </div>

                {/* Action Buttons */}
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    toggleLike(track.id);
                  }}
                  className={`w-9 h-9 flex items-center justify-center rounded-full transition-colors ${
                    isLiked ? 'text-[#8B5CF6]' : 'text-[#958ea0] hover:text-white'
                  }`}
                  aria-label="Like track"
                >
                  <Heart className={`w-4 h-4 ${isLiked ? 'fill-current' : ''}`} />
                </button>

                {/* Duration */}
                <div className="w-14 text-right text-xs text-[#958ea0] font-mono ml-2">
                  {track.durationFormatted || '3:45'}
                </div>
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
};
