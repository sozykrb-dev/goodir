import React from 'react';
import { useMusicPlayer } from '../context/MusicPlayerContext';
import { Home, Search, Library, User } from 'lucide-react';

export const BottomNavBar: React.FC = () => {
  const { currentScreen, setScreen } = useMusicPlayer();

  const currentTab = currentScreen.type === 'main' ? currentScreen.tab : 'home';

  const tabs = [
    { id: 'home' as const, label: 'Home', icon: Home },
    { id: 'search' as const, label: 'Search', icon: Search },
    { id: 'library' as const, label: 'Library', icon: Library },
    { id: 'profile' as const, label: 'Profile', icon: User },
  ];

  return (
    <nav className="fixed bottom-0 inset-x-0 h-16 bg-[#0A0A0F]/85 backdrop-blur-xl border-t border-white/5 z-30 flex items-center justify-around px-4">
      {tabs.map((tab) => {
        const Icon = tab.icon;
        const isActive = currentScreen.type === 'main' && currentTab === tab.id;

        return (
          <button
            key={tab.id}
            onClick={() => setScreen({ type: 'main', tab: tab.id })}
            className={`flex flex-col items-center justify-center gap-1 w-16 py-1 transition-all cursor-pointer ${
              isActive ? 'text-[#d0bcff]' : 'text-[#958ea0] hover:text-white'
            }`}
          >
            <div className="relative">
              <Icon className="w-5 h-5" />
              {isActive && (
                <div className="absolute -bottom-1.5 left-1/2 -translate-x-1/2 w-1.5 h-1.5 rounded-full bg-[#8B5CF6] shadow-[0_0_8px_#8B5CF6]" />
              )}
            </div>
            <span className="text-[11px] font-medium tracking-tight mt-0.5">{tab.label}</span>
          </button>
        );
      })}
    </nav>
  );
};

