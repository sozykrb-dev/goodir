import express, { Request, Response } from 'express';
import path from 'path';
import { createServer as createViteServer } from 'vite';

const app = express();
const PORT = 3000;

app.use(express.json());

// ==========================================
// Fast In-Memory Cache (LRU / TTL) Engine
// ==========================================
interface CacheEntry<T> {
  data: T;
  expiresAt: number;
}

class FastMemoryCache {
  private cache = new Map<string, CacheEntry<any>>();
  private maxItems: number;

  constructor(maxItems = 500) {
    this.maxItems = maxItems;
  }

  get<T>(key: string): T | null {
    const entry = this.cache.get(key);
    if (!entry) return null;
    if (Date.now() > entry.expiresAt) {
      this.cache.delete(key);
      return null;
    }
    return entry.data as T;
  }

  set<T>(key: string, data: T, ttlMs: number): void {
    if (this.cache.size >= this.maxItems) {
      const oldestKey = this.cache.keys().next().value;
      if (oldestKey) this.cache.delete(oldestKey);
    }
    this.cache.set(key, {
      data,
      expiresAt: Date.now() + ttlMs,
    });
  }

  has(key: string): boolean {
    return this.get(key) !== null;
  }

  clear(): void {
    this.cache.clear();
  }
}

const memoryCache = new FastMemoryCache(1000);

app.post('/api/innertube/clear-cache', (req: Request, res: Response) => {
  memoryCache.clear();
  res.json({ success: true, message: 'All server cache cleared successfully' });
});

app.get('/api/innertube/clear-cache', (req: Request, res: Response) => {
  memoryCache.clear();
  res.json({ success: true, message: 'All server cache cleared successfully' });
});

// InnerTube Constants matching InnerTune / YouTube Music
const INNERTUBE_CLIENT = {
  clientName: 'WEB_REMIX',
  clientVersion: '1.20240318.01.00',
  hl: 'ar',
  gl: 'EG',
};

const INNERTUBE_HEADERS = {
  'Content-Type': 'application/json',
  'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
  'Referer': 'https://music.youtube.com/',
  'X-YouTube-Client-Name': '67',
  'X-YouTube-Client-Version': '1.20240318.01.00',
};

// Filter params used by InnerTune for YouTube Music InnerTube Search
const SEARCH_FILTER_PARAMS: Record<string, string> = {
  songs: 'EgWKAQIIAWoQEAMQBBAJEAoQBRAREBAQFA==',
  videos: 'EgWKAQIIAWoQEAMQBBAJEAoQBRAREBAQFQ==',
  albums: 'EgWKAQIIAWoQEAMQBBAJEAoQBRAREBAQEg==',
  artists: 'EgWKAQIIAWoQEAMQBBAJEAoQBRAREBAQEw==',
  playlists: 'EgWKAQIIAWoQEAMQBBAJEAoQBRAREBAQEA==',
};

// Helper to sanitize title and extract clean song title & artist like YouTube Music / InnerTune
function cleanSongTitle(rawTitle: string, rawArtist: string = ''): { title: string; artist: string } {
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

// Helper to determine if a video result is genuinely a musical song and not a video clip/interview/podcast
function isSongCandidate(rawTitle: string, durationInSeconds: number, rawArtist: string = ''): boolean {
  if (!rawTitle) return false;

  // Filter out overly long videos (e.g. 10+ minute full videos, interviews, podcasts, DJ 1-hour sets)
  if (durationInSeconds > 600 || durationInSeconds < 30) {
    return false;
  }

  const titleLower = rawTitle.toLowerCase();
  const artistLower = rawArtist.toLowerCase();

  // Words that indicate non-song video content
  const nonSongKeywords = [
    'podcast', 'بودكاست',
    'interview', 'مقابلة', 'لقاء', 'حوار',
    'reaction', 'ردة فعل', 'رياكشن',
    'behind the scenes', 'كواليس',
    'episode', 'حلقة', 'مسلسل', 'فيلم', 'movie', 'film',
    'trailer', 'اعلان', 'إعلان', 'برومو', 'promo',
    'full match', 'ملخص مباراة', 'اهداف', 'أهداف',
    'gameplay', 'walkthrough', 'العاب', 'ألعاب',
    'tutorial', 'شرح', 'طريقة', 'كيفية',
    'vlog', 'فلوج', 'يوميات',
    'shorts', 'تيك توك', 'tiktok',
    'تحدي', 'challenge',
    'live stream', 'بث مباشر',
    'توقعات', 'تحليل', 'اخبار', 'أخبار', 'news',
  ];

  for (const kw of nonSongKeywords) {
    if (titleLower.includes(kw) || artistLower.includes(kw)) {
      return false;
    }
  }

  return true;
}

// 1. YouTube Direct Scrape & InitialData Parser (Fast & Reliable)
async function searchYouTubeScrape(query: string): Promise<any[]> {
  const refinedQuery = /أغنية|اغنية|song|track|music|موسيقى|audio/i.test(query) ? query : `${query} song audio`;
  const url = `https://www.youtube.com/results?search_query=${encodeURIComponent(refinedQuery)}&sp=EgIQAQ%253D%253D`;
  const res = await fetch(url, {
    headers: {
      'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
      'Accept-Language': 'ar,en-US;q=0.9,en;q=0.8',
    },
    signal: AbortSignal.timeout(5000),
  });

  if (!res.ok) throw new Error(`YouTube Scrape failed: ${res.status}`);
  const html = await res.text();

  const match = html.match(/var ytInitialData = ({.*?});<\/script>/s) || html.match(/ytInitialData\s*=\s*({.+?});/);
  if (!match) return [];

  const data = JSON.parse(match[1]);
  const tracks: any[] = [];
  const seenIds = new Set<string>();

  function traverse(obj: any) {
    if (!obj || typeof obj !== 'object') return;

    if (obj.videoRenderer) {
      const v = obj.videoRenderer;
      const videoId = v.videoId;
      if (videoId && !seenIds.has(videoId)) {
        const rawTitle = v.title?.runs?.[0]?.text || v.title?.simpleText || 'Unknown Song';
        const rawArtist = v.ownerText?.runs?.[0]?.text || v.shortBylineText?.runs?.[0]?.text || 'Various Artists';
        const durationFormatted = v.lengthText?.simpleText || v.lengthText?.runs?.[0]?.text || '3:30';

        let duration = 210;
        if (durationFormatted.includes(':')) {
          const parts = durationFormatted.split(':').map(Number);
          if (parts.length === 2) duration = (parts[0] || 0) * 60 + (parts[1] || 0);
          else if (parts.length === 3) duration = (parts[0] || 0) * 3600 + (parts[1] || 0) * 60 + (parts[2] || 0);
        }

        if (isSongCandidate(rawTitle, duration, rawArtist)) {
          seenIds.add(videoId);
          const thumbs = v.thumbnail?.thumbnails || [];
          const thumbnail = thumbs[thumbs.length - 1]?.url || `https://i.ytimg.com/vi/${videoId}/hqdefault.jpg`;

          const { title, artist } = cleanSongTitle(rawTitle, rawArtist);

          tracks.push({
            id: `yt-${videoId}`,
            videoId,
            title,
            rawTitle,
            artist,
            album: 'Single',
            duration,
            durationFormatted,
            thumbnail,
            source: 'YouTube Music',
          });
        }
      }
    }

    for (const key of Object.keys(obj)) {
      if (Array.isArray(obj[key])) {
        obj[key].forEach(traverse);
      } else if (typeof obj[key] === 'object') {
        traverse(obj[key]);
      }
    }
  }

  traverse(data);
  return tracks;
}

// 2. InnerTube API Search with Filter Tokens (InnerTune Core Algorithm)
async function searchInnerTube(query: string, filter?: string): Promise<any[]> {
  const url = `https://music.youtube.com/youtubei/v1/search?alt=json`;
  const params = filter && SEARCH_FILTER_PARAMS[filter] ? SEARCH_FILTER_PARAMS[filter] : undefined;

  const res = await fetch(url, {
    method: 'POST',
    headers: INNERTUBE_HEADERS,
    body: JSON.stringify({
      context: { client: INNERTUBE_CLIENT },
      query,
      params,
    }),
    signal: AbortSignal.timeout(5000),
  });

  if (!res.ok) throw new Error(`InnerTube failed: ${res.status}`);
  const data = await res.json();
  const tracks: any[] = [];
  const seenIds = new Set<string>();

  function traverse(obj: any) {
    if (!obj || typeof obj !== 'object') return;

    if (obj.musicResponsiveListItemRenderer) {
      const item = obj.musicResponsiveListItemRenderer;
      try {
        const flexColumns = item.flexColumns || [];
        const titleRun = flexColumns[0]?.musicResponsiveListItemFlexColumnRenderer?.text?.runs?.[0];
        const rawTitle = titleRun?.text || 'Unknown Song';
        const videoId = titleRun?.navigationEndpoint?.watchEndpoint?.videoId || item.playlistItemData?.videoId;

        if (videoId && !seenIds.has(videoId)) {
          seenIds.add(videoId);
          let rawArtist = 'Various Artists';
          let album = 'Single';
          let durationFormatted = '3:30';
          let duration = 210;

          const secondColRuns = flexColumns[1]?.musicResponsiveListItemFlexColumnRenderer?.text?.runs || [];
          for (const run of secondColRuns) {
            if (run.navigationEndpoint?.browseEndpoint?.browseEndpointContextSupportedConfigs?.mainAppWebBrowseEndpointContextSupportedConfigs?.commandMetadata?.webCommandMetadata?.url?.includes('channel')) {
              rawArtist = run.text;
            } else if (run.text && run.text !== '•' && run.text !== rawArtist) {
              if (/^\d+:\d+$/.test(run.text)) {
                durationFormatted = run.text;
                const [min, sec] = run.text.split(':').map(Number);
                duration = (min || 0) * 60 + (sec || 0);
              } else {
                album = run.text;
              }
            }
          }

          const thumbs = item.thumbnail?.musicThumbnailRenderer?.thumbnail?.thumbnails || [];
          const thumbnail = thumbs[thumbs.length - 1]?.url || `https://i.ytimg.com/vi/${videoId}/hqdefault.jpg`;
          
          if (isSongCandidate(rawTitle, duration, rawArtist)) {
            const { title, artist } = cleanSongTitle(rawTitle, rawArtist);

            tracks.push({
              id: `yt-${videoId}`,
              videoId,
              title,
              rawTitle,
              artist,
              album: album || 'Single',
              duration,
              durationFormatted,
              thumbnail,
              source: 'YouTube Music (InnerTube)',
            });
          }
        }
      } catch (err) {
        // continue
      }
    }

    for (const key of Object.keys(obj)) {
      if (Array.isArray(obj[key])) {
        obj[key].forEach(traverse);
      } else if (typeof obj[key] === 'object') {
        traverse(obj[key]);
      }
    }
  }

  traverse(data);
  return tracks;
}

// 3. InnerTube Next Endpoint (Smart Radio & Automix Queue Algorithm from InnerTune)
async function fetchInnerTubeNextQueue(videoId: string, playlistId?: string): Promise<{ tracks: any[]; lyricsBrowseId?: string }> {
  const cacheKey = `next_${videoId}_${playlistId || ''}`;
  const cached = memoryCache.get<{ tracks: any[]; lyricsBrowseId?: string }>(cacheKey);
  if (cached) return cached;

  const url = `https://music.youtube.com/youtubei/v1/next?alt=json`;
  const res = await fetch(url, {
    method: 'POST',
    headers: INNERTUBE_HEADERS,
    body: JSON.stringify({
      context: { client: INNERTUBE_CLIENT },
      videoId,
      playlistId: playlistId || `RDAMVM${videoId}`,
      isAudioOnly: true,
    }),
    signal: AbortSignal.timeout(5000),
  });

  if (!res.ok) throw new Error(`InnerTube Next failed: ${res.status}`);
  const data = await res.json();
  const tracks: any[] = [];
  const seenIds = new Set<string>([videoId]);
  let lyricsBrowseId: string | undefined;

  function traverseNext(obj: any) {
    if (!obj || typeof obj !== 'object') return;

    // Check for Lyrics Tab BrowseId
    if (obj.tabRenderer && obj.tabRenderer.title === 'Lyrics' && obj.tabRenderer.endpoint?.browseEndpoint?.browseId) {
      lyricsBrowseId = obj.tabRenderer.endpoint.browseEndpoint.browseId;
    }

    // Check for playlistPanelVideoRenderer items (the exact Up-Next Automix queue)
    if (obj.playlistPanelVideoRenderer) {
      const item = obj.playlistPanelVideoRenderer;
      const vId = item.videoId;
      if (vId && !seenIds.has(vId)) {
        seenIds.add(vId);
        const rawTitle = item.title?.runs?.[0]?.text || item.title?.simpleText || 'Unknown Song';
        const rawArtist = item.shortBylineText?.runs?.[0]?.text || item.longBylineText?.runs?.[0]?.text || 'Various Artists';
        const durationFormatted = item.lengthText?.runs?.[0]?.text || item.lengthText?.simpleText || '3:30';
        
        let duration = 210;
        if (durationFormatted.includes(':')) {
          const parts = durationFormatted.split(':').map(Number);
          if (parts.length === 2) duration = (parts[0] || 0) * 60 + (parts[1] || 0);
          else if (parts.length === 3) duration = (parts[0] || 0) * 3600 + (parts[1] || 0) * 60 + (parts[2] || 0);
        }

        const thumbs = item.thumbnail?.thumbnails || [];
        const thumbnail = thumbs[thumbs.length - 1]?.url || `https://i.ytimg.com/vi/${vId}/hqdefault.jpg`;
        const { title, artist } = cleanSongTitle(rawTitle, rawArtist);

        tracks.push({
          id: `yt-${vId}`,
          videoId: vId,
          title,
          rawTitle,
          artist,
          album: 'Single',
          duration,
          durationFormatted,
          thumbnail,
          source: 'YouTube Music Radio',
        });
      }
    }

    for (const key of Object.keys(obj)) {
      if (Array.isArray(obj[key])) {
        obj[key].forEach(traverseNext);
      } else if (typeof obj[key] === 'object') {
        traverseNext(obj[key]);
      }
    }
  }

  traverseNext(data);

  const result = { tracks, lyricsBrowseId };
  memoryCache.set(cacheKey, result, 15 * 60 * 1000); // 15 mins TTL
  return result;
}

// 4. Piped Multi-Instance Fallback
async function searchPipedNewPipe(query: string): Promise<any[]> {
  const instances = [
    'https://pipedapi.kavin.rocks',
    'https://api.piped.privacydev.net',
    'https://piped-api.garudalinux.org',
  ];

  for (const inst of instances) {
    try {
      const res = await fetch(`${inst}/search?q=${encodeURIComponent(query)}&filter=music_songs`, {
        signal: AbortSignal.timeout(3000),
      });
      if (res.ok) {
        const data = await res.json();
        if (data.items && data.items.length > 0) {
          return data.items
            .filter((item: any) => (item.type === 'stream' || item.url?.includes('watch?v=')) && isSongCandidate(item.title, item.duration || 210, item.uploaderName))
            .map((item: any) => {
              const videoId = item.url ? item.url.replace('/watch?v=', '') : item.id;
              const duration = item.duration || 210;
              const mins = Math.floor(duration / 60);
              const secs = duration % 60;
              const durationFormatted = `${mins}:${secs < 10 ? '0' : ''}${secs}`;
              const { title, artist } = cleanSongTitle(item.title, item.uploaderName);

              return {
                id: `yt-${videoId}`,
                videoId,
                title,
                rawTitle: item.title,
                artist,
                album: 'Single',
                duration,
                durationFormatted,
                thumbnail: item.thumbnail || `https://i.ytimg.com/vi/${videoId}/hqdefault.jpg`,
                source: 'NewPipe / Piped',
              };
            });
        }
      }
    } catch (e) {
      // try next instance
    }
  }

  return [];
}

// YouTube Music Home Feed Algorithm (InnerTube browse + personalized sections)
async function browseInnerTubeHome(mood?: string, seedArtist?: string): Promise<{
  quickPicks: any[];
  trending: any[];
  newReleases: any[];
  moodTracks: any[];
  similarToArtist?: { artist: string; tracks: any[] };
}> {
  const cacheKey = `ytm_home_v3_${mood || 'all'}_${seedArtist || 'none'}`;
  const cached = memoryCache.get<{
    quickPicks: any[];
    trending: any[];
    newReleases: any[];
    moodTracks: any[];
    similarToArtist?: { artist: string; tracks: any[] };
  }>(cacheKey);
  if (cached) return cached;

  let quickPicks: any[] = [];
  let trending: any[] = [];
  let newReleases: any[] = [];
  let moodTracks: any[] = [];
  let similarToArtist: { artist: string; tracks: any[] } | undefined;

  const seenIds = new Set<string>();

  // 1. Try to fetch official InnerTube browse endpoint for FEmusic_home
  try {
    const browseRes = await fetch('https://music.youtube.com/youtubei/v1/browse?alt=json', {
      method: 'POST',
      headers: INNERTUBE_HEADERS,
      body: JSON.stringify({
        context: { client: INNERTUBE_CLIENT },
        browseId: 'FEmusic_home',
      }),
      signal: AbortSignal.timeout(4000),
    });

    if (browseRes.ok) {
      const browseData = await browseRes.json();
      const extractedTracks: any[] = [];

      function extractHomeShelves(obj: any) {
        if (!obj || typeof obj !== 'object') return;
        if (obj.musicResponsiveListItemRenderer) {
          const item = obj.musicResponsiveListItemRenderer;
          const flexColumns = item.flexColumns || [];
          const titleRun = flexColumns[0]?.musicResponsiveListItemFlexColumnRenderer?.text?.runs?.[0];
          const rawTitle = titleRun?.text || '';
          const videoId = titleRun?.navigationEndpoint?.watchEndpoint?.videoId || item.playlistItemData?.videoId;

          if (videoId && !seenIds.has(videoId)) {
            seenIds.add(videoId);
            let rawArtist = 'Various Artists';
            let album = 'Single';
            let durationFormatted = '3:30';
            let duration = 210;

            const secondColRuns = flexColumns[1]?.musicResponsiveListItemFlexColumnRenderer?.text?.runs || [];
            for (const run of secondColRuns) {
              if (run.navigationEndpoint?.browseEndpoint) {
                rawArtist = run.text;
              } else if (run.text && run.text !== '•' && run.text !== rawArtist) {
                if (/^\d+:\d+$/.test(run.text)) {
                  durationFormatted = run.text;
                  const [min, sec] = run.text.split(':').map(Number);
                  duration = (min || 0) * 60 + (sec || 0);
                } else {
                  album = run.text;
                }
              }
            }

            const thumbs = item.thumbnail?.musicThumbnailRenderer?.thumbnail?.thumbnails || [];
            const thumbnail = thumbs[thumbs.length - 1]?.url || `https://i.ytimg.com/vi/${videoId}/hqdefault.jpg`;
            const { title, artist } = cleanSongTitle(rawTitle, rawArtist);

            extractedTracks.push({
              id: `yt-${videoId}`,
              videoId,
              title,
              rawTitle,
              artist,
              album: album || 'Single',
              duration,
              durationFormatted,
              thumbnail,
              source: 'YouTube Music Home',
            });
          }
        }

        for (const key of Object.keys(obj)) {
          if (Array.isArray(obj[key])) {
            obj[key].forEach(extractHomeShelves);
          } else if (typeof obj[key] === 'object') {
            extractHomeShelves(obj[key]);
          }
        }
      }

      extractHomeShelves(browseData);
      if (extractedTracks.length > 0) {
        quickPicks = extractedTracks.slice(0, 10);
        trending = extractedTracks.slice(10, 20);
        newReleases = extractedTracks.slice(20, 30);
      }
    }
  } catch (e) {
    // fallback below
  }

  // 2. High-Quality Multi-Tier Fallback if InnerTube browse gave sparse results
  if (quickPicks.length < 8) {
    const quickPickQueries = [
      'أغاني مصرية هادئة وشعبية توب تريند',
      'عمرو دياب حماقي ويجز كايروكي تامر عاشور',
      'Top Arabic Hits',
    ];
    for (const q of quickPickQueries) {
      const results = await searchYouTubeScrape(q).catch(() => []);
      for (const t of results) {
        if (!seenIds.has(t.videoId)) {
          seenIds.add(t.videoId);
          quickPicks.push(t);
        }
      }
      if (quickPicks.length >= 12) break;
    }
  }

  if (trending.length < 8) {
    const trendingQueries = [
      'أفضل الأغاني المصرية 2024 الأكثر رواجاً',
      'Egyptian Trending Music Hits',
    ];
    for (const q of trendingQueries) {
      const results = await searchYouTubeScrape(q).catch(() => []);
      for (const t of results) {
        if (!seenIds.has(t.videoId)) {
          seenIds.add(t.videoId);
          trending.push(t);
        }
      }
      if (trending.length >= 12) break;
    }
  }

  if (newReleases.length < 8) {
    const newReleasesQueries = [
      'أجدد كليبات وأغاني 2024',
      'New Arab Releases Song',
    ];
    for (const q of newReleasesQueries) {
      const results = await searchYouTubeScrape(q).catch(() => []);
      for (const t of results) {
        if (!seenIds.has(t.videoId)) {
          seenIds.add(t.videoId);
          newReleases.push(t);
        }
      }
      if (newReleases.length >= 12) break;
    }
  }

  // 3. Mood tracks query if mood is specified
  if (mood && mood !== 'all') {
    const moodQueryMap: Record<string, string> = {
      Energize: 'أغاني حماسية وطاقة عالية Workout Motivation Arab Hits',
      'Feel good': 'أغاني مبهجة وفرحة Feel Good Arabic Songs',
      Relax: 'أغاني روقان واسترخاء Chill Arabic Acoustic Lo-Fi',
      Workout: 'أغاني حماس تمرين وجيم Workout Gym Arab Hits',
      Commute: 'أغاني طريق وسفر وموسيقى Road Trip Arabic Playlist',
      Focus: 'موسيقى تركيز ودراسة هادئة Study Focus Instrumental Ambient',
      Party: 'أغاني حفلات وأفراح ودبكة Party Dance Arab Remix',
    };
    const moodQuery = moodQueryMap[mood] || `${mood} Arabic Music`;
    const moodResults = await searchYouTubeScrape(moodQuery).catch(() => []);
    moodTracks = moodResults.filter((t) => isSongCandidate(t.title, t.duration, t.artist)).slice(0, 12);
  }

  // 4. Personalized "Similar to [Artist]" Section if seedArtist provided
  if (seedArtist && seedArtist.trim().length > 0) {
    try {
      const simResults = await searchYouTubeScrape(`${seedArtist} أجمل الأغاني`).catch(() => []);
      const validSim = simResults.filter((t) => !seenIds.has(t.videoId)).slice(0, 10);
      if (validSim.length > 0) {
        similarToArtist = {
          artist: seedArtist,
          tracks: validSim,
        };
      }
    } catch {}
  }

  const finalPayload = {
    quickPicks: quickPicks.slice(0, 12),
    trending: trending.slice(0, 12),
    newReleases: newReleases.slice(0, 12),
    moodTracks,
    similarToArtist,
  };

  memoryCache.set(cacheKey, finalPayload, 15 * 60 * 1000); // 15 mins cache
  return finalPayload;
}

// Home Feed Endpoint (Cached & Algorithm-Driven)
app.get('/api/innertube/home-feed', async (req: Request, res: Response) => {
  const mood = (req.query.mood as string) || '';
  const seedArtist = (req.query.seedArtist as string) || '';

  try {
    const data = await browseInnerTubeHome(mood, seedArtist);
    res.json(data);
  } catch (err: any) {
    console.error('Home feed error:', err);
    res.json({
      quickPicks: [],
      trending: [],
      newReleases: [],
      moodTracks: [],
    });
  }
});

// Search endpoint with multi-tier fallbacks & Filter Support
app.get('/api/innertube/search', async (req: Request, res: Response) => {
  const query = (req.query.q as string) || '';
  const filter = (req.query.filter as string) || 'all';

  if (!query.trim()) {
    return res.json({ tracks: [], query });
  }

  const cacheKey = `search_${query.toLowerCase()}_${filter}`;
  const cached = memoryCache.get<any[]>(cacheKey);
  if (cached) {
    return res.json({ tracks: cached, query, fromCache: true });
  }

  try {
    let tracks: any[] = [];

    // 1. Try InnerTube Filtered Search if filter is specific
    if (filter !== 'all' && SEARCH_FILTER_PARAMS[filter]) {
      tracks = await searchInnerTube(query, filter).catch(() => []);
    }

    // 2. Try YouTube Scraper (Ultra Fast for Arabic & Global queries)
    if (tracks.length === 0) {
      tracks = await searchYouTubeScrape(query).catch(() => []);
    }

    // 3. Fallback to general InnerTube
    if (tracks.length === 0) {
      tracks = await searchInnerTube(query).catch(() => []);
    }

    // 4. Fallback to Piped
    if (tracks.length === 0) {
      tracks = await searchPipedNewPipe(query).catch(() => []);
    }

    const finalTracks = tracks.slice(0, 35);
    memoryCache.set(cacheKey, finalTracks, 5 * 60 * 1000); // 5 min cache

    res.json({
      tracks: finalTracks,
      query,
      count: finalTracks.length,
    });
  } catch (error: any) {
    console.error('Search endpoint error:', error?.message);
    res.json({ tracks: [], query, error: error?.message });
  }
});

// InnerTube Next Automix / Radio Endpoint (InnerTune Core Algorithm)
app.get('/api/innertube/next', async (req: Request, res: Response) => {
  const videoId = (req.query.videoId as string) || '';
  const playlistId = (req.query.playlistId as string) || '';

  if (!videoId) {
    return res.json({ tracks: [] });
  }

  try {
    const { tracks, lyricsBrowseId } = await fetchInnerTubeNextQueue(videoId, playlistId);
    if (tracks.length > 0) {
      return res.json({ tracks, lyricsBrowseId, videoId });
    }

    // Fallback if Next endpoint fails: perform related search
    const fallbackTracks = await searchYouTubeScrape(`${videoId} similar radio mix`).catch(() => []);
    res.json({ tracks: fallbackTracks.slice(0, 20), videoId });
  } catch (e: any) {
    console.warn('Next endpoint fallback:', e?.message);
    res.json({ tracks: [], videoId, error: e?.message });
  }
});

// Related Songs & Radio Recommendation Endpoint
app.get('/api/innertube/related', async (req: Request, res: Response) => {
  const videoId = (req.query.videoId as string) || '';
  const artist = (req.query.artist as string) || '';
  const title = (req.query.title as string) || '';

  const cacheKey = `rel_${videoId}_${artist}_${title}`;
  const cached = memoryCache.get<any[]>(cacheKey);
  if (cached) {
    return res.json({ tracks: cached, videoId, artist });
  }

  try {
    // Try InnerTube Next queue first for exact YouTube Music algorithm
    if (videoId) {
      try {
        const nextQueue = await fetchInnerTubeNextQueue(videoId);
        if (nextQueue.tracks.length > 0) {
          memoryCache.set(cacheKey, nextQueue.tracks, 15 * 60 * 1000);
          return res.json({ tracks: nextQueue.tracks, videoId, artist });
        }
      } catch {}
    }

    const searchTerms = [
      artist && title ? `${artist} ${title} similar songs` : '',
      artist ? `${artist} top songs` : '',
      title ? `${title} radio mix` : '',
      'trending music hits',
    ].filter(Boolean);

    let relatedTracks: any[] = [];

    for (const term of searchTerms) {
      if (!term) continue;
      const found = await searchYouTubeScrape(term).catch(() => []);
      if (found.length > 0) {
        relatedTracks = found.filter((t) => t.videoId !== videoId);
        if (relatedTracks.length >= 8) break;
      }
    }

    const finalTracks = relatedTracks.slice(0, 20);
    memoryCache.set(cacheKey, finalTracks, 15 * 60 * 1000);

    res.json({
      tracks: finalTracks,
      videoId,
      artist,
    });
  } catch (error: any) {
    console.error('Related endpoint error:', error?.message);
    res.json({ tracks: [], error: error?.message });
  }
});

// Egyptian Trending Hits Endpoint
app.get('/api/innertube/egyptian-trends', async (req: Request, res: Response) => {
  const cacheKey = 'egyptian_trends_v2';
  const cached = memoryCache.get<any[]>(cacheKey);
  if (cached) {
    return res.json({ tracks: cached, region: 'EG' });
  }

  try {
    const queries = [
      'أغاني مصرية توب عمرو دياب ويجز كايروكي حماقي',
      'Egyptian top hits songs',
      'أشهر الأغاني المصرية الجديدة',
    ];

    let allEgyptian: any[] = [];
    const seen = new Set<string>();

    for (const q of queries) {
      const tracks = await searchYouTubeScrape(q).catch(() => []);
      for (const t of tracks) {
        if (!seen.has(t.videoId)) {
          seen.add(t.videoId);
          allEgyptian.push(t);
        }
      }
      if (allEgyptian.length >= 25) break;
    }

    const finalTracks = allEgyptian.slice(0, 30);
    memoryCache.set(cacheKey, finalTracks, 15 * 60 * 1000);

    res.json({
      tracks: finalTracks,
      region: 'EG',
    });
  } catch (err: any) {
    console.error('Egyptian trends error:', err?.message);
    res.json({ tracks: [], error: err?.message });
  }
});

// Helper to fetch real YouTube Channel metadata
async function fetchYouTubeChannelDetails(artistName: string): Promise<{
  channelId?: string;
  name?: string;
  avatar?: string;
  bannerImage?: string;
  subscribers?: string;
  isVerified?: boolean;
  bio?: string;
} | null> {
  try {
    const channelSearchUrl = `https://www.youtube.com/results?search_query=${encodeURIComponent(artistName)}&sp=EgIQAg%253D%253D`;
    const res = await fetch(channelSearchUrl, {
      headers: {
        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
        'Accept-Language': 'en-US,en;q=0.9,ar;q=0.8',
      },
      signal: AbortSignal.timeout(5000),
    });

    if (!res.ok) return null;
    const html = await res.text();
    const match = html.match(/var ytInitialData = ({.*?});<\/script>/s) || html.match(/ytInitialData\s*=\s*({.+?});/);
    if (!match) return null;

    const data = JSON.parse(match[1]);
    let channelInfo: any = null;

    function findChannelRenderer(obj: any) {
      if (!obj || typeof obj !== 'object' || channelInfo) return;
      if (obj.channelRenderer) {
        channelInfo = obj.channelRenderer;
        return;
      }
      for (const key of Object.keys(obj)) {
        if (Array.isArray(obj[key])) {
          obj[key].forEach(findChannelRenderer);
        } else if (typeof obj[key] === 'object') {
          findChannelRenderer(obj[key]);
        }
      }
    }

    findChannelRenderer(data);

    if (!channelInfo) return null;

    const channelId = channelInfo.channelId;
    const name = channelInfo.title?.simpleText || channelInfo.title?.runs?.[0]?.text || artistName;
    const avatarThumbs = channelInfo.thumbnail?.thumbnails || [];
    let avatar = avatarThumbs[avatarThumbs.length - 1]?.url || '';
    if (avatar && avatar.startsWith('//')) avatar = `https:${avatar}`;

    const subscribers = channelInfo.subscriberCountText?.simpleText || 
      channelInfo.subscriberCountText?.runs?.map((r: any) => r.text).join('') || '';

    const badges = [...(channelInfo.ownerBadges || []), ...(channelInfo.badges || [])];
    const isVerified = badges.some((b: any) => {
      const style = b.metadataBadgeRenderer?.style || '';
      const label = b.metadataBadgeRenderer?.label || '';
      const tooltip = b.metadataBadgeRenderer?.tooltip || '';
      return (
        style.includes('VERIFIED') ||
        label.toLowerCase().includes('verified') ||
        label.toLowerCase().includes('official artist') ||
        tooltip.toLowerCase().includes('verified') ||
        tooltip.toLowerCase().includes('official artist')
      );
    });

    const bio = channelInfo.descriptionSnippet?.runs?.map((r: any) => r.text).join('') || '';
    let bannerImage = '';

    if (channelId) {
      try {
        const channelPageUrl = `https://www.youtube.com/channel/${channelId}`;
        const cRes = await fetch(channelPageUrl, {
          headers: {
            'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
            'Accept-Language': 'en-US,en;q=0.9',
          },
          signal: AbortSignal.timeout(4000),
        });

        if (cRes.ok) {
          const cHtml = await cRes.text();
          const cMatch = cHtml.match(/var ytInitialData = ({.*?});<\/script>/s) || cHtml.match(/ytInitialData\s*=\s*({.+?});/);
          if (cMatch) {
            const cData = JSON.parse(cMatch[1]);
            const header = cData.header?.c4TabbedHeaderRenderer || cData.header?.carouselHeaderRenderer || cData.header?.pageHeaderRenderer;
            const bannerThumbs = header?.banner?.thumbnails || 
              header?.tvBanner?.thumbnails || 
              header?.mobileBanner?.thumbnails || 
              header?.content?.pageHeaderViewModel?.banner?.image?.sources || [];
            
            if (bannerThumbs.length > 0) {
              bannerImage = bannerThumbs[bannerThumbs.length - 1]?.url || '';
              if (bannerImage.startsWith('//')) bannerImage = `https:${bannerImage}`;
            }

            const highResAvatarThumbs = header?.avatar?.thumbnails || 
              header?.content?.pageHeaderViewModel?.image?.sources || [];
            if (highResAvatarThumbs.length > 0) {
              const hUrl = highResAvatarThumbs[highResAvatarThumbs.length - 1]?.url;
              if (hUrl) {
                avatar = hUrl.startsWith('//') ? `https:${hUrl}` : hUrl;
              }
            }
          }
        }
      } catch (e) {}
    }

    return {
      channelId,
      name,
      avatar,
      bannerImage,
      subscribers,
      isVerified,
      bio,
    };
  } catch (err) {
    return null;
  }
}

// Artist Discography & Channel Metadata Endpoint
app.get('/api/innertube/artist', async (req: Request, res: Response) => {
  const name = (req.query.name as string) || '';
  const artistId = (req.query.id as string) || '';
  const searchName = name || (artistId.startsWith('artist-dyn-') ? decodeURIComponent(artistId.replace('artist-dyn-', '')) : artistId);

  if (!searchName.trim()) {
    return res.status(400).json({ error: 'Artist name or ID is required' });
  }

  const cacheKey = `artist_${searchName.toLowerCase()}`;
  const cached = memoryCache.get<any>(cacheKey);
  if (cached) {
    return res.json({ artist: cached });
  }

  try {
    const channelDetails = await fetchYouTubeChannelDetails(searchName).catch(() => null);

    const query = `${searchName} songs`;
    let tracks = await searchYouTubeScrape(query).catch(() => []);
    if (tracks.length === 0) {
      tracks = await searchInnerTube(query, 'songs').catch(() => []);
    }

    const cleanTracks = tracks.filter((t) => t.videoId);
    const topTrackThumb = cleanTracks[0]?.thumbnail || '';
    const avatar = channelDetails?.avatar || topTrackThumb;
    const bannerImage = channelDetails?.bannerImage || topTrackThumb;
    const subscribers = channelDetails?.subscribers || '';
    const isVerified = Boolean(channelDetails?.isVerified);
    const bio = channelDetails?.bio || '';

    let relatedArtists: { id: string; name: string; avatar: string; role?: string }[] = [];
    try {
      const relQuery = `${searchName} similar artists music`;
      const relRes = await searchYouTubeScrape(relQuery).catch(() => []);
      const seenNames = new Set<string>([searchName.toLowerCase()]);
      
      for (const t of relRes) {
        if (t.artist && t.artist !== 'Various Artists' && !seenNames.has(t.artist.toLowerCase())) {
          seenNames.add(t.artist.toLowerCase());
          relatedArtists.push({
            id: `artist-dyn-${encodeURIComponent(t.artist)}`,
            name: t.artist,
            avatar: t.thumbnail,
            role: 'Artist',
          });
          if (relatedArtists.length >= 6) break;
        }
      }
    } catch (e) {
      relatedArtists = [];
    }

    const artistData = {
      id: artistId || (channelDetails?.channelId ? `channel-${channelDetails.channelId}` : `artist-dyn-${encodeURIComponent(searchName)}`),
      name: channelDetails?.name || searchName,
      avatar,
      bannerImage,
      monthlyListeners: subscribers,
      isVerified,
      bio,
      topTracks: cleanTracks,
      albums: [],
      relatedArtists,
    };

    memoryCache.set(cacheKey, artistData, 30 * 60 * 1000); // 30 min cache
    res.json({ artist: artistData });
  } catch (err: any) {
    console.error('Artist endpoint error:', err);
    res.status(500).json({ error: err?.message || 'Failed to fetch artist' });
  }
});

// Search Suggestions Autocomplete endpoint (Cached)
app.get('/api/innertube/suggestions', async (req: Request, res: Response) => {
  const query = (req.query.q as string) || '';
  if (!query.trim()) {
    return res.json({ suggestions: [] });
  }

  const cacheKey = `sug_${query.toLowerCase()}`;
  const cached = memoryCache.get<string[]>(cacheKey);
  if (cached) {
    return res.json({ suggestions: cached });
  }

  try {
    const response = await fetch(
      `https://suggestqueries.google.com/complete/search?client=firefox&ds=yt&q=${encodeURIComponent(query)}`,
      { signal: AbortSignal.timeout(2500) }
    );

    if (response.ok) {
      const data = await response.json();
      const suggestions = Array.isArray(data[1]) ? data[1] : [];
      const sliced = suggestions.slice(0, 8);
      memoryCache.set(cacheKey, sliced, 60 * 60 * 1000); // 1 hr cache
      return res.json({ suggestions: sliced });
    }
  } catch (err) {}

  res.json({ suggestions: [] });
});

// Lyrics Endpoint (Lrclib + InnerTube synchronized lyrics)
app.get('/api/innertube/lyrics', async (req: Request, res: Response) => {
  const trackName = (req.query.track as string) || '';
  const artistName = (req.query.artist as string) || '';

  if (!trackName) {
    return res.json({ lyrics: null });
  }

  const cacheKey = `lyrics_${trackName.toLowerCase()}_${artistName.toLowerCase()}`;
  const cached = memoryCache.get<any>(cacheKey);
  if (cached) {
    return res.json(cached);
  }

  try {
    const cleanTrack = trackName.replace(/\(.*?\)|\[.*?\]/g, '').trim();
    const cleanArtist = artistName.replace(/\(.*?\)|\[.*?\]/g, '').trim();

    const response = await fetch(
      `https://lrclib.net/api/get?track_name=${encodeURIComponent(cleanTrack)}&artist_name=${encodeURIComponent(cleanArtist)}`,
      {
        headers: { 'User-Agent': 'NovaMusic/1.0 (https://novamusic.app)' },
        signal: AbortSignal.timeout(3500),
      }
    );

    if (response.ok) {
      const data = await response.json();
      let syncedLyrics: { time: number; text: string }[] | undefined;

      if (data.syncedLyrics) {
        syncedLyrics = data.syncedLyrics
          .split('\n')
          .map((line: string) => {
            const match = line.match(/\[(\d+):(\d+\.?\d*)\](.*)/);
            if (match) {
              const minutes = parseInt(match[1], 10);
              const seconds = parseFloat(match[2]);
              const text = match[3].trim();
              return { time: minutes * 60 + seconds, text };
            }
            return null;
          })
          .filter(Boolean) as { time: number; text: string }[];
      }

      const payload = {
        plainLyrics: data.plainLyrics || data.syncedLyrics,
        syncedLyrics,
        source: 'Lrclib',
      };

      memoryCache.set(cacheKey, payload, 24 * 60 * 60 * 1000); // 24 hr cache
      return res.json(payload);
    }

    res.json({ lyrics: null });
  } catch (err: any) {
    res.json({ lyrics: null, error: err.message });
  }
});

// Health check
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', service: 'Nova Music InnerTube & Stream Engine', timestamp: new Date().toISOString() });
});

async function startServer() {
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Nova Music Server running on http://0.0.0.0:${PORT}`);
  });
}

startServer();


