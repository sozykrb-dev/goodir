import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { useMusicPlayer } from '../context/MusicPlayerContext';
import {
  ChevronDown,
  MoreVertical,
  Heart,
  ListPlus,
  Shuffle,
  SkipBack,
  Play,
  Pause,
  SkipForward,
  Repeat,
  Repeat1,
  Mic2,
  Volume2,
  VolumeX,
  RotateCcw,
  DownloadCloud,
  CheckCircle2,
} from 'lucide-react';
import { LyricsModal } from './LyricsModal';

interface NowPlayingScreenProps {
  onAddToPlaylist?: () => void;
}

export const NowPlayingScreen: React.FC<NowPlayingScreenProps> = ({ onAddToPlaylist }) => {
  const {
    currentTrack,
    isPlaying,
    currentTime,
    duration,
    togglePlay,
    seekTo,
    nextTrack,
    prevTrack,
    likedTrackIds,
    toggleLike,
    isShuffle,
    toggleShuffle,
    repeatMode,
    toggleRepeat,
    volume,
    setVolume,
    isMuted,
    toggleMute,
    closeNowPlaying,
    openLyrics,
    replayTrack,
    downloadTrack,
    removeDownloadedTrack,
    downloadedTrackIds,
  } = useMusicPlayer();

  const [showVolumeSlider, setShowVolumeSlider] = useState(false);

  if (!currentTrack) return null;

  const isLiked = likedTrackIds.has(currentTrack.id);
  const isDownloaded = downloadedTrackIds.has(currentTrack.id);

  const formatTime = (secs: number) => {
    const m = Math.floor(secs / 60);
    const s = Math.floor(secs % 60);
    return `${m}:${s < 10 ? '0' : ''}${s}`;
  };

  const remainingTime = duration > currentTime ? duration - currentTime : 0;
  const progressPercent = duration > 0 ? (currentTime / duration) * 100 : 0;

  return (
    <motion.div
      initial={{ y: '100%' }}
      animate={{ y: 0 }}
      exit={{ y: '100%' }}
      transition={{ type: 'spring', damping: 28, stiffness: 220 }}
      className="fixed inset-0 z-50 bg-[#0A0A0F] text-[#e1e2e4] flex flex-col justify-between overflow-hidden"
    >
      {/* Dynamic blurred background layer */}
      <div
        className="fixed -inset-[15%] w-[130%] h-[130%] -z-10 bg-cover bg-center filter blur-[90px] brightness-[0.35] scale-110 pointer-events-none transition-all duration-700"
        style={{ backgroundImage: `url('${currentTrack.thumbnail}')` }}
      />

      {/* Top App Bar */}
      <header className="flex justify-between items-center h-16 px-5 sticky top-0 w-full z-10">
        <button
          onClick={closeNowPlaying}
          className="w-10 h-10 flex items-center justify-center rounded-full hover:bg-white/10 text-white transition-colors cursor-pointer"
          aria-label="Close now playing"
        >
          <ChevronDown className="w-7 h-7" />
        </button>

        <h1 className="text-sm font-bold uppercase tracking-wider text-white">
          Now Playing
        </h1>

        <button
          onClick={() => setShowVolumeSlider(!showVolumeSlider)}
          className="w-10 h-10 flex items-center justify-center rounded-full hover:bg-white/10 text-white transition-colors cursor-pointer"
          aria-label="Volume settings"
        >
          {isMuted || volume === 0 ? (
            <VolumeX className="w-5 h-5 text-red-400" />
          ) : (
            <Volume2 className="w-5 h-5 text-[#d0bcff]" />
          )}
        </button>
      </header>

      {/* Optional floating volume overlay */}
      {showVolumeSlider && (
        <div className="max-w-md mx-auto w-full px-8 py-2 z-20">
          <div className="glass-panel p-3 rounded-2xl flex items-center gap-3">
            <button onClick={toggleMute} className="text-[#d0bcff]">
              {isMuted ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
            </button>
            <input
              type="range"
              min={0}
              max={1}
              step={0.01}
              value={isMuted ? 0 : volume}
              onChange={(e) => setVolume(parseFloat(e.target.value))}
              className="w-full accent-[#8B5CF6] h-1.5 bg-white/20 rounded-full cursor-pointer"
            />
            <span className="text-xs font-mono text-[#cbc3d7]">
              {Math.round((isMuted ? 0 : volume) * 100)}%
            </span>
          </div>
        </div>
      )}

      {/* Main Content Area */}
      <main className="flex-1 flex flex-col justify-center px-6 max-w-md mx-auto w-full z-10 pb-4">
        {/* Album Artwork */}
        <div className="relative w-full aspect-square rounded-2xl overflow-hidden shadow-[0_0_50px_rgba(139,92,246,0.45)] mb-5 mx-auto group">
          <img
            src={currentTrack.thumbnail}
            alt={currentTrack.title}
            className="w-full h-full object-cover"
          />
          <div className="absolute inset-0 ring-1 ring-white/10 rounded-2xl pointer-events-none" />
        </div>

        {/* Track Title & Actions */}
        <div className="flex justify-between items-center mb-5" dir="auto">
          <div className="flex flex-col overflow-hidden mr-3">
            <h2 className="text-xl sm:text-2xl font-bold text-white truncate">
              {currentTrack.title}
            </h2>
            <p className="text-sm font-medium text-[#cbc3d7] truncate mt-0.5">
              {currentTrack.artist}
            </p>
          </div>

          <div className="flex items-center gap-2 flex-shrink-0">
            {/* Play Again (Replay from start) button */}
            <button
              onClick={replayTrack}
              className="w-9 h-9 flex items-center justify-center rounded-full glass-panel hover:bg-white/10 text-[#d0bcff] hover:text-white transition-colors cursor-pointer"
              title="Play Again (استمع مجدداً)"
              aria-label="Play Again"
            >
              <RotateCcw className="w-4 h-4" />
            </button>

            {/* Offline Download button */}
            <button
              onClick={() => {
                if (isDownloaded) {
                  removeDownloadedTrack(currentTrack.id);
                } else {
                  downloadTrack(currentTrack);
                }
              }}
              className={`w-9 h-9 flex items-center justify-center rounded-full glass-panel hover:bg-white/10 transition-colors cursor-pointer ${
                isDownloaded ? 'text-emerald-400' : 'text-[#d0bcff]'
              }`}
              title={isDownloaded ? 'Downloaded (Offline ready)' : 'Save for offline'}
              aria-label="Download"
            >
              {isDownloaded ? <CheckCircle2 className="w-4 h-4" /> : <DownloadCloud className="w-4 h-4" />}
            </button>

            <button
              onClick={() => toggleLike(currentTrack.id)}
              className={`w-9 h-9 flex items-center justify-center rounded-full glass-panel hover:bg-white/10 transition-colors ${
                isLiked ? 'text-[#8B5CF6]' : 'text-[#d0bcff]'
              }`}
              aria-label="Like"
            >
              <Heart className={`w-4 h-4 ${isLiked ? 'fill-current' : ''}`} />
            </button>

            <button
              onClick={onAddToPlaylist}
              className="w-9 h-9 flex items-center justify-center rounded-full glass-panel hover:bg-white/10 text-[#d0bcff] transition-colors"
              aria-label="Add to playlist"
            >
              <ListPlus className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Progress Bar with Draggable Seek Slider */}
        <div className="w-full mb-5">
          <div className="relative w-full h-2 bg-[#282a2c] rounded-full overflow-hidden flex items-center">
            <div
              className="h-full bg-gradient-to-r from-[#8B5CF6] to-[#A855F7] rounded-full"
              style={{ width: `${progressPercent}%` }}
            />
            <input
              type="range"
              min={0}
              max={duration || 100}
              value={currentTime}
              onChange={(e) => seekTo(parseFloat(e.target.value))}
              className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
            />
          </div>

          <div className="flex justify-between items-center mt-2 text-xs font-mono text-[#958ea0]">
            <span>{formatTime(currentTime)}</span>
            <span>-{formatTime(remainingTime)}</span>
          </div>
        </div>

        {/* Main Controls */}
        <div className="flex justify-between items-center mb-5">
          {/* Shuffle */}
          <button
            onClick={toggleShuffle}
            className={`w-11 h-11 flex items-center justify-center rounded-full transition-all ${
              isShuffle
                ? 'text-[#d0bcff] bg-[#8B5CF6]/20 shadow-[0_0_15px_rgba(139,92,246,0.5)]'
                : 'text-[#958ea0] hover:text-white'
            }`}
            aria-label="Shuffle"
          >
            <Shuffle className="w-5 h-5" />
          </button>

          {/* Prev */}
          <button
            onClick={prevTrack}
            className="w-12 h-12 flex items-center justify-center rounded-full text-[#d0bcff] hover:text-white active:scale-95 transition-all"
            aria-label="Previous track"
          >
            <SkipBack className="w-7 h-7 fill-current" />
          </button>

          {/* Main Giant Play/Pause button */}
          <button
            onClick={togglePlay}
            className="w-20 h-20 flex items-center justify-center rounded-full bg-gradient-to-tr from-[#8B5CF6] to-[#A855F7] text-white shadow-[0_0_35px_rgba(139,92,246,0.6)] hover:scale-105 active:scale-95 transition-all cursor-pointer"
            aria-label={isPlaying ? 'Pause' : 'Play'}
          >
            {isPlaying ? (
              <Pause className="w-9 h-9 fill-white" />
            ) : (
              <Play className="w-9 h-9 fill-white ml-1" />
            )}
          </button>

          {/* Next */}
          <button
            onClick={nextTrack}
            className="w-12 h-12 flex items-center justify-center rounded-full text-[#d0bcff] hover:text-white active:scale-95 transition-all"
            aria-label="Next track"
          >
            <SkipForward className="w-7 h-7 fill-current" />
          </button>

          {/* Repeat */}
          <button
            onClick={toggleRepeat}
            className={`w-11 h-11 flex items-center justify-center rounded-full transition-all ${
              repeatMode !== 'off'
                ? 'text-[#d0bcff] bg-[#8B5CF6]/20 shadow-[0_0_15px_rgba(139,92,246,0.5)]'
                : 'text-[#958ea0] hover:text-white'
            }`}
            aria-label="Repeat"
          >
            {repeatMode === 'one' ? (
              <Repeat1 className="w-5 h-5" />
            ) : (
              <Repeat className="w-5 h-5" />
            )}
          </button>
        </div>

        {/* Quick Actions Row (Play Again & Show Lyrics) */}
        <div className="flex items-center justify-center gap-3 mt-auto pb-4">
          <button
            onClick={replayTrack}
            className="glass-panel px-4 py-2.5 rounded-full flex items-center gap-1.5 text-white hover:bg-white/10 active:scale-95 transition-all shadow-md cursor-pointer text-xs font-semibold"
          >
            <RotateCcw className="w-3.5 h-3.5 text-[#d0bcff]" />
            <span>Play Again</span>
          </button>

          <button
            onClick={openLyrics}
            className="glass-panel px-5 py-2.5 rounded-full flex items-center gap-2 text-white hover:bg-white/10 active:scale-95 transition-all shadow-md cursor-pointer text-xs font-semibold"
          >
            <Mic2 className="w-3.5 h-3.5 text-[#d0bcff]" />
            <span className="uppercase tracking-wider">Lyrics</span>
          </button>
        </div>
      </main>

      {/* Lyrics Modal Sheet */}
      <LyricsModal />
    </motion.div>
  );
};

