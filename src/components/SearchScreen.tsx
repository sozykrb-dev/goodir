import React, { useState, useEffect, useRef, useMemo } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { useMusicPlayer } from '../context/MusicPlayerContext';
import { searchInnerTube, fetchSearchSuggestions } from '../services/innertube';
import { GENRES, INITIAL_TRENDING_SEARCHES } from '../data/mockData';
import { Track, Artist, Playlist } from '../types';
import {
  Search,
  Mic,
  MicOff,
  X,
  TrendingUp,
  Play,
  Music,
  User as UserIcon,
  Loader2,
  Sparkles,
  Radio,
  Shuffle,
  Disc,
  Clock,
  History as HistoryIcon,
  Trash2,
  Headphones,
} from 'lucide-react';

interface SearchHistoryItem {
  id: string;
  query: string;
  timestamp: number;
}

export const SearchScreen: React.FC = () => {
  const { playTrack, setScreen, currentTrack, isPlaying, history } = useMusicPlayer();
  const [query, setQuery] = useState('');
  const [selectedGenre, setSelectedGenre] = useState<string | null>(null);
  const [activeFilter, setActiveFilter] = useState<
    'all' | 'artists' | 'songs' | 'albums' | 'playlists'
  >('all');
  const [trending, setTrending] = useState(INITIAL_TRENDING_SEARCHES);
  const [suggestions, setSuggestions] = useState<string[]>([]);
  const [isSearching, setIsSearching] = useState(false);
  const [isListening, setIsListening] = useState(false);
  const [showSuggestions, setShowSuggestions] = useState(false);

  // Persistent Search Queries History
  const [searchHistory, setSearchHistory] = useState<SearchHistoryItem[]>(() => {
    try {
      const saved = localStorage.getItem('nova_search_history_queries');
      return saved
        ? JSON.parse(saved)
        : [
            { id: '1', query: 'عمرو دياب', timestamp: Date.now() - 3600000 },
            { id: '2', query: 'Wegz', timestamp: Date.now() - 7200000 },
            { id: '3', query: 'Cairokee', timestamp: Date.now() - 86400000 },
          ];
    } catch {
      return [];
    }
  });

  const [searchResults, setSearchResults] = useState<{
    tracks: Track[];
    artists: Artist[];
    playlists: Playlist[];
  }>({ tracks: [], artists: [], playlists: [] });

  const debounceTimer = useRef<NodeJS.Timeout | null>(null);
  const suggestTimer = useRef<NodeJS.Timeout | null>(null);

  const saveQueryToHistory = (searchTerm: string) => {
    const trimmed = searchTerm.trim();
    if (!trimmed) return;
    setSearchHistory((prev) => {
      const filtered = prev.filter((item) => item.query.toLowerCase() !== trimmed.toLowerCase());
      const updated = [{ id: `${Date.now()}-${Math.random()}`, query: trimmed, timestamp: Date.now() }, ...filtered].slice(0, 10);
      try {
        localStorage.setItem('nova_search_history_queries', JSON.stringify(updated));
      } catch (e) {
        console.warn('Failed to save search history', e);
      }
      return updated;
    });
  };

  const removeSearchHistoryItem = (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    setSearchHistory((prev) => {
      const updated = prev.filter((item) => item.id !== id);
      try {
        localStorage.setItem('nova_search_history_queries', JSON.stringify(updated));
      } catch {}
      return updated;
    });
  };

  const clearAllSearchHistory = () => {
    setSearchHistory([]);
    try {
      localStorage.removeItem('nova_search_history_queries');
    } catch {}
  };

  const executeSearch = async (searchTerm: string, filterOverride?: string) => {
    if (!searchTerm.trim()) {
      setSearchResults({ tracks: [], artists: [], playlists: [] });
      setIsSearching(false);
      return;
    }

    const currentFilter = filterOverride !== undefined ? filterOverride : activeFilter;
    saveQueryToHistory(searchTerm);
    setIsSearching(true);
    setShowSuggestions(false);
    try {
      const results = await searchInnerTube(searchTerm, currentFilter);
      setSearchResults(results);
    } catch (e) {
      console.warn('Search failed:', e);
    } finally {
      setIsSearching(false);
    }
  };

  const handleFilterChange = (newFilter: 'all' | 'artists' | 'songs' | 'albums' | 'playlists') => {
    setActiveFilter(newFilter);
    if (query.trim()) {
      executeSearch(query, newFilter);
    }
  };

  const handleQueryChange = (val: string) => {
    setQuery(val);
    setSelectedGenre(null);

    if (debounceTimer.current) clearTimeout(debounceTimer.current);
    if (suggestTimer.current) clearTimeout(suggestTimer.current);

    if (!val.trim()) {
      setSearchResults({ tracks: [], artists: [], playlists: [] });
      setSuggestions([]);
      setShowSuggestions(false);
      return;
    }

    // Fetch live search suggestions quickly
    suggestTimer.current = setTimeout(async () => {
      const sug = await fetchSearchSuggestions(val);
      setSuggestions(sug);
      setShowSuggestions(sug.length > 0);
    }, 150);

    // Debounce actual deep search
    debounceTimer.current = setTimeout(() => {
      executeSearch(val);
    }, 400);
  };

  const handleSelectSuggestion = (sug: string) => {
    setQuery(sug);
    setShowSuggestions(false);
    executeSearch(sug);
  };

  const handleGenreClick = (genre: string) => {
    if (selectedGenre === genre) {
      setSelectedGenre(null);
      setQuery('');
      setSearchResults({ tracks: [], artists: [], playlists: [] });
    } else {
      setSelectedGenre(genre);
      setQuery(genre);
      executeSearch(genre);
    }
  };

  const handleRemoveTrending = (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    setTrending((prev) => prev.filter((item) => item.id !== id));
  };

  const handleVoiceSearch = () => {
    const SpeechRecognition =
      (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    if (!SpeechRecognition) {
      alert('Voice search is not supported in this browser. You can type in the search bar.');
      return;
    }

    const recognition = new SpeechRecognition();
    recognition.lang = 'ar-EG,en-US';
    recognition.interimResults = false;

    recognition.onstart = () => setIsListening(true);
    recognition.onend = () => setIsListening(false);
    recognition.onerror = () => setIsListening(false);
    recognition.onresult = (event: any) => {
      const transcript = event.results[0][0].transcript;
      if (transcript) {
        setQuery(transcript);
        executeSearch(transcript);
      }
    };

    recognition.start();
  };

  const hasResults = query.trim().length > 0;

  // Filter items based on active category pill
  const filteredTracks =
    activeFilter === 'artists'
      ? []
      : activeFilter === 'albums'
      ? searchResults.tracks.filter((t) => t.album && t.album !== 'Single')
      : searchResults.tracks;

  const filteredArtists =
    activeFilter === 'songs' || activeFilter === 'albums' || activeFilter === 'playlists'
      ? []
      : searchResults.artists;

  // Top result candidate (First matching artist or top song's artist)
  const topArtistMatch =
    searchResults.artists[0] ||
    (searchResults.tracks[0]?.artist
      ? {
          id: `artist-dyn-${encodeURIComponent(searchResults.tracks[0].artist)}`,
          name: searchResults.tracks[0].artist,
          avatar: searchResults.tracks[0].thumbnail,
          bannerImage: searchResults.tracks[0].thumbnail,
          monthlyListeners: '',
          isVerified: false,
          bio: '',
          topTracks: searchResults.tracks.slice(0, 4),
          albums: [],
        }
      : null);

  const topSongsPreview = searchResults.tracks.slice(0, 3);
  const remainingSongs = searchResults.tracks.slice(3);

  // Deduplicated recently listened tracks from history
  const recentListenedTracks = useMemo(() => {
    const seen = new Set<string>();
    const list: Track[] = [];
    for (const t of history || []) {
      const key = t.id || t.videoId;
      if (key && !seen.has(key)) {
        seen.add(key);
        list.push(t);
      }
    }
    return list.slice(0, 8);
  }, [history]);

  // Category Filter Pills list matching YouTube Music
  const categoryPills = [
    { id: 'all', label: 'All' },
    { id: 'artists', label: 'Artists' },
    { id: 'songs', label: 'Songs' },
    { id: 'albums', label: 'Albums' },
    { id: 'playlists', label: 'Community playlists' },
  ];

  return (
    <div className="w-full pb-36 text-[#e1e2e4] max-w-6xl mx-auto px-4 sm:px-6 pt-6 flex flex-col gap-6">
      {/* Search Header */}
      <header className="flex flex-col gap-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-white flex items-center gap-2">
              <span>Search</span>
            </h1>
          </div>
          <div className="flex items-center gap-2 text-xs font-mono text-[#d0bcff]/80 bg-[#8B5CF6]/10 px-3 py-1.5 rounded-full border border-[#8B5CF6]/30">
            <Radio className="w-3.5 h-3.5 text-[#8B5CF6] animate-pulse" />
            <span>YT Music & YouTube Streams</span>
          </div>
        </div>

        {/* Search Bar Input */}
        <div className="relative w-full group mt-1">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-[#958ea0] group-focus-within:text-[#d0bcff] transition-colors" />
          <input
            type="text"
            dir="auto"
            value={query}
            onFocus={() => {
              if (suggestions.length > 0) setShowSuggestions(true);
            }}
            onChange={(e) => handleQueryChange(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter') {
                setShowSuggestions(false);
                executeSearch(query);
              }
            }}
            placeholder="Search songs, artists, albums (فليكس، عمرو دياب، ويجز، The Weeknd...)"
            className="w-full h-13 pl-12 pr-24 bg-[#212121] border border-white/10 rounded-full text-white placeholder:text-[#958ea0] focus:outline-none focus:border-[#8B5CF6] focus:bg-[#282828] focus:shadow-[0_0_25px_rgba(139,92,246,0.3)] transition-all text-base"
          />

          <div className="absolute right-3 top-1/2 -translate-y-1/2 flex items-center gap-1">
            {query && (
              <button
                onClick={() => {
                  handleQueryChange('');
                  setShowSuggestions(false);
                }}
                className="p-1.5 rounded-full hover:bg-white/10 text-[#958ea0] hover:text-white transition-colors cursor-pointer"
                aria-label="Clear"
              >
                <X className="w-4 h-4" />
              </button>
            )}
            <button
              type="button"
              onClick={handleVoiceSearch}
              className={`p-2 rounded-full transition-all cursor-pointer ${
                isListening
                  ? 'bg-red-500 text-white animate-pulse'
                  : 'text-[#958ea0] hover:text-[#d0bcff] hover:bg-white/10'
              }`}
              title="Voice Search"
            >
              {isListening ? <MicOff className="w-4 h-4" /> : <Mic className="w-4 h-4" />}
            </button>
          </div>

          {/* Autocomplete Suggestions Dropdown */}
          <AnimatePresence>
            {showSuggestions && suggestions.length > 0 && (
              <motion.div
                initial={{ opacity: 0, y: -6 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -6 }}
                className="absolute left-0 right-0 top-[56px] z-30 bg-[#212121]/95 backdrop-blur-2xl border border-white/10 rounded-2xl shadow-2xl overflow-hidden py-2"
              >
                <div className="px-3 py-1 text-[11px] font-semibold uppercase tracking-wider text-[#d0bcff]/70 flex items-center gap-1.5">
                  <Sparkles className="w-3 h-3 text-[#d0bcff]" />
                  <span>Suggestions</span>
                </div>
                {suggestions.map((sug, idx) => (
                  <button
                    key={idx}
                    dir="auto"
                    onClick={() => handleSelectSuggestion(sug)}
                    className="w-full text-left px-4 py-2.5 text-sm text-[#e1e2e4] hover:bg-[#8B5CF6]/20 hover:text-white flex items-center justify-between transition-colors cursor-pointer"
                  >
                    <span className="flex items-center gap-2.5 truncate">
                      <Search className="w-3.5 h-3.5 text-[#958ea0] shrink-0" />
                      <span className="truncate">{sug}</span>
                    </span>
                    <span className="text-[11px] text-[#958ea0] font-mono">Search</span>
                  </button>
                ))}
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* YouTube Music Category Filter Pills (Artists, Songs, Albums, etc.) */}
        <div className="flex items-center gap-2 overflow-x-auto hide-scrollbar pt-1 pb-1">
          {categoryPills.map((pill) => {
            const isActive = activeFilter === pill.id;
            return (
              <button
                key={pill.id}
                onClick={() => handleFilterChange(pill.id as any)}
                className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap transition-all cursor-pointer ${
                  isActive
                    ? 'bg-white text-black font-bold shadow-md'
                    : 'bg-[#282828] text-white/80 hover:bg-[#383838] hover:text-white border border-white/5'
                }`}
              >
                {pill.label}
              </button>
            );
          })}
        </div>
      </header>

      {/* Loading state */}
      {isSearching && (
        <div className="flex flex-col items-center justify-center py-16 gap-3 text-[#d0bcff]">
          <Loader2 className="w-8 h-8 animate-spin text-[#8B5CF6]" />
          <span className="text-sm font-medium">Searching live YouTube Music catalog...</span>
        </div>
      )}

      {/* YouTube Music Results Layout */}
      {hasResults && !isSearching && (
        <motion.section
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          className="flex flex-col gap-6"
        >
          {/* Top Result Card & Top 3 Songs (Matches the YouTube Music Web Layout in the user image) */}
          {activeFilter === 'all' && (topArtistMatch || topSongsPreview.length > 0) && (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
              {/* Left Column: Top Result / Artist Card */}
              {topArtistMatch && (
                <div
                  onClick={() => setScreen({ type: 'artist', artistId: topArtistMatch.id })}
                  className="lg:col-span-6 bg-[#1f1f1f] hover:bg-[#252525] border border-white/5 rounded-2xl p-6 flex flex-col sm:flex-row items-center gap-5 cursor-pointer transition-all group relative overflow-hidden"
                >
                    <div className="w-24 h-24 sm:w-28 sm:h-28 rounded-full overflow-hidden flex-shrink-0 border-2 border-white/10 group-hover:border-[#8B5CF6] shadow-[0_4px_20px_rgba(0,0,0,0.4)] bg-[#2a2d32]">
                    <img
                      src={topArtistMatch.avatar}
                      alt={topArtistMatch.name}
                      loading="lazy"
                      decoding="async"
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                      onError={(e) => {
                        (e.currentTarget as HTMLImageElement).src = 'https://images.unsplash.com/photo-1511671782779-c97d3d27a1d4?w=400';
                      }}
                    />
                  </div>

                  <div className="flex flex-col items-center sm:items-start text-center sm:text-left min-w-0 flex-1" dir="auto">
                    <h3 className="text-xl sm:text-2xl font-bold text-white group-hover:text-[#d0bcff] transition-colors truncate w-full">
                      {topArtistMatch.name}
                    </h3>
                    <p className="text-xs text-[#aaaaaa] mt-1">
                      Artist{topArtistMatch.monthlyListeners ? ` • ${topArtistMatch.monthlyListeners}` : ''}
                    </p>

                    {/* Action Buttons: Shuffle & Mix */}
                    <div className="flex items-center gap-2 mt-4" onClick={(e) => e.stopPropagation()}>
                      <button
                        onClick={() => {
                          if (topArtistMatch.topTracks && topArtistMatch.topTracks.length > 0) {
                            playTrack(topArtistMatch.topTracks[0], topArtistMatch.topTracks);
                          }
                        }}
                        className="px-4 py-1.5 rounded-full bg-white text-black font-semibold text-xs flex items-center gap-1.5 hover:bg-[#e0e0e0] transition-colors cursor-pointer shadow-md"
                      >
                        <Shuffle className="w-3.5 h-3.5 fill-current" />
                        <span>Shuffle</span>
                      </button>

                      <button
                        onClick={() => {
                          if (topArtistMatch.topTracks && topArtistMatch.topTracks.length > 0) {
                            playTrack(topArtistMatch.topTracks[0], topArtistMatch.topTracks);
                          }
                        }}
                        className="px-4 py-1.5 rounded-full bg-[#333333] hover:bg-[#444444] text-white font-medium text-xs flex items-center gap-1.5 transition-colors cursor-pointer border border-white/10"
                      >
                        <Radio className="w-3.5 h-3.5 text-[#d0bcff]" />
                        <span>Mix</span>
                      </button>
                    </div>
                  </div>
                </div>
              )}

              {/* Right Column: Top 3 Songs */}
              {topSongsPreview.length > 0 && (
                <div className={`${topArtistMatch ? 'lg:col-span-6' : 'lg:col-span-12'} flex flex-col gap-1.5 justify-center`}>
                  {topSongsPreview.map((track) => {
                    const isCurrent =
                      currentTrack?.id === track.id || currentTrack?.videoId === track.videoId;
                    return (
                      <div
                        key={track.id}
                        onClick={() => playTrack(track, searchResults.tracks)}
                        className={`flex items-center justify-between p-2.5 rounded-xl transition-all cursor-pointer group ${
                          isCurrent
                            ? 'bg-[#8B5CF6]/20 border border-[#8B5CF6]/40'
                            : 'hover:bg-[#282828]'
                        }`}
                      >
                        <div className="flex items-center gap-3 min-w-0 flex-1">
                          <div className="w-12 h-12 rounded-lg overflow-hidden flex-shrink-0 relative bg-[#2a2d32]">
                            <img
                              src={track.thumbnail}
                              alt={track.title}
                              className="w-full h-full object-cover"
                              loading="lazy"
                              decoding="async"
                              onError={(e) => {
                                (e.currentTarget as HTMLImageElement).src = 'https://images.unsplash.com/photo-1511671782779-c97d3d27a1d4?w=200';
                              }}
                            />
                            <div
                              className={`absolute inset-0 bg-black/40 flex items-center justify-center transition-opacity ${
                                isCurrent && isPlaying
                                  ? 'opacity-100'
                                  : 'opacity-0 group-hover:opacity-100'
                              }`}
                            >
                              <Play className="w-4 h-4 fill-white text-white ml-0.5" />
                            </div>
                          </div>

                          <div className="min-w-0 pr-2" dir="auto">
                            {/* ONLY the clean song title */}
                            <p
                              className={`text-sm font-semibold truncate ${
                                isCurrent ? 'text-[#d0bcff]' : 'text-white'
                              }`}
                            >
                              {track.title}
                            </p>
                            {/* Subtitle in YouTube Music style: Song • Duration • plays / Artist */}
                            <p className="text-xs text-[#aaaaaa] truncate mt-0.5">
                              Song • {track.durationFormatted || '3:30'} •{' '}
                              <span className="text-[#cccccc]">{track.artist}</span>
                            </p>
                          </div>
                        </div>

                        <div className="flex items-center gap-2 flex-shrink-0">
                          <span className="text-xs text-[#aaaaaa] font-mono">
                            {track.durationFormatted || '3:30'}
                          </span>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          )}

          {/* Full Songs List (Clean Display: Only the Song Name as Title, Subtitle with Artist & Plays) */}
          {(activeFilter === 'all' ? remainingSongs : filteredTracks).length > 0 && (
            <div>
              <div className="flex items-center justify-between mb-2 px-1">
                <div className="flex items-center gap-2">
                  <Music className="w-4 h-4 text-[#d0bcff]" />
                  <h3 className="text-base font-bold text-white">Songs</h3>
                </div>
                <span className="text-xs text-[#aaaaaa]">
                  {(activeFilter === 'all' ? remainingSongs : filteredTracks).length} tracks
                </span>
              </div>

              <div className="flex flex-col gap-1">
                {(activeFilter === 'all' ? remainingSongs : filteredTracks).map((track, idx) => {
                  const isCurrent =
                    currentTrack?.id === track.id || currentTrack?.videoId === track.videoId;
                  return (
                    <div
                      key={track.id || idx}
                      onClick={() => playTrack(track, searchResults.tracks)}
                      className={`flex items-center justify-between p-2.5 rounded-xl transition-all cursor-pointer group ${
                        isCurrent
                          ? 'bg-[#8B5CF6]/20 border border-[#8B5CF6]/40'
                          : 'hover:bg-[#242424]'
                      }`}
                    >
                      <div className="flex items-center gap-3.5 min-w-0 flex-1">
                        <div className="w-12 h-12 rounded-lg overflow-hidden flex-shrink-0 relative bg-[#2a2d32]">
                          <img
                            src={track.thumbnail}
                            alt={track.title}
                            className="w-full h-full object-cover"
                            loading="lazy"
                            decoding="async"
                            onError={(e) => {
                              (e.currentTarget as HTMLImageElement).src = 'https://images.unsplash.com/photo-1511671782779-c97d3d27a1d4?w=200';
                            }}
                          />
                          <div
                            className={`absolute inset-0 bg-black/40 flex items-center justify-center transition-opacity ${
                              isCurrent && isPlaying
                                ? 'opacity-100'
                                : 'opacity-0 group-hover:opacity-100'
                            }`}
                          >
                            <Play className="w-4 h-4 fill-white text-white ml-0.5" />
                          </div>
                        </div>

                        <div className="truncate min-w-0 pr-2" dir="auto">
                          {/* Clean Song Title only */}
                          <p
                            className={`text-sm font-semibold truncate ${
                              isCurrent ? 'text-[#d0bcff]' : 'text-white'
                            }`}
                          >
                            {track.title}
                          </p>
                          {/* Subtitle: Song • Artist • Duration */}
                          <p className="text-xs text-[#aaaaaa] truncate mt-0.5">
                            Song • <span className="hover:text-white transition-colors">{track.artist}</span>
                            {track.durationFormatted ? ` • ${track.durationFormatted}` : ''}
                          </p>
                        </div>
                      </div>

                      <div className="flex items-center gap-3 flex-shrink-0">
                        <span className="text-xs text-[#aaaaaa] font-mono flex-shrink-0">
                          {track.durationFormatted || '3:30'}
                        </span>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* Artists Section */}
          {filteredArtists.length > 0 && (
            <div>
              <div className="flex items-center gap-2 mb-3 px-1">
                <UserIcon className="w-4 h-4 text-[#d0bcff]" />
                <h3 className="text-base font-bold text-white">Artists</h3>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3">
                {filteredArtists.map((artist) => (
                  <div
                    key={artist.id}
                    onClick={() => setScreen({ type: 'artist', artistId: artist.id })}
                    className="p-3 rounded-2xl bg-[#1f1f1f] border border-white/5 hover:border-[#8B5CF6]/40 hover:bg-[#252525] transition-all flex items-center gap-3.5 cursor-pointer group"
                  >
                    <div className="w-14 h-14 rounded-full overflow-hidden flex-shrink-0 border border-white/10 bg-[#2a2d32] group-hover:border-[#8B5CF6] transition-colors">
                      <img
                        src={artist.avatar}
                        alt={artist.name}
                        className="w-full h-full object-cover"
                        loading="lazy"
                      />
                    </div>
                    <div className="truncate min-w-0" dir="auto">
                      <h4 className="text-sm font-bold text-white group-hover:text-[#d0bcff] transition-colors truncate">
                        {artist.name}
                      </h4>
                      <p className="text-xs text-[#aaaaaa] truncate mt-0.5">
                        Artist{artist.monthlyListeners ? ` • ${artist.monthlyListeners}` : ''}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* No results notice */}
          {filteredTracks.length === 0 && filteredArtists.length === 0 && (
            <div className="text-center py-16 text-[#958ea0] bg-[#1f1f1f] rounded-2xl p-6 border border-white/5">
              <p className="text-base text-white font-medium">No results found for "{query}"</p>
              <p className="text-xs mt-1 text-[#aaaaaa]">
                Try searching for another song, artist (e.g. Amr Diab, فليكس, ويجز), or album.
              </p>
            </div>
          )}
        </motion.section>
      )}

      {/* Initial State (When search input is empty): Search History, Recently Listened, Categories & Trending */}
      {!hasResults && !isSearching && (
        <div className="flex flex-col gap-8">
          {/* 1. Recent Search Queries History (سجل البحث) */}
          {searchHistory.length > 0 && (
            <section className="flex flex-col gap-3">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <HistoryIcon className="w-4 h-4 text-[#8B5CF6]" />
                  <h2 className="text-sm font-semibold text-white tracking-wide">
                    Recent Searches (سجل البحث)
                  </h2>
                </div>
                <button
                  onClick={clearAllSearchHistory}
                  className="text-xs text-[#958ea0] hover:text-[#d0bcff] transition-colors flex items-center gap-1 cursor-pointer"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  <span>Clear All</span>
                </button>
              </div>

              <div className="flex flex-wrap gap-2">
                {searchHistory.map((item) => (
                  <div
                    key={item.id}
                    onClick={() => {
                      setQuery(item.query);
                      executeSearch(item.query);
                    }}
                    className="flex items-center gap-2 px-3.5 py-2 rounded-xl bg-[#1f1f1f] hover:bg-[#282828] border border-white/10 hover:border-[#8B5CF6]/50 text-sm text-white transition-all cursor-pointer group shadow-sm"
                  >
                    <Clock className="w-3.5 h-3.5 text-[#958ea0] group-hover:text-[#d0bcff]" />
                    <span className="font-medium truncate max-w-[200px]" dir="auto">
                      {item.query}
                    </span>
                    <button
                      onClick={(e) => removeSearchHistoryItem(item.id, e)}
                      className="p-1 hover:bg-white/10 rounded-full text-[#958ea0] hover:text-white transition-colors ml-1 cursor-pointer"
                      title="Remove"
                    >
                      <X className="w-3 h-3" />
                    </button>
                  </div>
                ))}
              </div>
            </section>
          )}

          {/* 2. Recently Listened Tracks with Real Artwork (تم استماعها مؤخراً) */}
          {recentListenedTracks.length > 0 && (
            <section className="flex flex-col gap-3">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Headphones className="w-4 h-4 text-[#d0bcff]" />
                  <h2 className="text-sm font-semibold text-white tracking-wide">
                    Recently Played (تم استماعها)
                  </h2>
                </div>
                <span className="text-xs text-[#958ea0] font-mono">
                  {recentListenedTracks.length} tracks
                </span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                {recentListenedTracks.map((track) => {
                  const isCurrent =
                    currentTrack?.id === track.id || currentTrack?.videoId === track.videoId;
                  return (
                    <div
                      key={track.id || track.videoId}
                      onClick={() => playTrack(track, recentListenedTracks)}
                      className={`flex items-center justify-between p-2.5 rounded-2xl border transition-all cursor-pointer group ${
                        isCurrent
                          ? 'bg-[#8B5CF6]/20 border-[#8B5CF6]/40 shadow-[0_0_15px_rgba(139,92,246,0.2)]'
                          : 'bg-[#1f1f1f] hover:bg-[#252525] border-white/5 hover:border-white/15'
                      }`}
                    >
                      <div className="flex items-center gap-3 min-w-0 flex-1">
                        <div className="w-12 h-12 rounded-xl overflow-hidden flex-shrink-0 relative bg-[#2a2d32]">
                          <img
                            src={track.thumbnail}
                            alt={track.title}
                            loading="lazy"
                            decoding="async"
                            onError={(e) => {
                              (e.currentTarget as HTMLImageElement).src = 'https://images.unsplash.com/photo-1511671782779-c97d3d27a1d4?w=200';
                            }}
                            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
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
                          <p className="text-xs text-[#aaaaaa] truncate mt-0.5">
                            {track.artist}
                          </p>
                        </div>
                      </div>

                      <div className="text-xs text-[#aaaaaa] font-mono shrink-0 pl-2">
                        {track.durationFormatted || '3:30'}
                      </div>
                    </div>
                  );
                })}
              </div>
            </section>
          )}
        </div>
      )}
    </div>
  );
};
