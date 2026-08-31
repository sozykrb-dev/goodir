import { Track, SearchResult, Artist, Playlist } from '../types';
import { PRESET_TRACKS, PLAYLISTS, ARTISTS } from '../data/mockData';

// Client-Side In-Memory Cache for ultra fast navigation and zero lag
const clientCache = new Map<string, { data: any; expires: number }>();

function getCached<T>(key: string): T | null {
  const item = clientCache.get(key);
  if (!item) return null;
  if (Date.now() > item.expires) {
    clientCache.delete(key);
    return null;
  }
  return item.data as T;
}

function setCached<T>(key: string, data: T, ttlMs = 5 * 60 * 1000): void {
  clientCache.set(key, { data, expires: Date.now() + ttlMs });
}

export async function clearAllAppCaches(): Promise<void> {
  clientCache.clear();
  try {
    await fetch('/api/innertube/clear-cache', { method: 'POST' });
  } catch (e) {
    console.warn('Failed to clear server cache:', e);
  }
}

// Helper to sanitize title client-side and extract clean song name & artist
export function sanitizeSongTitle(rawTitle: string, rawArtist: string = ''): { title: string; artist: string } {
  if (!rawTitle) return { title: 'Unknown Song', artist: rawArtist || 'Various Artists' };

  let title = rawTitle;
  let artist = rawArtist || '';

  // 1. Remove all common video/audio suffixes, junk brackets, resolution tags, official badges
  const noisePatterns = [
    /\s*\[\s*(Official\s*(Music\s*)?Video|Official\s*Audio|Official\s*Lyric\s*Video|Lyric\s*Video|HD|HQ|4K|Visualizer|Clip\s*Officiel|فيديو\s*كليب|كليب|النسخة\s*الأصلية|أوديو|رسمي|أغنية|حصرياً|حصريا|بدون\s*موسيقى|Music\s*Video|Audio|Lyrics)\s*\]/gi,
    /\s*\(\s*(Official\s*(Music\s*)?Video|Official\s*Audio|Official\s*Lyric\s*Video|Lyric\s*Video|HD|HQ|4K|Visualizer|Clip\s*Officiel|فيديو\s*كليب|كليب|النسخة\s*الأصلية|أوديو|رسمي|أغنية|حصرياً|حصريا|بدون\s*موسيقى|Music\s*Video|Audio|Lyrics|Remastered|Live|Video|Visualizer)\s*\)/gi,
    /\s*\|\s*(Official\s*(Music\s*)?Video|Official\s*Audio|فيديو\s*كليب|Rotana|Mazzika|Sony Music|مزيكا|روتانا|Craft\s*Media|Nogoum\s*FM|YouTube).*/gi,
    /\s*\(Prod\.?\s*by\s*[^)]+\)/gi,
    /\s*\[Prod\.?\s*by\s*[^\]]+\)/gi,
    /\s*Prod\.?\s*by\s*[^\s|-]+/gi,
    /\s*-\s*(Official\s*Video|Music\s*Video|Official\s*Audio|Lyric\s*Video).*/gi,
  ];

  for (const pat of noisePatterns) {
    title = title.replace(pat, '');
  }

  // 2. Handle multilingual titles split by | or / e.g. "FL EX - Sahrwly | فليكس - سحرولي"
  if (title.includes(' | ')) {
    const parts = title.split(' | ');
    const arabicPart = parts.find((p) => /[\u0600-\u06FF]/.test(p));
    title = arabicPart ? arabicPart.trim() : parts[0].trim();
  } else if (title.includes(' / ')) {
    const parts = title.split(' / ');
    const arabicPart = parts.find((p) => /[\u0600-\u06FF]/.test(p));
    title = arabicPart ? arabicPart.trim() : parts[0].trim();
  }

  // 3. Extract Artist and Song Title if title is "Artist - Song" or "Song - Artist"
  const dashSeps = [' - ', ' – ', ' — ', ' : '];
  for (const sep of dashSeps) {
    if (title.includes(sep)) {
      const parts = title.split(sep).map((p) => p.trim()).filter(Boolean);
      if (parts.length >= 2) {
        const left = parts[0];
        const right = parts.slice(1).join(' - ');

        // Check if artist matches left part
        if (artist && (left.toLowerCase().includes(artist.toLowerCase()) || artist.toLowerCase().includes(left.toLowerCase()))) {
          title = right;
        } else if (artist && (right.toLowerCase().includes(artist.toLowerCase()) || artist.toLowerCase().includes(right.toLowerCase()))) {
          title = left;
        } else if (!artist || artist === 'Various Artists' || artist.includes('Topic') || artist.includes('VEVO')) {
          artist = left;
          title = right;
        } else {
          title = right;
        }
        break;
      }
    }
  }

  // Clean artist if it contains " - Topic" or "VEVO" or "Official"
  artist = artist.replace(/\s*-\s*Topic/gi, '').replace(/\s*VEVO/gi, '').replace(/\s*Official/gi, '').trim();

  // Strip remaining leading/trailing quotes and punctuation
  title = title.replace(/^["'«“]+|["'»”]+$/g, '').replace(/^[-–—:\s]+|[-–—:\s]+$/g, '').trim();

  return {
    title: title || rawTitle,
    artist: artist || rawArtist || 'Various Artists',
  };
}

export async function searchInnerTube(query: string, filter: string = 'all'): Promise<SearchResult> {
  if (!query.trim()) {
    return { tracks: [], artists: [], playlists: [] };
  }

  const qLower = query.toLowerCase().trim();
  const cacheKey = `search_${qLower}_${filter}`;
  const cached = getCached<SearchResult>(cacheKey);
  if (cached) return cached;

  const matchingArtists = Object.values(ARTISTS).filter((a) =>
    a.name.toLowerCase().includes(qLower)
  );

  const matchingPlaylists = Object.values(PLAYLISTS).filter(
    (p) =>
      p.title.toLowerCase().includes(qLower) ||
      p.description?.toLowerCase().includes(qLower)
  );

  try {
    const res = await fetch(`/api/innertube/search?q=${encodeURIComponent(query)}&filter=${encodeURIComponent(filter)}`);
    if (res.ok) {
      const data = await res.json();
      if (data.tracks && data.tracks.length > 0) {
        const seen = new Set<string>();
        const combinedTracks: Track[] = [];

        // Add fetched live tracks from YouTube / InnerTube first (clean title applied)
        for (const t of data.tracks) {
          const key = (t.videoId || t.title).toLowerCase();
          if (!seen.has(key)) {
            seen.add(key);
            const { title: cleanTitle, artist: cleanArtist } = sanitizeSongTitle(t.title, t.artist);
            combinedTracks.push({
              ...t,
              title: cleanTitle,
              artist: cleanArtist,
            });
          }
        }

        // Synthesize dynamic artist cards if not already in local catalog
        const dynamicArtists: Artist[] = [...matchingArtists];
        const artistMap = new Map<string, Track>();
        for (const t of combinedTracks) {
          if (
            t.artist &&
            t.artist !== 'Various Artists' &&
            !dynamicArtists.some((a) => a.name.toLowerCase() === t.artist.toLowerCase())
          ) {
            if (!artistMap.has(t.artist)) {
              artistMap.set(t.artist, t);
            }
          }
        }

        artistMap.forEach((sampleTrack, artistName) => {
          if (dynamicArtists.length < 8) {
            dynamicArtists.push({
              id: `artist-dyn-${encodeURIComponent(artistName)}`,
              name: artistName,
              avatar: sampleTrack.thumbnail,
              bannerImage: sampleTrack.thumbnail,
              monthlyListeners: '',
              isVerified: false,
              bio: '',
              topTracks: combinedTracks.filter((t) => t.artist === artistName),
              albums: [],
            });
          }
        });

        const result: SearchResult = {
          tracks: combinedTracks,
          artists: dynamicArtists,
          playlists: matchingPlaylists,
        };

        setCached(cacheKey, result, 5 * 60 * 1000);
        return result;
      }
    }
  } catch (err) {
    console.warn('Search fetch notice, falling back to local matches:', err);
  }

  // Fallback to local catalog
  const matchingPresets = PRESET_TRACKS.filter(
    (t) =>
      t.title.toLowerCase().includes(qLower) ||
      t.artist.toLowerCase().includes(qLower) ||
      (t.album && t.album.toLowerCase().includes(qLower))
  );

  const fallbackResult: SearchResult = {
    tracks: matchingPresets,
    artists: matchingArtists,
    playlists: matchingPlaylists,
  };
  return fallbackResult;
}

export async function fetchSearchSuggestions(query: string): Promise<string[]> {
  if (!query.trim() || query.length < 2) return [];

  const cacheKey = `sug_${query.toLowerCase()}`;
  const cached = getCached<string[]>(cacheKey);
  if (cached) return cached;

  try {
    const res = await fetch(`/api/innertube/suggestions?q=${encodeURIComponent(query)}`);
    if (res.ok) {
      const data = await res.json();
      if (Array.isArray(data.suggestions)) {
        setCached(cacheKey, data.suggestions, 10 * 60 * 1000);
        return data.suggestions;
      }
    }
  } catch (e) {
    // fallback
  }

  return [];
}

export async function fetchLyrics(track: Track): Promise<{ plainLyrics?: string; syncedLyrics?: { time: number; text: string }[] }> {
  if (track.syncedLyrics && track.syncedLyrics.length > 0) {
    return {
      plainLyrics: track.lyrics,
      syncedLyrics: track.syncedLyrics,
    };
  }

  const cacheKey = `lyrics_${track.title.toLowerCase()}_${track.artist.toLowerCase()}`;
  const cached = getCached<any>(cacheKey);
  if (cached) return cached;

  try {
    const res = await fetch(`/api/innertube/lyrics?track=${encodeURIComponent(track.title)}&artist=${encodeURIComponent(track.artist)}`);
    if (res.ok) {
      const data = await res.json();
      if (data.plainLyrics || data.syncedLyrics) {
        const payload = {
          plainLyrics: data.plainLyrics || track.lyrics,
          syncedLyrics: data.syncedLyrics || track.syncedLyrics,
        };
        setCached(cacheKey, payload, 60 * 60 * 1000);
        return payload;
      }
    }
  } catch (e) {
    // continue
  }

  if (track.lyrics) {
    const lines = track.lyrics.split('\n').filter((l) => l.trim().length > 0);
    const interval = Math.max(4, Math.floor(track.duration / (lines.length + 1)));
    const syntheticSynced = lines.map((text, idx) => ({
      time: idx * interval,
      text,
    }));
    return {
      plainLyrics: track.lyrics,
      syncedLyrics: syntheticSynced,
    };
  }

  return {
    plainLyrics: `[Instrumental Track / Lyrics Not Available]\nEnjoy high-fidelity streaming on Nova Music.`,
  };
}

export async function fetchArtistDetails(artistId: string, artistName?: string): Promise<Artist | null> {
  const lookupName = artistName || (artistId.startsWith('artist-dyn-') ? decodeURIComponent(artistId.replace('artist-dyn-', '')) : artistId.startsWith('channel-') ? artistId.replace('channel-', '') : artistId);
  const cacheKey = `art_${lookupName.toLowerCase()}`;
  const cached = getCached<Artist>(cacheKey);
  if (cached) return cached;

  try {
    const res = await fetch(`/api/innertube/artist?id=${encodeURIComponent(artistId)}&name=${encodeURIComponent(lookupName)}`);
    if (res.ok) {
      const data = await res.json();
      if (data.artist) {
        setCached(cacheKey, data.artist, 20 * 60 * 1000);
        return data.artist;
      }
    }
  } catch (err) {
    console.warn('Artist details fetch error:', err);
  }

  if (ARTISTS[artistId]) {
    return ARTISTS[artistId];
  }

  return null;
}

// InnerTune Smart Radio / Next Queue Algorithm
export async function fetchRadioNextQueue(videoId: string, playlistId?: string): Promise<Track[]> {
  if (!videoId) return [];
  const cacheKey = `radio_next_${videoId}_${playlistId || ''}`;
  const cached = getCached<Track[]>(cacheKey);
  if (cached) return cached;

  try {
    const res = await fetch(`/api/innertube/next?videoId=${encodeURIComponent(videoId)}&playlistId=${encodeURIComponent(playlistId || '')}`);
    if (res.ok) {
      const data = await res.json();
      if (Array.isArray(data.tracks) && data.tracks.length > 0) {
        const cleaned = data.tracks.map((t: Track) => {
          const { title, artist } = sanitizeSongTitle(t.title, t.artist);
          return { ...t, title, artist };
        });
        setCached(cacheKey, cleaned, 15 * 60 * 1000);
        return cleaned;
      }
    }
  } catch (e) {
    console.warn('Failed to fetch radio next queue:', e);
  }

  return [];
}

export async function fetchRelatedTracks(track: Track): Promise<Track[]> {
  const cacheKey = `rel_${track.videoId || track.id}`;
  const cached = getCached<Track[]>(cacheKey);
  if (cached) return cached;

  try {
    const res = await fetch(
      `/api/innertube/related?videoId=${encodeURIComponent(track.videoId || '')}&artist=${encodeURIComponent(track.artist)}&title=${encodeURIComponent(track.title)}`
    );
    if (res.ok) {
      const data = await res.json();
      if (Array.isArray(data.tracks) && data.tracks.length > 0) {
        const cleaned = data.tracks.map((t: Track) => {
          const { title, artist } = sanitizeSongTitle(t.title, t.artist);
          return { ...t, title, artist };
        });
        setCached(cacheKey, cleaned, 15 * 60 * 1000);
        return cleaned;
      }
    }
  } catch (err) {
    console.warn('Related tracks fetch error:', err);
  }

  const sameArtist = PRESET_TRACKS.filter((t) => t.artist === track.artist && t.id !== track.id);
  const otherMatches = PRESET_TRACKS.filter((t) => t.artist !== track.artist && t.id !== track.id);
  return [...sameArtist, ...otherMatches];
}

export async function fetchEgyptianTrends(): Promise<Track[]> {
  const cacheKey = 'egyptian_trends_client';
  const cached = getCached<Track[]>(cacheKey);
  if (cached) return cached;

  try {
    const res = await fetch('/api/innertube/egyptian-trends');
    if (res.ok) {
      const data = await res.json();
      if (Array.isArray(data.tracks) && data.tracks.length > 0) {
        const cleaned = data.tracks.map((t: Track) => {
          const { title, artist } = sanitizeSongTitle(t.title, t.artist);
          return { ...t, title, artist };
        });
        setCached(cacheKey, cleaned, 15 * 60 * 1000);
        return cleaned;
      }
    }
  } catch (e) {
    console.warn('Egyptian trends fetch failed:', e);
  }

  return [];
}

export interface HomeFeedData {
  quickPicks: Track[];
  trending: Track[];
  newReleases: Track[];
  moodTracks: Track[];
  similarToArtist?: { artist: string; tracks: Track[] };
}

export async function fetchHomeFeed(mood?: string, seedArtist?: string): Promise<HomeFeedData> {
  const cacheKey = `home_feed_v3_${mood || 'all'}_${seedArtist || 'none'}`;
  const cached = getCached<HomeFeedData>(cacheKey);
  if (cached) return cached;

  try {
    const params = new URLSearchParams();
    if (mood && mood !== 'all') params.append('mood', mood);
    if (seedArtist) params.append('seedArtist', seedArtist);

    const res = await fetch(`/api/innertube/home-feed?${params.toString()}`);
    if (res.ok) {
      const data = await res.json();
      const cleanList = (list: any[]) =>
        (list || []).map((t: Track) => {
          const { title, artist } = sanitizeSongTitle(t.title, t.artist);
          return { ...t, title, artist };
        });

      const quickPicks = cleanList(data.quickPicks || data.egyptian || []);
      const trending = cleanList(data.trending || []);
      const newReleases = cleanList(data.newReleases || []);
      const moodTracks = cleanList(data.moodTracks || []);
      
      let similarToArtist: { artist: string; tracks: Track[] } | undefined;
      if (data.similarToArtist && Array.isArray(data.similarToArtist.tracks)) {
        similarToArtist = {
          artist: data.similarToArtist.artist,
          tracks: cleanList(data.similarToArtist.tracks),
        };
      }

      const payload: HomeFeedData = {
        quickPicks,
        trending,
        newReleases,
        moodTracks,
        similarToArtist,
      };

      setCached(cacheKey, payload, 10 * 60 * 1000);
      return payload;
    }
  } catch (e) {
    console.warn('Home feed fetch failed:', e);
  }

  return {
    quickPicks: PRESET_TRACKS.slice(0, 8),
    trending: PRESET_TRACKS.slice(4, 12),
    newReleases: PRESET_TRACKS.slice(0, 6),
    moodTracks: [],
  };
}



