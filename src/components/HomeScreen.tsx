import React, { useMemo, useState, useEffect, useRef } from 'react';
import { useMusicPlayer } from '../context/MusicPlayerContext';
import { fetchHomeFeed, HomeFeedData } from '../services/innertube';
import {
  Play,
  Pause,
  MoreVertical,
  ChevronLeft,
  ChevronRight,
  Search,
  Heart,
  Plus,
  Radio,
  Sparkles,
  Flame,
  Music2,
  Disc3,
  Mic2,
  TrendingUp,
  Zap,
  Layers,
} from 'lucide-react';
import { Track } from '../types';

export const HomeScreen: React.FC = () => {
  const {
    playTrack,
    setScreen,
    currentTrack,
    isPlaying,
    user,
    history,
    likedTrackIds,
    toggleLike,
    openAddToPlaylist,
  } = useMusicPlayer();

  const [feedData, setFeedData] = useState<HomeFeedData>({
    quickPicks: [],
    trending: [],
    newReleases: [],
    moodTracks: [],
  });
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [activeMood, setActiveMood] = useState<string | null>(null);
  const [activeMenuTrackId, setActiveMenuTrackId] = useState<string | null>(null);

  const listenAgainRef = useRef<HTMLDivElement>(null);
  const quickPicksRef = useRef<HTMLDivElement>(null);
  const trendingRef = useRef<HTMLDivElement>(null);
  const similarRef = useRef<HTMLDivElement>(null);
  const newReleasesRef = useRef<HTMLDivElement>(null);
  const videosRef = useRef<HTMLDivElement>(null);

  // Derive most recent artist from history for "Similar to [Artist]" section
  const seedArtist = useMemo(() => {
    if (history && history.length > 0) {
      for (const t of history) {
        if (t.artist && t.artist !== 'Various Artists' && t.artist !== 'Unknown') {
          return t.artist;
        }
      }
    }
    return undefined;
  }, [history]);

  useEffect(() => {
    let isMounted = true;
    setIsLoading(true);

    fetchHomeFeed(activeMood || undefined, seedArtist)
      .then((data) => {
        if (isMounted) {
          setFeedData(data);
          setIsLoading(false);
        }
      })
      .catch(() => {
        if (isMounted) setIsLoading(false);
      });

    return () => {
      isMounted = false;
    };
  }, [activeMood, seedArtist]);

  const moods = ['Energize', 'Feel good', 'Relax', 'Workout', 'Commute', 'Focus', 'Party'];

  // Listen Again tracks: ONLY real user listening history
  const listenAgainTracks = useMemo(() => {
    const isPlayable = (t: Track) => Boolean((t.videoId && t.videoId.trim().length > 0) || (t.id && t.id.trim().length > 0));
    
    if (history && history.length > 0) {
      const seen = new Set<string>();
      const list: Track[] = [];
      for (const t of history) {
        const key = t.videoId || t.id;
        if (key && !seen.has(key) && isPlayable(t)) {
          seen.add(key);
          list.push(t);
        }
      }
      return list;
    }
    return [];
  }, [history]);

  // Video tracks derived from feed
  const videoTracks = useMemo(() => {
    const combined = [...feedData.newReleases, ...feedData.trending, ...feedData.quickPicks];
    const seen = new Set<string>();
    return combined
      .filter((t) => {
        const key = t.id || t.videoId;
        if (seen.has(key)) return false;
        seen.add(key);
        return true;
      })
      .slice(0, 8);
  }, [feedData]);

  // Featured Artists list
  const featuredArtists = useMemo(() => {
    const artistMap = new Map<string, string>();
    [...feedData.trending, ...feedData.quickPicks, ...feedData.newReleases].forEach((t) => {
      if (t.artist && t.artist !== 'Various Artists' && !artistMap.has(t.artist)) {
        artistMap.set(t.artist, t.thumbnail);
      }
    });
    return Array.from(artistMap.entries())
      .slice(0, 8)
      .map(([name, image]) => ({ name, image }));
  }, [feedData]);

  const scrollContainer = (ref: React.RefObject<HTMLDivElement | null>, direction: 'left' | 'right') => {
    if (ref.current) {
      const amount = direction === 'left' ? -380 : 380;
      ref.current.scrollBy({ left: amount, behavior: 'smooth' });
    }
  };

  const getGreeting = () => {
    const hour = new Date().getHours();
    if (hour < 12) return 'Good morning';
    if (hour < 18) return 'Good afternoon';
    return 'Good evening';
  };

  // Group quick picks into 4-item vertical columns (signature YouTube Music layout)
  const quickPickColumns = useMemo(() => {
    const items = feedData.quickPicks.slice(0, 16);
    const columns: Track[][] = [];
    for (let i = 0; i < items.length; i += 4) {
      columns.push(items.slice(i, i + 4));
    }
    return columns;
  }, [feedData.quickPicks]);

  return (
    <div className="w-full min-h-screen bg-[#0A0A0F] text-[#e1e2e4] pb-36 font-sans select-none">
      {/* 1. Nova Music Top Bar */}
      <header className="sticky top-0 z-40 bg-[#0A0A0F]/80 backdrop-blur-xl px-4 sm:px-6 h-16 flex items-center justify-between border-b border-white/5">
        {/* Left: Brand Logo & Title */}
        <div
          onClick={() => setScreen({ type: 'main', tab: 'home' })}
          className="flex items-center gap-2.5 cursor-pointer group"
        >
          <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-[#8B5CF6] to-[#A855F7] flex items-center justify-center shadow-[0_0_20px_rgba(139,92,246,0.5)] group-hover:scale-105 transition-transform">
            <Disc3 className="w-5 h-5 text-white animate-spin-slow" />
          </div>
          <div className="flex flex-col">
            <span className="font-extrabold text-lg tracking-tight text-transparent bg-clip-text bg-gradient-to-r from-[#d0bcff] via-[#ddb7ff] to-white">
              Nova Music
            </span>
          </div>
        </div>

        {/* Right: Search Pill & User Avatar */}
        <div className="flex items-center gap-3">
          <button
            onClick={() => setScreen({ type: 'main', tab: 'search' })}
            className="flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white/5 border border-white/10 text-xs text-[#958ea0] hover:text-white hover:border-[#8B5CF6]/50 hover:bg-white/10 transition-all cursor-pointer"
          >
            <Search className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">Search songs, artists...</span>
          </button>

          <button
            onClick={() => setScreen({ type: 'main', tab: 'profile' })}
            className="w-9 h-9 rounded-full overflow-hidden p-0.5 bg-gradient-to-tr from-[#8B5CF6] to-[#A855F7] shadow-[0_0_12px_rgba(139,92,246,0.4)] hover:scale-105 transition-transform cursor-pointer flex items-center justify-center"
            aria-label="Profile"
          >
            {user.avatar ? (
              <img
                src={user.avatar}
                alt={user.name}
                className="w-full h-full object-cover rounded-full"
                onError={(e) => {
                  (e.currentTarget as HTMLImageElement).style.display = 'none';
                }}
              />
            ) : (
              <div className="w-full h-full rounded-full bg-[#1e1b4b] flex items-center justify-center text-xs font-bold text-[#d0bcff]">
                {user.name.charAt(0).toUpperCase()}
              </div>
            )}
          </button>
        </div>
      </header>

      {/* Main Content Area */}
      <main className="px-4 sm:px-6 pt-6 flex flex-col gap-10 max-w-7xl mx-auto">
        {/* Header Greeting Banner */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#8B5CF6]/15 border border-[#8B5CF6]/30 text-xs font-semibold text-[#d0bcff] mb-2">
              <Sparkles className="w-3.5 h-3.5" />
              <span>Smart Mixes</span>
            </div>
            <h1 className="text-2xl sm:text-4xl font-extrabold text-white tracking-tight">
              {getGreeting()}, {user.name}
            </h1>
            <p className="text-sm text-[#958ea0] mt-1">
              Live algorithmic mixes, quick picks, and personalized recommendations.
            </p>
          </div>
        </div>

        {/* Mood & Activity Filters (YouTube Music Mood Pills) */}
        <div className="flex items-center gap-2 overflow-x-auto hide-scrollbar snap-x py-1">
          <button
            onClick={() => setActiveMood(null)}
            className={`snap-start shrink-0 px-4 py-2 rounded-full text-xs font-semibold transition-all active:scale-95 cursor-pointer ${
              activeMood === null
                ? 'btn-primary-gradient text-white glow-primary'
                : 'glass-panel text-[#e1e2e4] hover:text-white hover:border-[#8B5CF6]/40'
            }`}
          >
            All
          </button>
          {moods.map((mood) => {
            const isSelected = activeMood === mood;
            return (
              <button
                key={mood}
                onClick={() => setActiveMood(isSelected ? null : mood)}
                className={`snap-start shrink-0 px-4 py-2 rounded-full text-xs font-semibold transition-all active:scale-95 cursor-pointer ${
                  isSelected
                    ? 'btn-primary-gradient text-white glow-primary'
                    : 'glass-panel text-[#e1e2e4] hover:text-white hover:border-[#8B5CF6]/40'
                }`}
              >
                {mood}
              </button>
            );
          })}
        </div>

        {/* Section 0: Active Mood Specific Tracks (if mood selected) */}
        {activeMood && feedData.moodTracks.length > 0 && (
          <section className="flex flex-col gap-4 animate-fadeIn">
            <div className="flex items-end justify-between">
              <div>
                <div className="flex items-center gap-2 text-xs font-semibold text-[#8B5CF6] uppercase tracking-wider">
                  <Zap className="w-3.5 h-3.5 text-[#8B5CF6]" />
                  <span>Mood Mix</span>
                </div>
                <h2 className="text-xl sm:text-2xl font-bold text-white tracking-tight mt-0.5">
                  {activeMood} Vibes
                </h2>
              </div>

              <button
                onClick={() => {
                  if (feedData.moodTracks.length > 0) {
                    playTrack(feedData.moodTracks[0], feedData.moodTracks);
                  }
                }}
                className="px-4 py-1.5 rounded-full btn-primary-gradient text-xs font-semibold text-white glow-subtle hover:scale-105 active:scale-95 transition-all cursor-pointer"
              >
                Play Mood
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
              {feedData.moodTracks.map((track) => {
                const isCurrent = currentTrack?.id === track.id || currentTrack?.videoId === track.videoId;

                return (
                  <div
                    key={track.id || track.videoId}
                    onClick={() => playTrack(track, feedData.moodTracks)}
                    className={`flex items-center justify-between p-2.5 rounded-2xl glass-panel glass-panel-hover transition-all cursor-pointer group ${
                      isCurrent ? 'border-[#8B5CF6]/50 bg-[#8B5CF6]/10' : ''
                    }`}
                  >
                    <div className="flex items-center gap-3 min-w-0 flex-1">
                      <div className="w-12 h-12 rounded-xl overflow-hidden flex-shrink-0 relative bg-[#191c1e] shadow-md">
                        <img
                          src={track.thumbnail}
                          alt={track.title}
                          loading="lazy"
                          className="w-full h-full object-cover"
                          onError={(e) => {
                            (e.currentTarget as HTMLImageElement).src = 'https://images.unsplash.com/photo-1511671782779-c97d3d27a1d4?w=400';
                          }}
                        />
                        <div
                          className={`absolute inset-0 bg-black/40 flex items-center justify-center transition-opacity ${
                            isCurrent && isPlaying ? 'opacity-100' : 'opacity-0 group-hover:opacity-100'
                          }`}
                        >
                          <Play className="w-4 h-4 fill-white text-white ml-0.5" />
                        </div>
                      </div>

                      <div className="min-w-0 pr-2" dir="auto">
                        <p
                          className={`text-sm font-semibold truncate ${
                            isCurrent ? 'text-[#d0bcff]' : 'text-white group-hover:text-[#d0bcff]'
                          } transition-colors`}
                        >
                          {track.title}
                        </p>
                        <p className="text-xs text-[#958ea0] truncate mt-0.5">
                          {track.artist}
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center gap-1">
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          toggleLike(track.id);
                        }}
                        className={`p-2 rounded-full transition-colors ${
                          likedTrackIds.has(track.id)
                            ? 'text-[#8B5CF6]'
                            : 'text-[#958ea0] opacity-0 group-hover:opacity-100 hover:text-white'
                        }`}
                      >
                        <Heart className={`w-4 h-4 ${likedTrackIds.has(track.id) ? 'fill-current' : ''}`} />
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </section>
        )}

        {/* Section 1: Listen Again (استمع مجدداً - User Real History Only) */}
        <section className="flex flex-col gap-4">
          <div className="flex items-end justify-between">
            <div>
              <div className="flex items-center gap-2 text-xs font-semibold text-[#8B5CF6] uppercase tracking-wider">
                <Disc3 className="w-3.5 h-3.5" />
                <span>Jump Back In</span>
              </div>
              <h2 className="text-xl sm:text-2xl font-bold text-white tracking-tight mt-0.5">
                Listen Again
              </h2>
            </div>

            {listenAgainTracks.length > 0 && (
              <div className="flex items-center gap-2">
                <button
                  onClick={() => scrollContainer(listenAgainRef, 'left')}
                  className="w-8 h-8 rounded-full glass-panel flex items-center justify-center text-[#e1e2e4] hover:text-white hover:border-[#8B5CF6]/50 transition-colors cursor-pointer"
                  aria-label="Previous"
                >
                  <ChevronLeft className="w-4 h-4" />
                </button>
                <button
                  onClick={() => scrollContainer(listenAgainRef, 'right')}
                  className="w-8 h-8 rounded-full glass-panel flex items-center justify-center text-[#e1e2e4] hover:text-white hover:border-[#8B5CF6]/50 transition-colors cursor-pointer"
                  aria-label="Next"
                >
                  <ChevronRight className="w-4 h-4" />
                </button>
              </div>
            )}
          </div>

          {listenAgainTracks.length === 0 ? (
            <div className="w-full py-8 px-6 rounded-2xl glass-panel flex flex-col items-center justify-center text-center border border-white/5">
              <div className="w-12 h-12 rounded-full bg-[#8B5CF6]/10 flex items-center justify-center text-[#8B5CF6] mb-3">
                <Disc3 className="w-6 h-6" />
              </div>
              <p className="text-sm font-semibold text-white">No listening history yet</p>
              <p className="text-xs text-[#958ea0] mt-1 max-w-xs">
                Songs you play will appear here automatically for instant replay.
              </p>
            </div>
          ) : (
            <div
              ref={listenAgainRef}
              className="flex gap-4 overflow-x-auto hide-scrollbar pb-3 snap-x scroll-smooth"
            >
              {listenAgainTracks.map((track) => {
                const isCurrent = currentTrack?.id === track.id || currentTrack?.videoId === track.videoId;
                const isMenuOpen = activeMenuTrackId === track.id;

                return (
                  <div
                    key={track.id || track.videoId}
                    onClick={() => playTrack(track, listenAgainTracks)}
                    className={`min-w-[170px] sm:min-w-[190px] max-w-[190px] flex-shrink-0 snap-start rounded-2xl glass-panel glass-panel-hover p-2.5 flex flex-col group cursor-pointer relative transition-all duration-300 ${
                      isCurrent ? 'ring-2 ring-[#8B5CF6] shadow-[0_0_20px_rgba(139,92,246,0.3)]' : ''
                    }`}
                  >
                    <div className="relative aspect-square rounded-xl overflow-hidden bg-[#191c1e] mb-2.5 shadow-md">
                      <img
                        src={track.thumbnail}
                        alt={track.title}
                        loading="lazy"
                        className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                        onError={(e) => {
                          (e.currentTarget as HTMLImageElement).src = 'https://images.unsplash.com/photo-1511671782779-c97d3d27a1d4?w=400';
                        }}
                      />

                      <div
                        className={`absolute inset-0 bg-black/40 backdrop-blur-[2px] flex items-center justify-center transition-opacity ${
                          isCurrent && isPlaying ? 'opacity-100' : 'opacity-0 group-hover:opacity-100'
                        }`}
                      >
                        <div className="w-12 h-12 rounded-full btn-primary-gradient text-white flex items-center justify-center shadow-[0_0_20px_rgba(139,92,246,0.8)] hover:scale-110 active:scale-95 transition-transform">
                          {isCurrent && isPlaying ? (
                            <Pause className="w-5 h-5 fill-white" />
                          ) : (
                            <Play className="w-5 h-5 fill-white ml-0.5" />
                          )}
                        </div>
                      </div>

                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          setActiveMenuTrackId(isMenuOpen ? null : track.id);
                        }}
                        className="absolute top-2 right-2 p-1.5 rounded-full bg-black/50 text-white/90 opacity-0 group-hover:opacity-100 hover:bg-[#8B5CF6] hover:text-white transition-all cursor-pointer z-10"
                        aria-label="More options"
                      >
                        <MoreVertical className="w-3.5 h-3.5" />
                      </button>
                    </div>

                    <div dir="auto" className="flex flex-col px-1">
                      <h3
                        className={`text-sm font-semibold truncate leading-tight ${
                          isCurrent ? 'text-[#d0bcff]' : 'text-white group-hover:text-[#d0bcff]'
                        } transition-colors`}
                      >
                        {track.title}
                      </h3>
                      <p className="text-xs text-[#958ea0] truncate mt-1">
                        {track.artist}
                      </p>
                    </div>

                    {isMenuOpen && (
                      <div
                        onClick={(e) => e.stopPropagation()}
                        className="absolute right-2 top-12 z-50 w-48 bg-[#191c1e] border border-white/10 rounded-xl shadow-2xl py-1.5 text-xs text-white"
                      >
                        <button
                          onClick={() => {
                            toggleLike(track.id);
                            setActiveMenuTrackId(null);
                          }}
                          className="w-full px-3.5 py-2 text-left hover:bg-white/10 flex items-center gap-2.5"
                        >
                          <Heart
                            className={`w-4 h-4 ${
                              likedTrackIds.has(track.id) ? 'fill-[#8B5CF6] text-[#8B5CF6]' : ''
                            }`}
                          />
                          <span>{likedTrackIds.has(track.id) ? 'Remove from liked' : 'Add to liked songs'}</span>
                        </button>
                        <button
                          onClick={() => {
                            openAddToPlaylist(track);
                            setActiveMenuTrackId(null);
                          }}
                          className="w-full px-3.5 py-2 text-left hover:bg-white/10 flex items-center gap-2.5"
                        >
                          <Plus className="w-4 h-4" />
                          <span>Add to playlist</span>
                        </button>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </section>

        {/* Section 2: Quick Picks (اختيارات سريعة - Signature YouTube Music 4-row Column Layout) */}
        {feedData.quickPicks.length > 0 && (
          <section className="flex flex-col gap-4">
            <div className="flex items-end justify-between">
              <div>
                <div className="flex items-center gap-2 text-xs font-semibold text-[#8B5CF6] uppercase tracking-wider">
                  <Flame className="w-3.5 h-3.5 text-[#8B5CF6]" />
                  <span>Start a radio</span>
                </div>
                <h2 className="text-xl sm:text-2xl font-bold text-white tracking-tight mt-0.5">
                  Quick Picks
                </h2>
              </div>

              <div className="flex items-center gap-2">
                <button
                  onClick={() => scrollContainer(quickPicksRef, 'left')}
                  className="w-8 h-8 rounded-full glass-panel flex items-center justify-center text-[#e1e2e4] hover:text-white hover:border-[#8B5CF6]/50 transition-colors cursor-pointer"
                  aria-label="Previous"
                >
                  <ChevronLeft className="w-4 h-4" />
                </button>
                <button
                  onClick={() => scrollContainer(quickPicksRef, 'right')}
                  className="w-8 h-8 rounded-full glass-panel flex items-center justify-center text-[#e1e2e4] hover:text-white hover:border-[#8B5CF6]/50 transition-colors cursor-pointer"
                  aria-label="Next"
                >
                  <ChevronRight className="w-4 h-4" />
                </button>
              </div>
            </div>

            {/* YouTube Music 4-row vertical swipe columns */}
            <div
              ref={quickPicksRef}
              className="flex gap-4 overflow-x-auto hide-scrollbar pb-3 snap-x scroll-smooth"
            >
              {quickPickColumns.map((col, colIdx) => (
                <div
                  key={colIdx}
                  className="min-w-[280px] sm:min-w-[340px] flex-shrink-0 snap-start flex flex-col gap-2"
                >
                  {col.map((track) => {
                    const isCurrent = currentTrack?.id === track.id || currentTrack?.videoId === track.videoId;

                    return (
                      <div
                        key={track.id || track.videoId}
                        onClick={() => playTrack(track, feedData.quickPicks)}
                        className={`flex items-center justify-between p-2 rounded-2xl glass-panel glass-panel-hover transition-all cursor-pointer group ${
                          isCurrent ? 'border-[#8B5CF6]/50 bg-[#8B5CF6]/15 shadow-[0_0_15px_rgba(139,92,246,0.2)]' : ''
                        }`}
                      >
                        <div className="flex items-center gap-3 min-w-0 flex-1">
                          <div className="w-12 h-12 rounded-xl overflow-hidden flex-shrink-0 relative bg-[#191c1e] shadow-md">
                            <img
                              src={track.thumbnail}
                              alt={track.title}
                              loading="lazy"
                              className="w-full h-full object-cover"
                              onError={(e) => {
                                (e.currentTarget as HTMLImageElement).src = 'https://images.unsplash.com/photo-1511671782779-c97d3d27a1d4?w=400';
                              }}
                            />
                            <div
                              className={`absolute inset-0 bg-black/40 flex items-center justify-center transition-opacity ${
                                isCurrent && isPlaying ? 'opacity-100' : 'opacity-0 group-hover:opacity-100'
                              }`}
                            >
                              <Play className="w-4 h-4 fill-white text-white ml-0.5" />
                            </div>
                          </div>

                          <div className="min-w-0 pr-2" dir="auto">
                            <p
                              className={`text-sm font-semibold truncate ${
                                isCurrent ? 'text-[#d0bcff]' : 'text-white group-hover:text-[#d0bcff]'
                              } transition-colors`}
                            >
                              {track.title}
                            </p>
                            <p className="text-xs text-[#958ea0] truncate mt-0.5">
                              {track.artist}
                            </p>
                          </div>
                        </div>

                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            toggleLike(track.id);
                          }}
                          className={`p-2 rounded-full transition-colors ${
                            likedTrackIds.has(track.id)
                              ? 'text-[#8B5CF6]'
                              : 'text-[#958ea0] opacity-0 group-hover:opacity-100 hover:text-white'
                          }`}
                        >
                          <Heart className={`w-4 h-4 ${likedTrackIds.has(track.id) ? 'fill-current' : ''}`} />
                        </button>
                      </div>
                    );
                  })}
                </div>
              ))}
            </div>
          </section>
        )}

        {/* Section 3: Similar to [Last Artist] (خوارزمية يوتيوب ميوزك بناءً على فنانك المفضل) */}
        {feedData.similarToArtist && feedData.similarToArtist.tracks.length > 0 && (
          <section className="flex flex-col gap-4 animate-fadeIn">
            <div className="flex items-end justify-between">
              <div>
                <div className="flex items-center gap-2 text-xs font-semibold text-[#8B5CF6] uppercase tracking-wider">
                  <Radio className="w-3.5 h-3.5 text-[#8B5CF6]" />
                  <span>Personalized Station</span>
                </div>
                <h2 className="text-xl sm:text-2xl font-bold text-white tracking-tight mt-0.5">
                  Similar to {feedData.similarToArtist.artist}
                </h2>
              </div>

              <div className="flex items-center gap-2">
                <button
                  onClick={() => scrollContainer(similarRef, 'left')}
                  className="w-8 h-8 rounded-full glass-panel flex items-center justify-center text-[#e1e2e4] hover:text-white hover:border-[#8B5CF6]/50 transition-colors cursor-pointer"
                  aria-label="Previous"
                >
                  <ChevronLeft className="w-4 h-4" />
                </button>
                <button
                  onClick={() => scrollContainer(similarRef, 'right')}
                  className="w-8 h-8 rounded-full glass-panel flex items-center justify-center text-[#e1e2e4] hover:text-white hover:border-[#8B5CF6]/50 transition-colors cursor-pointer"
                  aria-label="Next"
                >
                  <ChevronRight className="w-4 h-4" />
                </button>
              </div>
            </div>

            <div
              ref={similarRef}
              className="flex gap-4 overflow-x-auto hide-scrollbar pb-3 snap-x scroll-smooth"
            >
              {feedData.similarToArtist.tracks.map((track) => {
                const isCurrent = currentTrack?.id === track.id || currentTrack?.videoId === track.videoId;

                return (
                  <div
                    key={track.id || track.videoId}
                    onClick={() => playTrack(track, feedData.similarToArtist!.tracks)}
                    className={`min-w-[170px] sm:min-w-[190px] max-w-[190px] flex-shrink-0 snap-start rounded-2xl glass-panel glass-panel-hover p-2.5 flex flex-col group cursor-pointer relative transition-all duration-300 ${
                      isCurrent ? 'ring-2 ring-[#8B5CF6] shadow-[0_0_20px_rgba(139,92,246,0.3)]' : ''
                    }`}
                  >
                    <div className="relative aspect-square rounded-xl overflow-hidden bg-[#191c1e] mb-2.5 shadow-md">
                      <img
                        src={track.thumbnail}
                        alt={track.title}
                        loading="lazy"
                        className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                      />
                      <div
                        className={`absolute inset-0 bg-black/40 flex items-center justify-center transition-opacity ${
                          isCurrent && isPlaying ? 'opacity-100' : 'opacity-0 group-hover:opacity-100'
                        }`}
                      >
                        <div className="w-12 h-12 rounded-full btn-primary-gradient text-white flex items-center justify-center shadow-[0_0_20px_rgba(139,92,246,0.8)] hover:scale-110 active:scale-95 transition-transform">
                          <Play className="w-5 h-5 fill-white ml-0.5" />
                        </div>
                      </div>
                    </div>

                    <div dir="auto" className="flex flex-col px-1">
                      <h3
                        className={`text-sm font-semibold truncate leading-tight ${
                          isCurrent ? 'text-[#d0bcff]' : 'text-white group-hover:text-[#d0bcff]'
                        } transition-colors`}
                      >
                        {track.title}
                      </h3>
                      <p className="text-xs text-[#958ea0] truncate mt-1">
                        {track.artist}
                      </p>
                    </div>
                  </div>
                );
              })}
            </div>
          </section>
        )}

        {/* Section 4: Trending Hits in Egypt (الأكثر استماعاً ورواجاً) */}
        {feedData.trending.length > 0 && (
          <section className="flex flex-col gap-4">
            <div className="flex items-end justify-between">
              <div>
                <div className="flex items-center gap-2 text-xs font-semibold text-[#8B5CF6] uppercase tracking-wider">
                  <TrendingUp className="w-3.5 h-3.5 text-[#8B5CF6]" />
                  <span>Live Charts</span>
                </div>
                <h2 className="text-xl sm:text-2xl font-bold text-white tracking-tight mt-0.5">
                  Trending in Egypt
                </h2>
              </div>

              <div className="flex items-center gap-2">
                <button
                  onClick={() => scrollContainer(trendingRef, 'left')}
                  className="w-8 h-8 rounded-full glass-panel flex items-center justify-center text-[#e1e2e4] hover:text-white hover:border-[#8B5CF6]/50 transition-colors cursor-pointer"
                  aria-label="Previous"
                >
                  <ChevronLeft className="w-4 h-4" />
                </button>
                <button
                  onClick={() => scrollContainer(trendingRef, 'right')}
                  className="w-8 h-8 rounded-full glass-panel flex items-center justify-center text-[#e1e2e4] hover:text-white hover:border-[#8B5CF6]/50 transition-colors cursor-pointer"
                  aria-label="Next"
                >
                  <ChevronRight className="w-4 h-4" />
                </button>
              </div>
            </div>

            <div
              ref={trendingRef}
              className="flex gap-4 overflow-x-auto hide-scrollbar pb-3 snap-x scroll-smooth"
            >
              {feedData.trending.map((track, idx) => {
                const isCurrent = currentTrack?.id === track.id || currentTrack?.videoId === track.videoId;

                return (
                  <div
                    key={track.id || track.videoId}
                    onClick={() => playTrack(track, feedData.trending)}
                    className={`min-w-[170px] sm:min-w-[190px] max-w-[190px] flex-shrink-0 snap-start rounded-2xl glass-panel glass-panel-hover p-2.5 flex flex-col group cursor-pointer relative transition-all duration-300 ${
                      isCurrent ? 'ring-2 ring-[#8B5CF6] shadow-[0_0_20px_rgba(139,92,246,0.3)]' : ''
                    }`}
                  >
                    <div className="relative aspect-square rounded-xl overflow-hidden bg-[#191c1e] mb-2.5 shadow-md">
                      <img
                        src={track.thumbnail}
                        alt={track.title}
                        loading="lazy"
                        className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                      />

                      {/* Rank Badge */}
                      <div className="absolute top-2 left-2 px-2 py-0.5 rounded-md bg-black/70 backdrop-blur-sm text-[11px] font-bold text-white border border-white/10">
                        #{idx + 1}
                      </div>

                      <div
                        className={`absolute inset-0 bg-black/40 flex items-center justify-center transition-opacity ${
                          isCurrent && isPlaying ? 'opacity-100' : 'opacity-0 group-hover:opacity-100'
                        }`}
                      >
                        <div className="w-12 h-12 rounded-full btn-primary-gradient text-white flex items-center justify-center shadow-[0_0_20px_rgba(139,92,246,0.8)] hover:scale-110 active:scale-95 transition-transform">
                          <Play className="w-5 h-5 fill-white ml-0.5" />
                        </div>
                      </div>
                    </div>

                    <div dir="auto" className="flex flex-col px-1">
                      <h3
                        className={`text-sm font-semibold truncate leading-tight ${
                          isCurrent ? 'text-[#d0bcff]' : 'text-white group-hover:text-[#d0bcff]'
                        } transition-colors`}
                      >
                        {track.title}
                      </h3>
                      <p className="text-xs text-[#958ea0] truncate mt-1">
                        {track.artist}
                      </p>
                    </div>
                  </div>
                );
              })}
            </div>
          </section>
        )}

        {/* Section 5: New Releases (أحدث الإصدارات) */}
        {feedData.newReleases.length > 0 && (
          <section className="flex flex-col gap-4">
            <div className="flex items-end justify-between">
              <div>
                <div className="flex items-center gap-2 text-xs font-semibold text-[#8B5CF6] uppercase tracking-wider">
                  <Layers className="w-3.5 h-3.5 text-[#8B5CF6]" />
                  <span>Fresh Tracks</span>
                </div>
                <h2 className="text-xl sm:text-2xl font-bold text-white tracking-tight mt-0.5">
                  New Releases
                </h2>
              </div>

              <div className="flex items-center gap-2">
                <button
                  onClick={() => scrollContainer(newReleasesRef, 'left')}
                  className="w-8 h-8 rounded-full glass-panel flex items-center justify-center text-[#e1e2e4] hover:text-white hover:border-[#8B5CF6]/50 transition-colors cursor-pointer"
                  aria-label="Previous"
                >
                  <ChevronLeft className="w-4 h-4" />
                </button>
                <button
                  onClick={() => scrollContainer(newReleasesRef, 'right')}
                  className="w-8 h-8 rounded-full glass-panel flex items-center justify-center text-[#e1e2e4] hover:text-white hover:border-[#8B5CF6]/50 transition-colors cursor-pointer"
                  aria-label="Next"
                >
                  <ChevronRight className="w-4 h-4" />
                </button>
              </div>
            </div>

            <div
              ref={newReleasesRef}
              className="flex gap-4 overflow-x-auto hide-scrollbar pb-3 snap-x scroll-smooth"
            >
              {feedData.newReleases.map((track) => {
                const isCurrent = currentTrack?.id === track.id || currentTrack?.videoId === track.videoId;

                return (
                  <div
                    key={track.id || track.videoId}
                    onClick={() => playTrack(track, feedData.newReleases)}
                    className={`min-w-[170px] sm:min-w-[190px] max-w-[190px] flex-shrink-0 snap-start rounded-2xl glass-panel glass-panel-hover p-2.5 flex flex-col group cursor-pointer relative transition-all duration-300 ${
                      isCurrent ? 'ring-2 ring-[#8B5CF6] shadow-[0_0_20px_rgba(139,92,246,0.3)]' : ''
                    }`}
                  >
                    <div className="relative aspect-square rounded-xl overflow-hidden bg-[#191c1e] mb-2.5 shadow-md">
                      <img
                        src={track.thumbnail}
                        alt={track.title}
                        loading="lazy"
                        className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                      />
                      <div
                        className={`absolute inset-0 bg-black/40 flex items-center justify-center transition-opacity ${
                          isCurrent && isPlaying ? 'opacity-100' : 'opacity-0 group-hover:opacity-100'
                        }`}
                      >
                        <div className="w-12 h-12 rounded-full btn-primary-gradient text-white flex items-center justify-center shadow-[0_0_20px_rgba(139,92,246,0.8)] hover:scale-110 active:scale-95 transition-transform">
                          <Play className="w-5 h-5 fill-white ml-0.5" />
                        </div>
                      </div>
                    </div>

                    <div dir="auto" className="flex flex-col px-1">
                      <h3
                        className={`text-sm font-semibold truncate leading-tight ${
                          isCurrent ? 'text-[#d0bcff]' : 'text-white group-hover:text-[#d0bcff]'
                        } transition-colors`}
                      >
                        {track.title}
                      </h3>
                      <p className="text-xs text-[#958ea0] truncate mt-1">
                        {track.artist}
                      </p>
                    </div>
                  </div>
                );
              })}
            </div>
          </section>
        )}

        {/* Section 6: Music Videos & Visualizers */}
        <section className="flex flex-col gap-4">
          <div className="flex items-end justify-between">
            <div>
              <div className="flex items-center gap-2 text-xs font-semibold text-[#8B5CF6] uppercase tracking-wider">
                <Music2 className="w-3.5 h-3.5" />
                <span>Visual Experience</span>
              </div>
              <h2 className="text-xl sm:text-2xl font-bold text-white tracking-tight mt-0.5">
                Music Videos & Premieres
              </h2>
            </div>

            <div className="flex items-center gap-2">
              <button
                onClick={() => scrollContainer(videosRef, 'left')}
                className="w-8 h-8 rounded-full glass-panel flex items-center justify-center text-[#e1e2e4] hover:text-white hover:border-[#8B5CF6]/50 transition-colors cursor-pointer"
                aria-label="Previous"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
              <button
                onClick={() => scrollContainer(videosRef, 'right')}
                className="w-8 h-8 rounded-full glass-panel flex items-center justify-center text-[#e1e2e4] hover:text-white hover:border-[#8B5CF6]/50 transition-colors cursor-pointer"
                aria-label="Next"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </div>

          <div
            ref={videosRef}
            className="flex gap-4 overflow-x-auto hide-scrollbar pb-3 snap-x scroll-smooth"
          >
            {videoTracks.map((track, idx) => {
              const isCurrent = currentTrack?.id === track.id || currentTrack?.videoId === track.videoId;

              return (
                <div
                  key={track.id || track.videoId || idx}
                  onClick={() => playTrack(track, videoTracks)}
                  className="min-w-[260px] sm:min-w-[310px] max-w-[310px] flex-shrink-0 snap-start rounded-2xl glass-panel glass-panel-hover p-2.5 flex flex-col group cursor-pointer relative"
                >
                  <div className="relative aspect-video rounded-xl overflow-hidden bg-[#191c1e] mb-2.5 shadow-md">
                    <img
                      src={track.thumbnail}
                      alt={track.title}
                      loading="lazy"
                      className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                    />

                    <div
                      className={`absolute inset-0 bg-black/40 flex items-center justify-center transition-opacity ${
                        isCurrent && isPlaying ? 'opacity-100' : 'opacity-0 group-hover:opacity-100'
                      }`}
                    >
                      <div className="w-12 h-12 rounded-full btn-primary-gradient text-white flex items-center justify-center shadow-[0_0_20px_rgba(139,92,246,0.8)] hover:scale-110 transition-transform">
                        <Play className="w-5 h-5 fill-white ml-0.5" />
                      </div>
                    </div>

                    <div className="absolute bottom-2 right-2 px-2 py-0.5 rounded bg-black/70 backdrop-blur-sm text-[10px] font-semibold text-white">
                      HD VIDEO
                    </div>
                  </div>

                  <div dir="auto" className="flex flex-col px-1">
                    <h3
                      className={`text-sm font-semibold truncate leading-tight ${
                        isCurrent ? 'text-[#d0bcff]' : 'text-white group-hover:text-[#d0bcff]'
                      } transition-colors`}
                    >
                      {track.title}
                    </h3>
                    <p className="text-xs text-[#958ea0] truncate mt-1">
                      {track.artist}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
        </section>

        {/* Section 7: Popular Artists */}
        {featuredArtists.length > 0 && (
          <section className="flex flex-col gap-4">
            <div>
              <div className="flex items-center gap-2 text-xs font-semibold text-[#8B5CF6] uppercase tracking-wider">
                <Mic2 className="w-3.5 h-3.5" />
                <span>Discover</span>
              </div>
              <h2 className="text-xl sm:text-2xl font-bold text-white tracking-tight mt-0.5">
                Popular Artists
              </h2>
            </div>

            <div className="flex gap-4 overflow-x-auto hide-scrollbar pb-3 snap-x">
              {featuredArtists.map((artist) => (
                <div
                  key={artist.name}
                  onClick={() => setScreen({ type: 'artist', artistId: `artist-dyn-${encodeURIComponent(artist.name)}` })}
                  className="min-w-[110px] sm:min-w-[130px] flex-shrink-0 snap-start flex flex-col items-center text-center group cursor-pointer"
                >
                  <div className="w-24 h-24 sm:w-28 sm:h-28 rounded-full overflow-hidden p-1 bg-gradient-to-tr from-[#8B5CF6]/30 to-[#A855F7]/30 group-hover:from-[#8B5CF6] group-hover:to-[#A855F7] transition-all shadow-md group-hover:shadow-[0_0_20px_rgba(139,92,246,0.4)] mb-2">
                    <img
                      src={artist.image}
                      alt={artist.name}
                      loading="lazy"
                      className="w-full h-full object-cover rounded-full group-hover:scale-105 transition-transform duration-300"
                    />
                  </div>
                  <span className="text-xs font-semibold text-white group-hover:text-[#d0bcff] transition-colors truncate max-w-full">
                    {artist.name}
                  </span>
                  <span className="text-[10px] text-[#958ea0]">Artist</span>
                </div>
              ))}
            </div>
          </section>
        )}
      </main>
    </div>
  );
};


