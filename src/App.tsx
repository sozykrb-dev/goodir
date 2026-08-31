/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { MusicPlayerProvider, useMusicPlayer } from './context/MusicPlayerContext';
import { WelcomeScreen } from './components/WelcomeScreen';
import { LoginScreen } from './components/LoginScreen';
import { HomeScreen } from './components/HomeScreen';
import { SearchScreen } from './components/SearchScreen';
import { LibraryScreen } from './components/LibraryScreen';
import { ProfileScreen } from './components/ProfileScreen';
import { PlaylistScreen } from './components/PlaylistScreen';
import { ArtistScreen } from './components/ArtistScreen';
import { NowPlayingScreen } from './components/NowPlayingScreen';
import { MiniPlayer } from './components/MiniPlayer';
import { BottomNavBar } from './components/BottomNavBar';
import { AddToPlaylistModal } from './components/AddToPlaylistModal';
import { CreatePlaylistModal } from './components/CreatePlaylistModal';

const AppContent: React.FC = () => {
  const { currentScreen, isNowPlayingOpen, isAddToPlaylistOpen, openAddToPlaylist, closeAddToPlaylist } = useMusicPlayer();
  const [isCreatePlaylistOpen, setIsCreatePlaylistOpen] = useState(false);

  // Render Screens based on currentScreen state
  if (currentScreen.type === 'welcome') {
    return <WelcomeScreen />;
  }

  if (currentScreen.type === 'login') {
    return <LoginScreen />;
  }

  return (
    <div className="min-h-screen bg-[#0A0A0F] text-[#e1e2e4] flex flex-col relative selection:bg-[#8B5CF6] selection:text-white font-sans">
      {/* Background ambient lighting */}
      <div className="fixed inset-0 pointer-events-none -z-10 overflow-hidden">
        <div className="absolute top-0 right-1/4 w-96 h-96 bg-[#8B5CF6]/10 rounded-full blur-[140px]" />
        <div className="absolute bottom-1/3 left-10 w-80 h-80 bg-[#6f00be]/10 rounded-full blur-[140px]" />
      </div>

      {/* Primary Screens */}
      <div className="flex-1 w-full">
        {currentScreen.type === 'main' && currentScreen.tab === 'home' && <HomeScreen />}
        {currentScreen.type === 'main' && currentScreen.tab === 'search' && <SearchScreen />}
        {currentScreen.type === 'main' && currentScreen.tab === 'library' && <LibraryScreen />}
        {currentScreen.type === 'main' && currentScreen.tab === 'profile' && <ProfileScreen />}

        {currentScreen.type === 'playlist' && (
          <PlaylistScreen playlistId={currentScreen.playlistId} />
        )}

        {currentScreen.type === 'artist' && (
          <ArtistScreen artistId={currentScreen.artistId} />
        )}
      </div>

      {/* Docked MiniPlayer */}
      <MiniPlayer />

      {/* Bottom Nav Bar */}
      <BottomNavBar />

      {/* Full-screen Now Playing Overlay */}
      {isNowPlayingOpen && (
        <NowPlayingScreen
          onAddToPlaylist={() => openAddToPlaylist()}
        />
      )}

      {/* Hidden Audio Player Container */}
      <div id="hidden-youtube-player" className="fixed -bottom-96 -right-96 opacity-0 pointer-events-none w-1 h-1" />

      {/* Add To Playlist Modal */}
      <AddToPlaylistModal
        isOpen={isAddToPlaylistOpen}
        onClose={closeAddToPlaylist}
        onCreateNew={() => {
          closeAddToPlaylist();
          setIsCreatePlaylistOpen(true);
        }}
      />

      {/* Create Playlist Modal */}
      <CreatePlaylistModal
        isOpen={isCreatePlaylistOpen}
        onClose={() => setIsCreatePlaylistOpen(false)}
      />
    </div>
  );
};

export default function App() {
  return (
    <MusicPlayerProvider>
      <AppContent />
    </MusicPlayerProvider>
  );
}
