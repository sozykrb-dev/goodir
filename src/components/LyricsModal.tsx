import React, { useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { useMusicPlayer } from '../context/MusicPlayerContext';
import { X, Mic2, Music, Sparkles } from 'lucide-react';

export const LyricsModal: React.FC = () => {
  const { isLyricsOpen, closeLyrics, currentTrack, currentTime, seekTo, activeLyrics } = useMusicPlayer();
  const activeLineRef = useRef<HTMLParagraphElement | null>(null);

  useEffect(() => {
    if (activeLineRef.current) {
      activeLineRef.current.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }
  }, [currentTime]);

  if (!isLyricsOpen || !currentTrack) return null;

  const synced = activeLyrics?.syncedLyrics;
  const plain = activeLyrics?.plainLyrics || currentTrack.lyrics;

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="fixed inset-0 z-50 bg-black/80 backdrop-blur-2xl flex flex-col justify-between p-5 text-white"
      >
        {/* Header */}
        <div className="flex justify-between items-center max-w-lg mx-auto w-full pt-2">
          <div className="flex items-center gap-2">
            <Mic2 className="w-5 h-5 text-[#d0bcff]" />
            <h2 className="text-lg font-bold">Lyrics</h2>
          </div>
          <button
            onClick={closeLyrics}
            className="p-2 rounded-full glass-panel hover:bg-white/10 transition-colors"
            aria-label="Close"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Track brief banner */}
        <div className="max-w-lg mx-auto w-full my-2 p-3 rounded-2xl glass-panel flex items-center gap-3">
          <img src={currentTrack.thumbnail} alt={currentTrack.title} className="w-12 h-12 rounded-xl object-cover" />
          <div className="truncate">
            <p className="text-sm font-bold truncate text-white">{currentTrack.title}</p>
            <p className="text-xs text-[#cbc3d7] truncate">{currentTrack.artist}</p>
          </div>
        </div>

        {/* Lyrics Content Container */}
        <div className="flex-1 overflow-y-auto hide-scrollbar max-w-lg mx-auto w-full py-8 flex flex-col gap-6 text-center">
          {synced && synced.length > 0 ? (
            synced.map((line, idx) => {
              const nextTime = synced[idx + 1]?.time || 999999;
              const isActive = currentTime >= line.time && currentTime < nextTime;

              return (
                <p
                  key={idx}
                  ref={isActive ? activeLineRef : null}
                  onClick={() => seekTo(line.time)}
                  className={`text-xl sm:text-2xl font-bold cursor-pointer transition-all duration-300 ${
                    isActive
                      ? 'text-[#d0bcff] scale-105 filter drop-shadow-[0_0_15px_rgba(139,92,246,0.8)]'
                      : 'text-white/40 hover:text-white/80'
                  }`}
                >
                  {line.text}
                </p>
              );
            })
          ) : plain ? (
            <div className="flex flex-col gap-4 text-center">
              {plain.split('\n').map((line, idx) => (
                <p key={idx} className="text-lg sm:text-xl font-semibold text-white/80 leading-relaxed">
                  {line}
                </p>
              ))}
            </div>
          ) : (
            <div className="flex flex-col items-center justify-center my-auto text-[#958ea0] gap-2">
              <Music className="w-10 h-10 text-[#d0bcff]" />
              <p className="text-base font-semibold">Instrumental / No Lyrics Available</p>
              <p className="text-xs">Enjoy the soundscape on Nova Music</p>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="max-w-lg mx-auto w-full text-center pb-4">
          <p className="text-[11px] text-[#958ea0] flex items-center justify-center gap-1">
            <Sparkles className="w-3 h-3 text-[#d0bcff]" /> Powered by Nova Synced Lyrics Engine
          </p>
        </div>
      </motion.div>
    </AnimatePresence>
  );
};
