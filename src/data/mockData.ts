import { Artist, Playlist, Track, UserProfile } from '../types';

export const INITIAL_USER: UserProfile = {
  name: 'Alex Mercer',
  email: 'alex.mercer@novamusic.io',
  avatar: 'https://lh3.googleusercontent.com/aida-public/AB6AXuBFX_XJE7zasP0UEZ9U0EHgzo71Aj755ktVFU4u5UUFI_Dr6AYF6Q4FlO8UPiV12DzHOiso-ZNkiZOlqxm9txYPy-12FC3Rwy64tqSLnexsnL82T62rwO4rWuCJTbgcmVlfq8wHKybtFO8cbEZcw11Mcga13mKBrA0Ue6r4UtNtUQpL2MFMjLoRu9R5kyRnyxTHdB6A-GaFqfac2x1QpS3zFlj4c1YIr0zt4smob76PEcmm3QytS62P',
  isPremium: true,
  highQualityAudio: true,
  pushNotifications: false,
  theme: 'dark',
  language: 'en',
};

export const PRESET_TRACKS: Track[] = [
  // Egyptian Masterpieces & Trending Hits (Real verified YouTube video IDs and YouTube thumbnails)
  {
    id: 'track-eg-1',
    videoId: 'W-cMhZcR_iE', // Amr Diab - Tamally Maak (Official)
    title: 'تملي معاك',
    artist: 'عمرو دياب',
    album: 'تملي معاك',
    duration: 270,
    durationFormatted: '4:30',
    thumbnail: 'https://i.ytimg.com/vi/W-cMhZcR_iE/hqdefault.jpg',
    lyrics: `تملي معاك ولو حتى بعيد عني في قلبي هواك
تملي معاك تملي في بالي وفي قلبي ولا بنساك
تملي واحشني لو حتى بكون وياك

معاك قلبي معاك روحي يا أغلى حبيب
ومهما تكون بعيد عني لقلبي قريب
يا عمري الجاي والحاضر يا أحلى نصيب`,
    syncedLyrics: [
      { time: 0, text: 'تملي معاك ولو حتى بعيد عني في قلبي هواك' },
      { time: 24, text: 'تملي معاك تملي في بالي وفي قلبي ولا بنساك' },
      { time: 48, text: 'تملي واحشني لو حتى بكون وياك' },
      { time: 75, text: 'معاك قلبي معاك روحي يا أغلى حبيب' },
      { time: 98, text: 'ومهما تكون بعيد عني لقلبي قريب' },
      { time: 125, text: 'يا عمري الجاي والحاضر يا أحلى نصيب' },
    ],
  },
  {
    id: 'track-eg-2',
    videoId: 'wP3eDsfm9z4', // Wegz - El Bakht (Official)
    title: 'البخت',
    artist: 'ويجز',
    album: 'البخت',
    duration: 236,
    durationFormatted: '3:56',
    thumbnail: 'https://i.ytimg.com/vi/wP3eDsfm9z4/hqdefault.jpg',
    lyrics: `عيني منها بشكل جدي
وتقيلة مش تقلانة
سحراني ليل ونهار
يا ترى ليه البخت مال وسابني لحالي؟`,
    syncedLyrics: [
      { time: 0, text: 'عيني منها بشكل جدي' },
      { time: 18, text: 'وتقيلة مش تقلانة' },
      { time: 36, text: 'سحراني ليل ونهار' },
      { time: 54, text: 'يا ترى ليه البخت مال وسابني لحالي؟' },
    ],
  },
  {
    id: 'track-eg-3',
    videoId: 'c3u_uF8s8uE', // Cairokee - Basrah W Atouh (Official)
    title: 'بسرح وأتوه',
    artist: 'كايروكي',
    album: 'روما',
    duration: 245,
    durationFormatted: '4:05',
    thumbnail: 'https://i.ytimg.com/vi/c3u_uF8s8uE/hqdefault.jpg',
    lyrics: `بسرح وأتوه في الذكريات
وأفتكر كل اللي فات
أيام زمان وحكايات كانت ما بينا`,
  },
  {
    id: 'track-eg-4',
    videoId: 'vF0mP2ZkLvg', // Mohamed Hamaki - Ya Sattar (Official)
    title: 'يا ستار',
    artist: 'محمد حماقي',
    album: 'كل يوم من ده',
    duration: 240,
    durationFormatted: '4:00',
    thumbnail: 'https://i.ytimg.com/vi/vF0mP2ZkLvg/hqdefault.jpg',
    lyrics: `يا ستار قلبي ولع نار
لما شوفت عينيه الحلوين
ده جماله فتان ساحر وسهران`,
  },
  {
    id: 'track-eg-5',
    videoId: '55y-wGq3Q3M', // Hamza Namira - Fady Shewaya (Official)
    title: 'فاضي شوية',
    artist: 'حمزة نمرة',
    album: 'مولود سنة 80',
    duration: 232,
    durationFormatted: '3:52',
    thumbnail: 'https://i.ytimg.com/vi/55y-wGq3Q3M/hqdefault.jpg',
    lyrics: `فاضي شوية نشرب قهوة في حتة بعيدة
نعزم بعض على حاجة جديدة
ونحكي شوية عن الأيام`,
  },
  {
    id: 'track-eg-6',
    videoId: 'P3n8dZl6G4g', // Muslim - Etnaset (Official)
    title: 'اتنسيت',
    artist: 'مسلم',
    album: 'اتنسيت',
    duration: 245,
    durationFormatted: '4:05',
    thumbnail: 'https://i.ytimg.com/vi/P3n8dZl6G4g/hqdefault.jpg',
    lyrics: `مبقيتش عارف أعمل إيه
حالي مش عاجبني
اتنسيت كأني ماجيت
ولو حسيت هكون خسرت`,
  },
  {
    id: 'track-eg-7',
    videoId: 'zJc4_54uH-8', // Tamer Hosny - Hormon El Saada (Official)
    title: 'هرمون السعادة',
    artist: 'تامر حسني',
    album: 'هرمون السعادة',
    duration: 210,
    durationFormatted: '3:30',
    thumbnail: 'https://i.ytimg.com/vi/zJc4_54uH-8/hqdefault.jpg',
    lyrics: `مسيلي على الحبايب
والضحكة اللي في العيون
خلي الفرحة تعلى وتدوم`,
  },
  {
    id: 'track-eg-8',
    videoId: 'GfC8m5oV7h8', // Sherine - Masha'er (Official)
    title: 'مشاعر',
    artist: 'شيرين',
    album: 'مشاعر',
    duration: 260,
    durationFormatted: '4:20',
    thumbnail: 'https://i.ytimg.com/vi/GfC8m5oV7h8/hqdefault.jpg',
    lyrics: `مشاعر تشاور تودع تسافر
مشاعر تموت وتحيا مشاعر`,
  },
  // Iconic International & Synthwave / Pop Masterpieces
  {
    id: 'track-1',
    videoId: 'qYmXzCgQy50', // The Midnight - Sunset
    title: 'Sunset',
    artist: 'The Midnight',
    album: 'Days of Thunder',
    duration: 326,
    durationFormatted: '5:26',
    thumbnail: 'https://i.ytimg.com/vi/qYmXzCgQy50/hqdefault.jpg',
    lyrics: `Cruising down the empty highway
Neon lights reflect across the rain
City breathes a silent rhythm
Lost inside the digital domain`,
  },
  {
    id: 'track-2',
    videoId: 'MV_3Dpw-BRY', // Kavinsky - Nightcall
    title: 'Nightcall',
    artist: 'Kavinsky',
    album: 'OutRun',
    duration: 259,
    durationFormatted: '4:19',
    thumbnail: 'https://i.ytimg.com/vi/MV_3Dpw-BRY/hqdefault.jpg',
    lyrics: `I'm giving you a night call to tell you how I feel
I want to drive you through the night, down the hills
I'm gonna tell you something you don't want to hear
I'm gonna show you where it's dark, but have no fear`,
  },
  {
    id: 'track-3',
    videoId: '4NRXx6U8ABQ', // The Weeknd - Blinding Lights
    title: 'Blinding Lights',
    artist: 'The Weeknd',
    album: 'After Hours',
    duration: 200,
    durationFormatted: '3:20',
    thumbnail: 'https://i.ytimg.com/vi/4NRXx6U8ABQ/hqdefault.jpg',
    lyrics: `I've been on my own for long enough
Maybe you can show me how to love, maybe
I'm going through withdrawals
You don't even have to do too much`,
  },
  {
    id: 'track-4',
    videoId: 'dX3k_QDnzHE', // M83 - Midnight City
    title: 'Midnight City',
    artist: 'M83',
    album: 'Hurry Up, We\'re Dreaming',
    duration: 243,
    durationFormatted: '4:03',
    thumbnail: 'https://i.ytimg.com/vi/dX3k_QDnzHE/hqdefault.jpg',
    lyrics: `Waiting in a car
Waiting for a ride in the dark
The night city grows
Look and see her eyes, they glow`,
  },
  {
    id: 'track-5',
    videoId: '5NV6Rdv1a3I', // Daft Punk - Get Lucky
    title: 'Get Lucky',
    artist: 'Daft Punk ft. Pharrell Williams',
    album: 'Random Access Memories',
    duration: 248,
    durationFormatted: '4:08',
    thumbnail: 'https://i.ytimg.com/vi/5NV6Rdv1a3I/hqdefault.jpg',
    lyrics: `Like the legend of the phoenix
All ends with beginnings
What keeps the planet spinning
The force from the beginning`,
  },
  {
    id: 'track-6',
    videoId: 'TUVcZfQe-Kw', // Dua Lipa - Levitating
    title: 'Levitating',
    artist: 'Dua Lipa',
    album: 'Future Nostalgia',
    duration: 203,
    durationFormatted: '3:23',
    thumbnail: 'https://i.ytimg.com/vi/TUVcZfQe-Kw/hqdefault.jpg',
    lyrics: `If you wanna run away with me, I know a galaxy
And I can take you for a ride
I had a premonition that we fell into a rhythm
Where the music don't stop for life`,
  },
];

export const ARTISTS: Record<string, Artist> = {
  'amr-diab': {
    id: 'amr-diab',
    name: 'عمرو دياب',
    avatar: 'https://i.ytimg.com/vi/W-cMhZcR_iE/hqdefault.jpg',
    bannerImage: 'https://i.ytimg.com/vi/W-cMhZcR_iE/hqdefault.jpg',
    monthlyListeners: '',
    isVerified: true,
    isFollowing: false,
    bio: '',
    topTracks: [
      PRESET_TRACKS[0], // Tamally Maak
    ],
    albums: [],
    relatedArtists: [],
  },
  'wegz': {
    id: 'wegz',
    name: 'ويجز',
    avatar: 'https://i.ytimg.com/vi/wP3eDsfm9z4/hqdefault.jpg',
    bannerImage: 'https://i.ytimg.com/vi/wP3eDsfm9z4/hqdefault.jpg',
    monthlyListeners: '',
    isVerified: true,
    isFollowing: false,
    bio: '',
    topTracks: [
      PRESET_TRACKS[1], // El Bakht
    ],
    albums: [],
    relatedArtists: [],
  },
  'cairokee': {
    id: 'cairokee',
    name: 'كايروكي',
    avatar: 'https://i.ytimg.com/vi/c3u_uF8s8uE/hqdefault.jpg',
    bannerImage: 'https://i.ytimg.com/vi/c3u_uF8s8uE/hqdefault.jpg',
    monthlyListeners: '',
    isVerified: true,
    isFollowing: false,
    bio: '',
    topTracks: [
      PRESET_TRACKS[2], // Basrah W Atouh
    ],
    albums: [],
    relatedArtists: [],
  },
  'the-midnight': {
    id: 'the-midnight',
    name: 'The Midnight',
    avatar: 'https://i.ytimg.com/vi/qYmXzCgQy50/hqdefault.jpg',
    bannerImage: 'https://i.ytimg.com/vi/qYmXzCgQy50/hqdefault.jpg',
    monthlyListeners: '',
    isVerified: true,
    isFollowing: false,
    bio: '',
    topTracks: [
      PRESET_TRACKS[8], // Sunset
    ],
    albums: [],
    relatedArtists: [],
  },
  'kavinsky': {
    id: 'kavinsky',
    name: 'Kavinsky',
    avatar: 'https://i.ytimg.com/vi/MV_3Dpw-BRY/hqdefault.jpg',
    bannerImage: 'https://i.ytimg.com/vi/MV_3Dpw-BRY/hqdefault.jpg',
    monthlyListeners: '',
    isVerified: true,
    isFollowing: false,
    bio: '',
    topTracks: [PRESET_TRACKS[9]],
    albums: [],
    relatedArtists: [],
  },
};

export const PLAYLISTS: Record<string, Playlist> = {
  'egyptian-top-hits': {
    id: 'egyptian-top-hits',
    title: 'Top Egyptian Hits (أفضل الأغاني المصرية)',
    description: 'أقوى وأشهر الأغاني المصرية لعمرو دياب، ويجز، كايروكي، حماقي، تامر حسني، وشيرين.',
    curator: 'Nova Egypt',
    coverImage: 'https://i.ytimg.com/vi/W-cMhZcR_iE/hqdefault.jpg',
    tracks: [
      PRESET_TRACKS[0], // Tamally Maak
      PRESET_TRACKS[1], // El Bakht
      PRESET_TRACKS[2], // Basrah W Atouh
      PRESET_TRACKS[3], // Ya Sattar
      PRESET_TRACKS[4], // Fady Shewaya
      PRESET_TRACKS[5], // Etnaset
      PRESET_TRACKS[6], // Hormon El Saada
      PRESET_TRACKS[7], // Masha'er
    ],
    trackCount: 8,
    durationFormatted: '32 min',
  },
  'discover-weekly': {
    id: 'discover-weekly',
    title: 'Discover Weekly (اكتشف أسبوعياً)',
    description: 'توليفة مخصصة من الموسيقى التي تلائم ذوقك الموسيقي واختياراتك اليومية.',
    curator: 'Nova Algorithm',
    coverImage: 'https://i.ytimg.com/vi/4NRXx6U8ABQ/hqdefault.jpg',
    tracks: [
      PRESET_TRACKS[0],
      PRESET_TRACKS[1],
      PRESET_TRACKS[2],
      PRESET_TRACKS[8],
      PRESET_TRACKS[10],
      PRESET_TRACKS[11],
    ],
    trackCount: 6,
    durationFormatted: '24 min',
  },
  'synthwave-retrowave': {
    id: 'synthwave-retrowave',
    title: 'Synthwave & Retrowave',
    description: 'Immersive retro-futuristic synth pulses and nighttime drives.',
    curator: 'Nova Music',
    coverImage: 'https://i.ytimg.com/vi/qYmXzCgQy50/hqdefault.jpg',
    tracks: [
      PRESET_TRACKS[8],
      PRESET_TRACKS[9],
      PRESET_TRACKS[10],
      PRESET_TRACKS[11],
      PRESET_TRACKS[12],
    ],
    trackCount: 5,
    durationFormatted: '22 min',
  },
  'chill-mix': {
    id: 'chill-mix',
    title: 'Chill Vibes (أجواء هادئة)',
    description: 'استرخِ مع ألحان هادئة وأصوات دافئة ومريحة للأعصاب.',
    curator: 'Nova Music',
    coverImage: 'https://i.ytimg.com/vi/55y-wGq3Q3M/hqdefault.jpg',
    tracks: [
      PRESET_TRACKS[4], // Fady Shewaya
      PRESET_TRACKS[5], // Etnaset
      PRESET_TRACKS[7], // Masha'er
      PRESET_TRACKS[11], // Midnight City
    ],
    trackCount: 4,
    durationFormatted: '16 min',
  },
};

export const GENRES = [
  'Arabic (عربي)',
  'Egyptian Pop (مصري)',
  'Hip-Hop & Trap',
  'Synthwave',
  'Indie Rock',
  'Lo-Fi & Chill',
  'EDM',
  'Pop',
  'Classical',
];

export const INITIAL_TRENDING_SEARCHES = [
  { id: '1', query: 'Amr Diab (عمرو دياب)', subtitle: 'Artist • Egyptian Pop', type: 'artist', trackId: 'track-eg-1' },
  { id: '2', query: 'Wegz (ويجز)', subtitle: 'Artist • Trap / Rap', type: 'artist', trackId: 'track-eg-2' },
  { id: '3', query: 'Cairokee (كايروكي)', subtitle: 'Artist • Rock', type: 'artist', trackId: 'track-eg-3' },
  { id: '4', query: 'The Midnight', subtitle: 'Artist • Synthwave', type: 'artist', artistId: 'the-midnight' },
  { id: '5', query: 'Blinding Lights', subtitle: 'Song • The Weeknd', type: 'song', trackId: 'track-3' },
];
