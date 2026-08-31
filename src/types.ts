export interface Track {
  id: string;
  videoId?: string;
  title: string;
  rawTitle?: string;
  artist: string;
  artistId?: string;
  album?: string;
  albumId?: string;
  duration: number; // in seconds
  durationFormatted?: string;
  thumbnail: string;
  audioUrl?: string;
  source?: string;
  lyrics?: string;
  syncedLyrics?: { time: number; text: string }[];
  isLiked?: boolean;
}

export interface Playlist {
  id: string;
  title: string;
  description?: string;
  curator: string;
  curatorAvatar?: string;
  coverImage: string;
  tracks: Track[];
  trackCount?: number;
  durationFormatted?: string;
  isCustom?: boolean;
}

export interface Artist {
  id: string;
  name: string;
  avatar: string;
  bannerImage: string;
  monthlyListeners: string;
  isVerified: boolean;
  isFollowing?: boolean;
  topTracks: Track[];
  albums?: Playlist[];
  relatedArtists?: { id: string; name: string; avatar: string; role?: string }[];
  bio?: string;
}

export type ActiveTab = 'home' | 'search' | 'library' | 'profile';

export type ScreenState = 
  | { type: 'main'; tab: ActiveTab }
  | { type: 'playlist'; playlistId: string }
  | { type: 'artist'; artistId: string }
  | { type: 'welcome' }
  | { type: 'login' };

export interface UserProfile {
  name: string;
  email: string;
  avatar: string;
  isLoggedIn?: boolean;
  authProvider?: 'google' | 'guest' | 'email';
  isPremium: boolean;
  highQualityAudio: boolean;
  pushNotifications: boolean;
  theme: 'dark' | 'neon' | 'midnight';
  language: 'en' | 'ar';
}

export interface SearchResult {
  tracks: Track[];
  artists: Artist[];
  playlists: Playlist[];
}
