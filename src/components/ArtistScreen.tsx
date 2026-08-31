import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { useMusicPlayer } from '../context/MusicPlayerContext';
import { ARTISTS } from '../data/mockData';
import { fetchArtistDetails } from '../services/innertube';
import { Artist, Track } from '../types';
import {
  ArrowLeft,
  MoreVertical,
  CheckCircle2,
  Play,
  Heart,
  DownloadCloud,
  Check,
  Disc,
  Music,
  Users,
  Search,
  Loader2,
  Sparkles,
} from 'lucide-react';

interface ArtistScreenProps {
  artistId: string;
}

export const ArtistScreen: React.FC<ArtistScreenProps> = ({ artistId }) => {
  const {
    playTrack,
    setScreen,
    currentTrack,
    likedTrackIds,
    toggleLike,
    downloadedTrackIds,
    downloadTrack,
    removeDownloadedTrack,
  } = useMusicPlayer();

  const [isFollowing, setIsFollowing] = useState(false);
  const [artist, setArtist] = useState<Artist | null>(() => ARTISTS[artistId] || null);
  const [isLoading, setIsLoading] = useState(!ARTISTS[artistId]);
  const [filterWorkQuery, setFilterWorkQuery] = useState('');
  const [activeTab, setActiveTab] = useState<'top' | 'albums' | 'all'>('top');

  useEffect(() => {
    let isMounted = true;
    setIsLoading(true);

    fetchArtistDetails(artistId).then((data) => {
      if (isMounted) {
        if (data) {
          setArtist(data);
        } else if (ARTISTS[artistId]) {
          setArtist(ARTISTS[artistId]);
        }
        setIsLoading(false);
      }
    });

    return () => {
      isMounted = false;
    };
  }, [artistId]);

  const currentArtist = artist || ARTISTS[artistId] || {
    id: artistId,
    name: artistId.startsWith('artist-dyn-') ? decodeURIComponent(artistId.replace('artist-dyn-', '')) : artistId,
    avatar: '',
    bannerImage: '',
    monthlyListeners: '',
    isVerified: false,
    topTracks: [],
    albums: [],
    relatedArtists: [],
  };
  const allTracks = currentArtist.topTracks || [];

  const filteredTracks = allTracks.filter(
    (t) =>
      t.title.toLowerCase().includes(filterWorkQuery.toLowerCase()) ||
      (t.album && t.album.toLowerCase().includes(filterWorkQuery.toLowerCase()))
  );

  const albums = currentArtist.albums || [];
  const relatedArtists = currentArtist.relatedArtists || [];

  return (
    <div className="w-full pb-36 text-[#e1e2e4] max-w-5xl mx-auto overflow-x-hidden">
      {/* Top Floating Navigation Bar */}
      <div className="fixed top-0 inset-x-0 z-40 max-w-5xl mx-auto px-5 py-4 flex justify-between items-center pointer-events-none">
        <button
          onClick={() => setScreen({ type: 'main', tab: 'home' })}
          className="w-10 h-10 rounded-full glass-panel flex items-center justify-center text-white hover:bg-white/15 active:scale-95 transition-all cursor-pointer pointer-events-auto border border-white/10"
          aria-label="Back"
        >
          <ArrowLeft className="w-5 h-5" />
        </button>

        <div className="flex items-center gap-2 pointer-events-auto">
          <button
            onClick={() => setScreen({ type: 'main', tab: 'search' })}
            className="w-10 h-10 rounded-full glass-panel flex items-center justify-center text-white hover:bg-white/15 active:scale-95 transition-all cursor-pointer border border-white/10"
            aria-label="Search"
          >
            <Search className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Hero Banner */}
      <section className="relative w-full h-[420px] sm:h-[480px] -mt-4 bg-[#14141e]">
        {currentArtist.bannerImage && (
          <div
            className="absolute inset-0 bg-cover bg-center bg-no-repeat w-full h-full transition-all duration-700 filter brightness-90"
            style={{ backgroundImage: `url('${currentArtist.bannerImage}')` }}
          />
        )}
        <div className="absolute inset-0 bg-gradient-to-b from-black/30 via-[#0A0A0F]/60 to-[#0A0A0F]" />

        {/* Artist Info Overlay */}
        <div className="absolute inset-x-0 bottom-0 px-5 sm:px-8 pb-6 flex flex-col justify-end z-10">
          <div className="flex items-center gap-2 mb-2 text-[#d0bcff]">
            {currentArtist.isVerified && (
              <>
                <CheckCircle2 className="w-4 h-4 fill-current text-white" />
                <span className="text-xs font-bold uppercase tracking-wider">
                  Verified Artist
                </span>
                <span className="text-xs text-white/50">•</span>
              </>
            )}
            <span className="text-xs font-medium text-[#cbc3d7]">
              {allTracks.length} Works Available
            </span>
          </div>

          <h1
            dir="auto"
            className="text-4xl sm:text-6xl font-extrabold text-white mb-2 tracking-tight drop-shadow-md"
          >
            {currentArtist.name}
          </h1>

          {currentArtist.monthlyListeners ? (
            <p className="text-xs sm:text-sm text-[#cbc3d7] font-medium mb-5 flex items-center gap-2">
              <span>{currentArtist.monthlyListeners}</span>
            </p>
          ) : (
            <div className="mb-5" />
          )}

          {/* Action Row */}
          <div className="flex items-center gap-4">
            <button
              onClick={() => setIsFollowing(!isFollowing)}
              className={`h-11 px-7 rounded-full text-xs font-semibold uppercase tracking-wider transition-all active:scale-95 cursor-pointer backdrop-blur-md ${
                isFollowing
                  ? 'bg-white text-black font-bold shadow-md'
                  : 'border border-[#d0bcff] text-[#d0bcff] hover:bg-[#d0bcff]/15'
              }`}
            >
              {isFollowing ? 'Following' : 'Follow'}
            </button>

            {allTracks.length > 0 && (
              <button
                onClick={() => allTracks[0] && playTrack(allTracks[0], allTracks)}
                className="w-14 h-14 rounded-full bg-gradient-to-tr from-[#8B5CF6] to-[#A855F7] text-white flex items-center justify-center shadow-[0_0_30px_rgba(139,92,246,0.6)] hover:scale-105 active:scale-95 transition-all cursor-pointer"
                aria-label="Play all artist works"
              >
                <Play className="w-6 h-6 fill-white ml-0.5" />
              </button>
            )}
          </div>
        </div>
      </section>

      {/* Loading state indicator */}
      {isLoading && (
        <div className="flex items-center justify-center py-8 gap-2 text-[#d0bcff]">
          <Loader2 className="w-5 h-5 animate-spin text-[#8B5CF6]" />
          <span className="text-xs font-medium">Fetching complete artist works & discography...</span>
        </div>
      )}

      {/* Artist Works Tabs & Search */}
      <div className="px-5 sm:px-8 mt-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-white/10 pb-3">
          <div className="flex items-center gap-4 overflow-x-auto hide-scrollbar">
            <button
              onClick={() => setActiveTab('top')}
              className={`text-sm font-semibold transition-colors pb-1 cursor-pointer whitespace-nowrap ${
                activeTab === 'top'
                  ? 'text-[#d0bcff] border-b-2 border-[#d0bcff]'
                  : 'text-[#958ea0] hover:text-white'
              }`}
            >
              Popular Works ({allTracks.length})
            </button>
            {albums.length > 0 && (
              <button
                onClick={() => setActiveTab('albums')}
                className={`text-sm font-semibold transition-colors pb-1 cursor-pointer whitespace-nowrap ${
                  activeTab === 'albums'
                    ? 'text-[#d0bcff] border-b-2 border-[#d0bcff]'
                    : 'text-[#958ea0] hover:text-white'
                }`}
              >
                Albums & Collections ({albums.length})
              </button>
            )}
          </div>

          {/* Quick filter in artist songs */}
          <div className="relative w-full sm:w-64">
            <Search className="w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-[#958ea0]" />
            <input
              type="text"
              dir="auto"
              value={filterWorkQuery}
              onChange={(e) => setFilterWorkQuery(e.target.value)}
              placeholder="Search in artist songs..."
              className="w-full h-9 pl-9 pr-3 text-xs bg-[#191c1e]/70 border border-white/10 rounded-full text-white placeholder:text-[#958ea0] focus:outline-none focus:border-[#8B5CF6]"
            />
          </div>
        </div>
      </div>

      {/* Main Content (Top Tracks + Fans Also Like / Albums) */}
      <div className={`px-5 sm:px-8 mt-6 grid grid-cols-1 ${relatedArtists.length > 0 ? 'md:grid-cols-12' : ''} gap-8`}>
        {/* Left Area: Tracks or Albums */}
        <div className={`${relatedArtists.length > 0 ? 'md:col-span-8' : 'w-full'} flex flex-col gap-5`}>
          {activeTab === 'albums' && albums.length > 0 ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {albums.map((album) => (
                <div
                  key={album.id}
                  onClick={() => album.tracks[0] && playTrack(album.tracks[0], album.tracks)}
                  className="glass-panel p-4 rounded-2xl flex items-center gap-4 hover:bg-white/10 transition-all cursor-pointer group"
                >
                  <div className="w-16 h-16 rounded-xl overflow-hidden flex-shrink-0 bg-[#282a2c]">
                    <img src={album.coverImage} alt={album.title} className="w-full h-full object-cover" />
                  </div>
                  <div className="truncate flex-1" dir="auto">
                    <h4 className="text-sm font-semibold text-white group-hover:text-[#d0bcff] transition-colors truncate">
                      {album.title}
                    </h4>
                    {album.description && <p className="text-xs text-[#958ea0] truncate">{album.description}</p>}
                    <span className="text-[11px] text-[#d0bcff] font-mono mt-1 inline-block">
                      {album.trackCount || album.tracks.length} tracks • Play Album
                    </span>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="flex flex-col gap-2">
              {filteredTracks.map((track, idx) => {
                const isCurrent = currentTrack?.id === track.id || currentTrack?.videoId === track.videoId;
                const isLiked = likedTrackIds.has(track.id);
                const isDownloaded = downloadedTrackIds.has(track.id);

                return (
                  <div
                    key={track.id || idx}
                    onClick={() => playTrack(track, filteredTracks)}
                    className={`flex items-center p-3 rounded-2xl hover:bg-white/10 transition-all cursor-pointer group border ${
                      isCurrent
                        ? 'bg-[#8B5CF6]/20 border-[#8B5CF6]/50 shadow-[0_0_20px_rgba(139,92,246,0.25)]'
                        : 'bg-[#191c1e]/60 border-white/5 hover:border-white/15'
                    }`}
                  >
                    <span className="w-6 text-center text-xs font-mono text-[#958ea0] group-hover:hidden">
                      {idx + 1}
                    </span>
                    <span className="w-6 text-center hidden group-hover:flex items-center justify-center">
                      <Play className="w-3.5 h-3.5 fill-current text-[#d0bcff]" />
                    </span>

                    <div className="w-12 h-12 rounded-xl overflow-hidden flex-shrink-0 ml-1 bg-[#282a2c]">
                      <img src={track.thumbnail} alt={track.title} className="w-full h-full object-cover" />
                    </div>

                    <div className="ml-3.5 flex-grow truncate min-w-0 pr-2" dir="auto">
                      <h3 className={`text-sm font-semibold truncate ${isCurrent ? 'text-[#d0bcff]' : 'text-white'}`}>
                        {track.title}
                      </h3>
                      <p className="text-xs text-[#958ea0] truncate">
                        {track.artist} {track.album && track.album !== 'Single' ? `• ${track.album}` : ''}
                      </p>
                    </div>

                    {/* Right Tools (Download + Like + Duration) */}
                    <div className="flex items-center gap-2.5 text-[#958ea0] flex-shrink-0 ml-2">
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          if (isDownloaded) removeDownloadedTrack(track.id);
                          else downloadTrack(track);
                        }}
                        className={`p-1.5 rounded-full hover:bg-white/10 transition-colors ${
                          isDownloaded ? 'text-[#d0bcff]' : 'hover:text-white'
                        }`}
                        title={isDownloaded ? 'Cached Offline' : 'Download for Offline'}
                      >
                        {isDownloaded ? <Check className="w-4 h-4 text-emerald-400" /> : <DownloadCloud className="w-4 h-4" />}
                      </button>

                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          toggleLike(track.id);
                        }}
                        className={`p-1.5 rounded-full hover:bg-white/10 hover:text-white transition-colors ${
                          isLiked ? 'text-[#8B5CF6]' : ''
                        }`}
                        aria-label="Like"
                      >
                        <Heart className={`w-4 h-4 ${isLiked ? 'fill-current' : ''}`} />
                      </button>

                      <span className="text-xs font-mono w-11 text-right">
                        {track.durationFormatted || '3:30'}
                      </span>
                    </div>
                  </div>
                );
              })}

              {filteredTracks.length === 0 && (
                <div className="text-center py-12 glass-panel rounded-2xl p-6 text-[#958ea0]">
                  <p className="text-sm">
                    {filterWorkQuery ? `No songs match "${filterWorkQuery}"` : 'No tracks currently found.'}
                  </p>
                </div>
              )}
            </div>
          )}

          {/* Artist Bio Section */}
          {currentArtist.bio && (
            <div className="mt-4 p-5 rounded-2xl bg-[#191c1e]/70 border border-white/5">
              <h3 className="text-sm font-bold text-white mb-2 flex items-center gap-2">
                <Sparkles className="w-4 h-4 text-[#d0bcff]" />
                About {currentArtist.name}
              </h3>
              <p className="text-xs sm:text-sm text-[#cbc3d7] leading-relaxed whitespace-pre-line">
                {currentArtist.bio}
              </p>
            </div>
          )}
        </div>

        {/* Right Area: Fans Also Like & Discovery */}
        {relatedArtists.length > 0 && (
          <div className="md:col-span-4 flex flex-col gap-4">
            <h2 className="text-base font-bold text-white flex items-center gap-2">
              <Users className="w-4 h-4 text-[#d0bcff]" />
              Similar Artists
            </h2>
            <div className="flex md:flex-col gap-3 overflow-x-auto hide-scrollbar pb-2">
              {relatedArtists.map((rel) => (
                <div
                  key={rel.id}
                  onClick={() => setScreen({ type: 'artist', artistId: rel.id })}
                  className="glass-panel hover:bg-white/10 rounded-2xl p-3.5 flex flex-col md:flex-row items-center gap-3.5 min-w-[140px] md:min-w-0 flex-shrink-0 md:flex-shrink cursor-pointer group transition-all"
                >
                  <div className="w-14 h-14 rounded-full overflow-hidden flex-shrink-0 border border-[#d0bcff]/30 shadow-[0_0_15px_rgba(139,92,246,0.25)] bg-[#282a2c]">
                    <img src={rel.avatar} alt={rel.name} className="w-full h-full object-cover" />
                  </div>
                  <div className="text-center md:text-left truncate w-full" dir="auto">
                    <h4 className="text-sm font-semibold text-white group-hover:text-[#d0bcff] transition-colors truncate">
                      {rel.name}
                    </h4>
                    <p className="text-xs text-[#958ea0]">{rel.role || 'Artist'}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

