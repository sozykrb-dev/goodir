import React, { createContext, useContext, useState, useEffect, useRef, useCallback } from 'react';
import { Track, Playlist, UserProfile, ScreenState } from '../types';
import { PRESET_TRACKS, PLAYLISTS, INITIAL_USER } from '../data/mockData';
import { fetchLyrics, fetchRelatedTracks, fetchRadioNextQueue, clearAllAppCaches } from '../services/innertube';

/**
 * Safe JSON stringify helper preventing circular reference and DOM / React Fiber node errors
 */
function safeJsonStringify(obj: any): string {
  const seen = new WeakSet();
  try {
    return JSON.stringify(obj, (key, value) => {
      if (typeof value === 'object' && value !== null) {
        if (
          value instanceof Element ||
          value instanceof Event ||
          'nodeType' in value ||
          '_reactName' in value ||
          '__reactFiber' in value ||
          seen.has(value)
        ) {
          return undefined;
        }
        seen.add(value);
      }
      return value;
    });
  } catch (e) {
    return '[]';
  }
}

function cleanTrack(t: any): Track {
  if (!t || typeof t !== 'object') {
    return {
      id: String(t || Math.random()),
      title: 'Unknown Song',
      artist: 'Various Artists',
      duration: 180,
      thumbnail: 'https://i.ytimg.com/vi/W-cMhZcR_iE/hqdefault.jpg',
    };
  }
  return {
    id: String(t.id || t.videoId || `${Date.now()}`),
    videoId: t.videoId ? String(t.videoId) : undefined,
    title: String(t.title || 'Unknown Song'),
    artist: String(t.artist || 'Various Artists'),
    artistId: t.artistId ? String(t.artistId) : undefined,
    album: t.album ? String(t.album) : undefined,
    albumId: t.albumId ? String(t.albumId) : undefined,
    duration: typeof t.duration === 'number' && !isNaN(t.duration) ? t.duration : 180,
    durationFormatted: t.durationFormatted ? String(t.durationFormatted) : undefined,
    thumbnail: String(t.thumbnail || 'https://i.ytimg.com/vi/W-cMhZcR_iE/hqdefault.jpg'),
    audioUrl: t.audioUrl ? String(t.audioUrl) : undefined,
    source: t.source ? String(t.source) : undefined,
    lyrics: typeof t.lyrics === 'string' ? t.lyrics : undefined,
  };
}

function cleanUserProfile(u: any): UserProfile {
  return {
    name: String(u?.name || 'Guest User'),
    email: String(u?.email || 'guest@novamusic.app'),
    avatar: String(u?.avatar || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=300'),
    isLoggedIn: Boolean(u?.isLoggedIn),
    authProvider: u?.authProvider || (u?.isLoggedIn ? 'google' : 'guest'),
    isPremium: Boolean(u?.isPremium ?? true),
    highQualityAudio: Boolean(u?.highQualityAudio ?? true),
    pushNotifications: Boolean(u?.pushNotifications ?? true),
    theme: u?.theme === 'neon' || u?.theme === 'midnight' ? u.theme : 'dark',
    language: u?.language === 'ar' ? 'ar' : 'en',
  };
}

function cleanPlaylist(pl: any): Playlist {
  return {
    id: String(pl.id || `playlist-${Date.now()}`),
    title: String(pl.title || 'Custom Playlist'),
    description: pl.description ? String(pl.description) : undefined,
    curator: String(pl.curator || 'User'),
    curatorAvatar: pl.curatorAvatar ? String(pl.curatorAvatar) : undefined,
    coverImage: String(pl.coverImage || 'https://i.ytimg.com/vi/W-cMhZcR_iE/hqdefault.jpg'),
    tracks: Array.isArray(pl.tracks) ? pl.tracks.map(cleanTrack) : [],
    trackCount: typeof pl.trackCount === 'number' ? pl.trackCount : (Array.isArray(pl.tracks) ? pl.tracks.length : 0),
    durationFormatted: pl.durationFormatted ? String(pl.durationFormatted) : '0 min',
    isCustom: Boolean(pl.isCustom),
  };
}

interface MusicPlayerContextType {
  currentTrack: Track | null;
  isPlaying: boolean;
  currentTime: number;
  duration: number;
  volume: number;
  isMuted: boolean;
  isShuffle: boolean;
  repeatMode: 'off' | 'all' | 'one';
  queue: Track[];
  queueIndex: number;
  likedTrackIds: Set<string>;
  downloadedTrackIds: Set<string>;
  cachedTracks: Track[];
  history: Track[];
  customPlaylists: Playlist[];
  user: UserProfile;
  screen: ScreenState;
  currentScreen: ScreenState;
  isNowPlayingOpen: boolean;
  isLyricsOpen: boolean;
  isAddToPlaylistOpen: boolean;
  trackToAddToPlaylist: Track | null;
  activeLyrics: { plainLyrics?: string; syncedLyrics?: { time: number; text: string }[] } | null;
  isLoadingAudio: boolean;

  // Actions
  playTrack: (track: Track, playlistQueue?: Track[]) => void;
  togglePlay: () => void;
  replayTrack: () => void;
  seekTo: (seconds: number) => void;
  nextTrack: () => void;
  prevTrack: () => void;
  toggleLike: (trackId: string) => void;
  downloadTrack: (track: Track) => void;
  removeDownloadedTrack: (trackId: string) => void;
  clearCache: () => void;
  toggleShuffle: () => void;
  toggleRepeat: () => void;
  setVolume: (vol: number) => void;
  toggleMute: () => void;
  setScreen: (screen: ScreenState) => void;
  openNowPlaying: () => void;
  closeNowPlaying: () => void;
  openLyrics: () => void;
  closeLyrics: () => void;
  openAddToPlaylist: (track?: Track) => void;
  closeAddToPlaylist: () => void;
  createPlaylist: (title: string, description?: string) => Playlist;
  addTrackToPlaylist: (playlistId: string, track: Track) => void;
  removeTrackFromPlaylist: (playlistId: string, trackId: string) => void;
  updateUser: (profile: Partial<UserProfile>) => void;
}

const MusicPlayerContext = createContext<MusicPlayerContextType | null>(null);

declare global {
  interface Window {
    YT: any;
    onYouTubeIframeAPIReady: () => void;
  }
}

export const MusicPlayerProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [currentTrack, setCurrentTrack] = useState<Track | null>(null);
  const [isPlaying, setIsPlaying] = useState<boolean>(false);
  const [currentTime, setCurrentTime] = useState<number>(0);
  const [duration, setDuration] = useState<number>(0);
  const [volume, setVolumeState] = useState<number>(0.85);
  const [isMuted, setIsMuted] = useState<boolean>(false);
  const [isShuffle, setIsShuffle] = useState<boolean>(false);
  const [repeatMode, setRepeatMode] = useState<'off' | 'all' | 'one'>('all');
  const [queue, setQueue] = useState<Track[]>([]);
  const [queueIndex, setQueueIndex] = useState<number>(0);
  const [likedTrackIds, setLikedTrackIds] = useState<Set<string>>(() => {
    try {
      const saved = localStorage.getItem('nova_liked_tracks');
      return saved ? new Set(JSON.parse(saved)) : new Set();
    } catch {
      return new Set();
    }
  });

  const [downloadedTrackIds, setDownloadedTrackIds] = useState<Set<string>>(() => {
    try {
      const saved = localStorage.getItem('nova_downloaded_track_ids');
      return saved ? new Set(JSON.parse(saved)) : new Set(['track-1', 'track-2', 'track-3', 'track-4']);
    } catch {
      return new Set(['track-1', 'track-2', 'track-3', 'track-4']);
    }
  });

  const [cachedTracks, setCachedTracks] = useState<Track[]>(() => {
    try {
      const saved = localStorage.getItem('nova_cached_tracks');
      return saved ? (JSON.parse(saved) as any[]).map(cleanTrack) : PRESET_TRACKS.slice(0, 4);
    } catch {
      return PRESET_TRACKS.slice(0, 4);
    }
  });

  const [history, setHistory] = useState<Track[]>(() => {
    try {
      const saved = localStorage.getItem('nova_listening_history');
      return saved
        ? (JSON.parse(saved) as any[]).map(cleanTrack)
        : [PRESET_TRACKS[0], PRESET_TRACKS[7], PRESET_TRACKS[8], PRESET_TRACKS[9]];
    } catch {
      return [PRESET_TRACKS[0], PRESET_TRACKS[7], PRESET_TRACKS[8], PRESET_TRACKS[9]];
    }
  });

  const [customPlaylists, setCustomPlaylists] = useState<Playlist[]>(() => {
    try {
      const saved = localStorage.getItem('nova_custom_playlists');
      return saved ? (JSON.parse(saved) as any[]).map(cleanPlaylist) : [];
    } catch {
      return [];
    }
  });

  const [user, setUser] = useState<UserProfile>(() => {
    try {
      const saved = localStorage.getItem('nova_user_profile');
      return saved ? cleanUserProfile(JSON.parse(saved)) : INITIAL_USER;
    } catch {
      return INITIAL_USER;
    }
  });

  const [screen, setScreen] = useState<ScreenState>({ type: 'main', tab: 'home' });
  const [isNowPlayingOpen, setIsNowPlayingOpen] = useState<boolean>(false);
  const [isLyricsOpen, setIsLyricsOpen] = useState<boolean>(false);
  const [isAddToPlaylistOpen, setIsAddToPlaylistOpen] = useState<boolean>(false);
  const [trackToAddToPlaylist, setTrackToAddToPlaylist] = useState<Track | null>(null);
  const [activeLyrics, setActiveLyrics] = useState<{ plainLyrics?: string; syncedLyrics?: { time: number; text: string }[] } | null>(null);
  const [isLoadingAudio, setIsLoadingAudio] = useState<boolean>(false);

  // Hidden YouTube Player reference and synthetic fallback
  const ytPlayerRef = useRef<any>(null);
  const ytReadyRef = useRef<boolean>(false);
  const syntheticTimerRef = useRef<NodeJS.Timeout | null>(null);
  const progressIntervalRef = useRef<NodeJS.Timeout | null>(null);

  // Save liked songs, downloaded tracks, history & custom playlists to localStorage safely
  useEffect(() => {
    try {
      localStorage.setItem('nova_liked_tracks', safeJsonStringify(Array.from(likedTrackIds)));
    } catch (e) {}
  }, [likedTrackIds]);

  useEffect(() => {
    try {
      localStorage.setItem('nova_downloaded_track_ids', safeJsonStringify(Array.from(downloadedTrackIds)));
    } catch (e) {}
  }, [downloadedTrackIds]);

  useEffect(() => {
    try {
      localStorage.setItem('nova_cached_tracks', safeJsonStringify(cachedTracks));
    } catch (e) {}
  }, [cachedTracks]);

  useEffect(() => {
    try {
      localStorage.setItem('nova_listening_history', safeJsonStringify(history));
    } catch (e) {}
  }, [history]);

  useEffect(() => {
    try {
      localStorage.setItem('nova_custom_playlists', safeJsonStringify(customPlaylists));
    } catch (e) {}
  }, [customPlaylists]);

  useEffect(() => {
    try {
      localStorage.setItem('nova_user_profile', safeJsonStringify(user));
    } catch (e) {}
  }, [user]);

  const pendingVideoIdRef = useRef<string | null>(null);

  // Load YouTube IFrame API script once with auto DOM container mounting
  useEffect(() => {
    function ensureContainer() {
      let el = document.getElementById('hidden-youtube-player');
      if (!el) {
        el = document.createElement('div');
        el.id = 'hidden-youtube-player';
        el.style.position = 'fixed';
        el.style.bottom = '-9999px';
        el.style.right = '-9999px';
        el.style.width = '1px';
        el.style.height = '1px';
        el.style.opacity = '0';
        el.style.pointerEvents = 'none';
        document.body.appendChild(el);
      }
      return el;
    }

    function initPlayer() {
      ensureContainer();
      if (window.YT && window.YT.Player && !ytPlayerRef.current) {
        try {
          ytPlayerRef.current = new window.YT.Player('hidden-youtube-player', {
            height: '160',
            width: '160',
            playerVars: {
              autoplay: 1,
              controls: 0,
              disablekb: 1,
              enablejsapi: 1,
              fs: 0,
              playsinline: 1,
              rel: 0,
              origin: window.location.origin,
            },
            events: {
              onReady: (event: any) => {
                ytReadyRef.current = true;
                try {
                  event.target.setVolume(volume * 100);
                  if (pendingVideoIdRef.current) {
                    event.target.loadVideoById(pendingVideoIdRef.current);
                    event.target.playVideo();
                    pendingVideoIdRef.current = null;
                  }
                } catch (e) {}
              },
              onStateChange: (event: any) => {
                // YT.PlayerState.ENDED = 0, PLAYING = 1, PAUSED = 2, BUFFERING = 3
                if (event.data === 0) {
                  handleTrackEnded();
                } else if (event.data === 1) {
                  setIsPlaying(true);
                  setIsLoadingAudio(false);
                } else if (event.data === 2) {
                  setIsPlaying(false);
                } else if (event.data === 3) {
                  setIsLoadingAudio(true);
                }
              },
              onError: (err: any) => {
                console.warn('Player stream status:', err);
                setIsLoadingAudio(false);
              },
            },
          });
        } catch (e) {
          console.warn('Player initialization note:', e);
        }
      }
    }

    if (!window.YT) {
      const tag = document.createElement('script');
      tag.src = 'https://www.youtube.com/iframe_api';
      const firstScriptTag = document.getElementsByTagName('script')[0];
      firstScriptTag?.parentNode?.insertBefore(tag, firstScriptTag);

      window.onYouTubeIframeAPIReady = () => {
        initPlayer();
      };
    } else {
      initPlayer();
    }

    const checkInterval = setInterval(() => {
      if (!ytPlayerRef.current && window.YT && window.YT.Player) {
        initPlayer();
      }
    }, 1000);

    return () => {
      clearInterval(checkInterval);
      if (progressIntervalRef.current) clearInterval(progressIntervalRef.current);
      if (syntheticTimerRef.current) clearInterval(syntheticTimerRef.current);
    };
  }, []);

  // Sync lyrics when currentTrack changes
  useEffect(() => {
    if (currentTrack) {
      fetchLyrics(currentTrack).then((res) => {
        setActiveLyrics(res);
      });
    }
  }, [currentTrack?.id]);

  // Handle live progress tracking
  useEffect(() => {
    if (progressIntervalRef.current) clearInterval(progressIntervalRef.current);

    if (isPlaying) {
      progressIntervalRef.current = setInterval(() => {
        if (ytPlayerRef.current && ytReadyRef.current && typeof ytPlayerRef.current.getCurrentTime === 'function') {
          try {
            const time = ytPlayerRef.current.getCurrentTime();
            const dur = ytPlayerRef.current.getDuration();
            if (typeof time === 'number' && !isNaN(time)) {
              setCurrentTime(Math.floor(time));
            }
            if (typeof dur === 'number' && dur > 0 && !isNaN(dur)) {
              setDuration(Math.floor(dur));
            }
          } catch (e) {
            // fallback increment
            setCurrentTime((prev) => {
              if (prev >= duration) {
                handleTrackEnded();
                return 0;
              }
              return prev + 1;
            });
          }
        } else {
          // Synthetic progress increment
          setCurrentTime((prev) => {
            if (prev >= duration) {
              handleTrackEnded();
              return 0;
            }
            return prev + 1;
          });
        }
      }, 500);
    }

    return () => {
      if (progressIntervalRef.current) clearInterval(progressIntervalRef.current);
    };
  }, [isPlaying, duration]);

  const handleTrackEnded = useCallback(() => {
    if (repeatMode === 'one') {
      seekTo(0);
      togglePlay();
    } else {
      nextTrack();
    }
  }, [repeatMode]);

  const playTrack = useCallback((track: Track, playlistQueue?: Track[]) => {
    setCurrentTrack(track);
    setCurrentTime(0);
    setDuration(track.duration || 210);
    setIsLoadingAudio(true);

    if (playlistQueue && playlistQueue.length > 1) {
      setQueue(playlistQueue);
      const index = playlistQueue.findIndex((t) => t.id === track.id || (t.videoId && t.videoId === track.videoId));
      setQueueIndex(index >= 0 ? index : 0);
    } else {
      setQueue([track]);
      setQueueIndex(0);
    }

    // Add to history
    setHistory((prev) => [track, ...prev.filter((t) => t.id !== track.id)].slice(0, 30));

    // Automatically fetch Next Radio Queue (InnerTune automix algorithm) and append to queue
    const fetchNextSongs = track.videoId
      ? fetchRadioNextQueue(track.videoId).then((items) => (items && items.length > 0 ? items : fetchRelatedTracks(track)))
      : fetchRelatedTracks(track);

    fetchNextSongs.then((related) => {
      if (related && related.length > 0) {
        setQueue((prevQueue) => {
          const seen = new Set(prevQueue.map((t) => t.id || t.videoId));
          const newAdditions = related.filter((r) => !seen.has(r.id) && (!r.videoId || !seen.has(r.videoId)));
          if (newAdditions.length === 0) return prevQueue;

          // If current queue is just the single track, set full related queue
          if (prevQueue.length <= 1) {
            return [track, ...newAdditions];
          }

          // Otherwise append related tracks to the end of the playlist
          return [...prevQueue, ...newAdditions];
        });
      }
    }).catch((e) => console.warn('Auto radio queue notice:', e));

    // Play in Audio Engine if videoId exists
    if (track.videoId) {
      pendingVideoIdRef.current = track.videoId;
      if (ytPlayerRef.current && ytReadyRef.current) {
        try {
          ytPlayerRef.current.loadVideoById(track.videoId);
          ytPlayerRef.current.playVideo();
          setIsPlaying(true);
        } catch (err) {
          setIsPlaying(true);
          setIsLoadingAudio(false);
        }
      } else {
        setIsPlaying(true);
      }
    } else {
      setIsPlaying(true);
      setIsLoadingAudio(false);
    }
  }, []);

  const togglePlay = useCallback(() => {
    if (isPlaying) {
      if (ytPlayerRef.current && ytReadyRef.current) {
        try {
          ytPlayerRef.current.pauseVideo();
        } catch (e) {}
      }
      setIsPlaying(false);
    } else {
      if (ytPlayerRef.current && ytReadyRef.current) {
        try {
          ytPlayerRef.current.playVideo();
        } catch (e) {}
      }
      setIsPlaying(true);
    }
  }, [isPlaying]);

  const seekTo = useCallback((seconds: number) => {
    setCurrentTime(seconds);
    if (ytPlayerRef.current && ytReadyRef.current) {
      try {
        ytPlayerRef.current.seekTo(seconds, true);
      } catch (e) {}
    }
  }, []);

  const nextTrack = useCallback(() => {
    if (queue.length === 0) return;
    let nextIdx = queueIndex + 1;
    if (isShuffle) {
      nextIdx = Math.floor(Math.random() * queue.length);
    } else if (nextIdx >= queue.length) {
      // Reached the end of queue: fetch more related tracks based on current or last track
      const baseTrack = currentTrack || queue[queue.length - 1];
      if (baseTrack) {
        fetchRelatedTracks(baseTrack).then((more) => {
          if (more && more.length > 0) {
            const seen = new Set(queue.map((t) => t.id || t.videoId));
            const fresh = more.filter((t) => !seen.has(t.id) && (!t.videoId || !seen.has(t.videoId)));
            if (fresh.length > 0) {
              setQueue((prev) => [...prev, ...fresh]);
              playTrack(fresh[0], [...queue, ...fresh]);
              return;
            }
          }
          if (repeatMode === 'off') {
            setIsPlaying(false);
            return;
          }
          setQueueIndex(0);
          const first = queue[0];
          if (first) playTrack(first, queue);
        }).catch(() => {
          if (repeatMode === 'off') {
            setIsPlaying(false);
            return;
          }
          setQueueIndex(0);
          const first = queue[0];
          if (first) playTrack(first, queue);
        });
        return;
      }
      if (repeatMode === 'off') {
        setIsPlaying(false);
        return;
      }
      nextIdx = 0;
    }

    setQueueIndex(nextIdx);
    const next = queue[nextIdx] || queue[0];
    if (next) {
      playTrack(next, queue);
    }
  }, [queue, queueIndex, isShuffle, repeatMode, playTrack, currentTrack]);

  const prevTrack = useCallback(() => {
    if (currentTime > 4) {
      seekTo(0);
      return;
    }
    if (queue.length === 0) return;
    let prevIdx = queueIndex - 1;
    if (prevIdx < 0) {
      prevIdx = queue.length - 1;
    }
    setQueueIndex(prevIdx);
    const prev = queue[prevIdx] || queue[0];
    if (prev) {
      playTrack(prev, queue);
    }
  }, [currentTime, queue, queueIndex, playTrack, seekTo]);

  const replayTrack = useCallback(() => {
    setCurrentTime(0);
    if (ytPlayerRef.current && ytReadyRef.current) {
      try {
        ytPlayerRef.current.seekTo(0, true);
        ytPlayerRef.current.playVideo();
      } catch (e) {}
    }
    setIsPlaying(true);
  }, []);

  const downloadTrack = useCallback((track: Track) => {
    setDownloadedTrackIds((prev) => {
      const next = new Set(prev);
      next.add(track.id);
      return next;
    });

    setCachedTracks((prev) => {
      if (prev.some((t) => t.id === track.id)) return prev;
      return [track, ...prev];
    });
  }, []);

  const removeDownloadedTrack = useCallback((trackId: string) => {
    setDownloadedTrackIds((prev) => {
      const next = new Set(prev);
      next.delete(trackId);
      return next;
    });

    setCachedTracks((prev) => prev.filter((t) => t.id !== trackId));
  }, []);

  const clearCache = useCallback(() => {
    setDownloadedTrackIds(new Set());
    setCachedTracks([]);
    clearAllAppCaches().catch(() => {});
    try {
      localStorage.removeItem('ytm_cached_tracks');
      localStorage.removeItem('ytm_downloaded_ids');
    } catch {}
  }, []);

  const toggleLike = useCallback((trackId: string) => {
    setLikedTrackIds((prev) => {
      const next = new Set(prev);
      if (next.has(trackId)) {
        next.delete(trackId);
      } else {
        next.add(trackId);
      }
      return next;
    });
  }, []);

  const toggleShuffle = useCallback(() => {
    setIsShuffle((prev) => !prev);
  }, []);

  const toggleRepeat = useCallback(() => {
    setRepeatMode((prev) => {
      if (prev === 'off') return 'all';
      if (prev === 'all') return 'one';
      return 'off';
    });
  }, []);

  const setVolume = useCallback((vol: number) => {
    setVolumeState(vol);
    setIsMuted(vol === 0);
    if (ytPlayerRef.current && ytReadyRef.current) {
      try {
        ytPlayerRef.current.setVolume(vol * 100);
      } catch (e) {}
    }
  }, []);

  const toggleMute = useCallback(() => {
    if (isMuted) {
      setIsMuted(false);
      setVolume(volume || 0.8);
    } else {
      setIsMuted(true);
      if (ytPlayerRef.current && ytReadyRef.current) {
        try {
          ytPlayerRef.current.mute();
        } catch (e) {}
      }
    }
  }, [isMuted, volume, setVolume]);

  const openNowPlaying = useCallback(() => setIsNowPlayingOpen(true), []);
  const closeNowPlaying = useCallback(() => setIsNowPlayingOpen(false), []);
  const openLyrics = useCallback(() => setIsLyricsOpen(true), []);
  const closeLyrics = useCallback(() => setIsLyricsOpen(false), []);

  const openAddToPlaylist = useCallback((track?: Track) => {
    if (track) {
      setTrackToAddToPlaylist(cleanTrack(track));
    } else if (currentTrack) {
      setTrackToAddToPlaylist(cleanTrack(currentTrack));
    }
    setIsAddToPlaylistOpen(true);
  }, [currentTrack]);

  const closeAddToPlaylist = useCallback(() => {
    setIsAddToPlaylistOpen(false);
    setTrackToAddToPlaylist(null);
  }, []);

  const createPlaylist = useCallback((title: string, description?: string): Playlist => {
    const newPlaylist: Playlist = {
      id: `playlist-custom-${Date.now()}`,
      title: String(title || 'Custom Playlist').trim(),
      description: description ? String(description).trim() : 'Personal custom playlist on Nova Music',
      curator: user.name || 'User',
      coverImage: 'https://images.unsplash.com/photo-1514525253161-7a46d19cd819?w=600&auto=format&fit=crop&q=80',
      tracks: [],
      trackCount: 0,
      durationFormatted: '0 min',
      isCustom: true,
    };
    setCustomPlaylists((prev) => [cleanPlaylist(newPlaylist), ...prev]);
    return newPlaylist;
  }, [user.name]);

  const addTrackToPlaylist = useCallback((playlistId: string, track: Track) => {
    const safeTrack = cleanTrack(track);
    setCustomPlaylists((prev) =>
      prev.map((pl) => {
        if (pl.id === playlistId) {
          const alreadyIn = pl.tracks.some((t) => t.id === safeTrack.id || (safeTrack.videoId && t.videoId === safeTrack.videoId));
          if (alreadyIn) return pl;
          const updatedTracks = [safeTrack, ...pl.tracks];
          const totalSecs = updatedTracks.reduce((acc, curr) => acc + (curr.duration || 200), 0);
          const mins = Math.round(totalSecs / 60);
          return {
            ...pl,
            tracks: updatedTracks,
            trackCount: updatedTracks.length,
            durationFormatted: `${mins} min`,
          };
        }
        return pl;
      })
    );
  }, []);

  const removeTrackFromPlaylist = useCallback((playlistId: string, trackId: string) => {
    setCustomPlaylists((prev) =>
      prev.map((pl) => {
        if (pl.id === playlistId) {
          const updatedTracks = pl.tracks.filter((t) => t.id !== trackId);
          const totalSecs = updatedTracks.reduce((acc, curr) => acc + (curr.duration || 200), 0);
          const mins = Math.round(totalSecs / 60);
          return {
            ...pl,
            tracks: updatedTracks,
            trackCount: updatedTracks.length,
            durationFormatted: `${mins} min`,
          };
        }
        return pl;
      })
    );
  }, []);

  const updateUser = useCallback((profile: Partial<UserProfile>) => {
    setUser((prev) => cleanUserProfile({ ...prev, ...profile }));
  }, []);

  return (
    <MusicPlayerContext.Provider
      value={{
        currentTrack,
        isPlaying,
        currentTime,
        duration,
        volume,
        isMuted,
        isShuffle,
        repeatMode,
        queue,
        queueIndex,
        likedTrackIds,
        downloadedTrackIds,
        cachedTracks,
        history,
        customPlaylists,
        user,
        screen,
        currentScreen: screen,
        isNowPlayingOpen,
        isLyricsOpen,
        isAddToPlaylistOpen,
        trackToAddToPlaylist,
        activeLyrics,
        isLoadingAudio,
        playTrack,
        togglePlay,
        replayTrack,
        seekTo,
        nextTrack,
        prevTrack,
        toggleLike,
        downloadTrack,
        removeDownloadedTrack,
        clearCache,
        toggleShuffle,
        toggleRepeat,
        setVolume,
        toggleMute,
        setScreen,
        openNowPlaying,
        closeNowPlaying,
        openLyrics,
        closeLyrics,
        openAddToPlaylist,
        closeAddToPlaylist,
        createPlaylist,
        addTrackToPlaylist,
        removeTrackFromPlaylist,
        updateUser,
      }}
    >
      {children}
      {/* YouTube IFrame container for reliable background audio streaming */}
      <div className="fixed bottom-0 right-0 w-24 h-24 pointer-events-none opacity-[0.001] -z-50 overflow-hidden">
        <div id="hidden-youtube-player" />
      </div>
    </MusicPlayerContext.Provider>
  );
};

export const useMusicPlayer = () => {
  const context = useContext(MusicPlayerContext);
  if (!context) {
    throw new Error('useMusicPlayer must be used within a MusicPlayerProvider');
  }
  return context;
};
