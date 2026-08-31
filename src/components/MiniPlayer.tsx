import React from 'react';
import { useMusicPlayer } from '../context/MusicPlayerContext';
import { Play, Pause, Heart, ChevronUp } from 'lucide-react';

export const MiniPlayer: React.FC = () => {
  const {
    currentTrack,
    isPlaying,
    currentTime,
    duration,
    togglePlay,
    likedTrackIds,
    toggleLike,
    openNowPlaying,
  } = useMusicPlayer();

  if (!currentTrack) return null;

  const isLiked = likedTrackIds.has(currentTrack.id);
  const progressPercent = duration > 0 ? (currentTime / duration) * 100 : 0;

  return (
    <div
      onClick={openNowPlaying}
      className="fixed bottom-[68px] inset-x-3 sm:inset-x-6 md:max-w-2xl md:mx-auto z-40 bg-[#111415]/90 backdrop-blur-xl border border-white/10 rounded-2xl p-2.5 flex items-center justify-between shadow-[0_10px_35px_rgba(0,0,0,0.7)] cursor-pointer group hover:border-[#8B5CF6]/40 transition-all"
    >
      {/* Progress Bar on Bottom */}
      <div className="absolute bottom-0 inset-x-3 h-0.5 bg-white/10 rounded-full overflow-hidden">
        <div
          className="h-full bg-gradient-to-r from-[#8B5CF6] to-[#A855F7] rounded-full transition-all duration-300"
          style={{ width: `${progressPercent}%` }}
        />
      </div>

      {/* Left: Thumbnail & Info */}
      <div className="flex items-center gap-3 min-w-0 flex-1 mr-2">
        <div className="relative w-11 h-11 rounded-xl overflow-hidden flex-shrink-0 shadow-md bg-[#191c1e]">
          <img
            src={currentTrack.thumbnail}
            alt={currentTrack.title}
            className="w-full h-full object-cover"
            onError={(e) => {
              (e.currentTarget as HTMLImageElement).src =
                'https://images.unsplash.com/photo-1511671782779-c97d3d27a1d4?w=200';
            }}
          />
          {isPlaying && (
            <div className="absolute inset-0 bg-black/30 flex items-center justify-center">
              <div className="flex gap-0.5 items-end h-3">
                <div className="w-0.5 bg-white rounded-full animate-bounce h-full" />
                <div
                  className="w-0.5 bg-white rounded-full animate-bounce h-2"
                  style={{ animationDelay: '0.2s' }}
                />
                <div
                  className="w-0.5 bg-white rounded-full animate-bounce h-2.5"
                  style={{ animationDelay: '0.4s' }}
                />
              </div>
            </div>
          )}
        </div>

        <div className="truncate" dir="auto">
          <p className="text-sm font-semibold text-white truncate group-hover:text-[#d0bcff] transition-colors">
            {currentTrack.title}
          </p>
          <p className="text-xs text-[#958ea0] truncate">{currentTrack.artist}</p>
        </div>
      </div>

      {/* Right Controls */}
      <div className="flex items-center gap-1.5 flex-shrink-0" onClick={(e) => e.stopPropagation()}>
        <button
          onClick={() => toggleLike(currentTrack.id)}
          className={`w-9 h-9 flex items-center justify-center rounded-full transition-colors ${
            isLiked ? 'text-[#8B5CF6]' : 'text-[#958ea0] hover:text-white'
          }`}
          aria-label="Like track"
        >
          <Heart className={`w-4 h-4 ${isLiked ? 'fill-current' : ''}`} />
        </button>

        <button
          onClick={togglePlay}
          className="w-10 h-10 rounded-full bg-gradient-to-tr from-[#8B5CF6] to-[#A855F7] text-white flex items-center justify-center shadow-[0_0_15px_rgba(139,92,246,0.5)] active:scale-95 transition-all cursor-pointer"
          aria-label={isPlaying ? 'Pause' : 'Play'}
        >
          {isPlaying ? (
            <Pause className="w-4 h-4 fill-white" />
          ) : (
            <Play className="w-4 h-4 fill-white ml-0.5" />
          )}
        </button>

        <button
          onClick={openNowPlaying}
          className="w-9 h-9 flex items-center justify-center rounded-full text-[#958ea0] hover:text-white transition-colors"
          aria-label="Expand"
        >
          <ChevronUp className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
};

