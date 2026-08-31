import React, { useState } from 'react';
import { useMusicPlayer } from '../context/MusicPlayerContext';
import {
  ArrowLeft,
  Settings,
  Bell,
  Palette,
  Globe,
  LogOut,
  Check,
  Sparkles,
} from 'lucide-react';

export const ProfileScreen: React.FC = () => {
  const { user, updateUser, setScreen } = useMusicPlayer();
  const [showLanguageModal, setShowLanguageModal] = useState(false);
  const [showThemeModal, setShowThemeModal] = useState(false);

  const handleLogout = () => {
    setScreen({ type: 'login' });
  };

  return (
    <div className="w-full pb-36 text-[#e1e2e4] max-w-2xl mx-auto px-5 pt-4">
      {/* Top App Bar */}
      <header className="sticky top-0 w-full z-20 bg-[#0A0A0F]/80 backdrop-blur-md flex justify-between items-center h-16">
        <button
          onClick={() => setScreen({ type: 'main', tab: 'home' })}
          className="p-2 rounded-full glass-panel hover:bg-white/10 text-white transition-colors cursor-pointer"
          aria-label="Back"
        >
          <ArrowLeft className="w-5 h-5" />
        </button>

        <h1 className="text-xl font-bold text-[#d0bcff]">Profile</h1>

        <button
          onClick={() => setShowThemeModal(true)}
          className="p-2 rounded-full glass-panel hover:bg-white/10 text-white transition-colors cursor-pointer"
          aria-label="Settings"
        >
          <Settings className="w-5 h-5" />
        </button>
      </header>

      <main className="pt-4 flex flex-col gap-6">
        {/* User Avatar & Info */}
        <section className="flex flex-col items-center justify-center py-4">
          <div className="relative w-32 h-32 rounded-full mb-3 p-1 bg-gradient-to-tr from-[#8B5CF6] to-[#A855F7] shadow-[0_0_35px_rgba(139,92,246,0.5)]">
            <img
              src={user.avatar}
              alt={user.name}
              className="w-full h-full object-cover rounded-full border-4 border-[#0A0A0F]"
            />
          </div>

          <h2 className="text-xl font-bold text-white">{user.name}</h2>
          <p className="text-xs text-[#958ea0] mb-2">{user.email}</p>

          <div className="flex items-center gap-2">
            <span className="text-xs font-semibold text-[#d0bcff] bg-[#8B5CF6]/15 px-3.5 py-1 rounded-full border border-[#8B5CF6]/30 flex items-center gap-1">
              <Sparkles className="w-3.5 h-3.5 text-[#d0bcff]" />
              {user.isPremium ? 'Premium Member' : 'Free Member'}
            </span>

            {user.authProvider === 'google' && (
              <span className="text-xs font-semibold text-emerald-300 bg-emerald-500/15 px-3 py-1 rounded-full border border-emerald-500/30 flex items-center gap-1.5">
                <svg className="w-3.5 h-3.5" viewBox="0 0 24 24">
                  <path fill="#4285F4" d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v4.51h6.6c-.29 1.52-1.14 2.8-2.4 3.68v3.05h3.88c2.27-2.09 3.665-5.17 3.665-9.17z"/>
                  <path fill="#34A853" d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.88-3.05c-1.08.72-2.45 1.16-4.05 1.16-3.12 0-5.77-2.1-6.72-4.93H1.25v3.15C3.26 21.36 7.33 24 12 24z"/>
                  <path fill="#FBBC05" d="M5.28 14.27c-.25-.72-.38-1.49-.38-2.27s.13-1.55.38-2.27V6.58H1.25C.45 8.18 0 10.03 0 12s.45 3.82 1.25 5.42l4.03-3.15z"/>
                  <path fill="#EA4335" d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.33 0 3.26 2.64 1.25 6.58l4.03 3.15c.95-2.83 3.6-4.98 6.72-4.98z"/>
                </svg>
                Google Connected
              </span>
            )}
          </div>
        </section>

        {/* Preferences Section */}
        <section className="flex flex-col gap-3">
          <h3 className="text-xs font-bold text-[#958ea0] uppercase tracking-wider px-1">
            Preferences
          </h3>

          {/* High Quality Audio Toggle */}
          <div className="flex items-center justify-between p-4 bg-[#191c1e] rounded-2xl border border-white/5 backdrop-blur-sm">
            <div className="flex items-center gap-3.5">
              <div className="w-10 h-10 rounded-xl bg-white/5 flex items-center justify-center text-[#d0bcff]">
                <span className="font-bold text-xs">HQ</span>
              </div>
              <div>
                <p className="text-sm font-semibold text-white">High Quality Audio</p>
                <p className="text-xs text-[#958ea0]">Stream in highest available bitrate (320kbps)</p>
              </div>
            </div>

            <button
              onClick={() => updateUser({ highQualityAudio: !user.highQualityAudio })}
              className={`relative inline-flex h-6 w-11 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none ${
                user.highQualityAudio ? 'bg-[#8B5CF6]' : 'bg-[#282a2c]'
              }`}
            >
              <span
                className={`pointer-events-none inline-block h-5 w-5 transform rounded-full bg-white shadow-lg ring-0 transition duration-200 ease-in-out ${
                  user.highQualityAudio ? 'translate-x-5' : 'translate-x-0'
                }`}
              />
            </button>
          </div>

          {/* Push Notifications Toggle */}
          <div className="flex items-center justify-between p-4 bg-[#191c1e] rounded-2xl border border-white/5 backdrop-blur-sm">
            <div className="flex items-center gap-3.5">
              <div className="w-10 h-10 rounded-xl bg-white/5 flex items-center justify-center text-[#d0bcff]">
                <Bell className="w-5 h-5" />
              </div>
              <div>
                <p className="text-sm font-semibold text-white">Push Notifications</p>
                <p className="text-xs text-[#958ea0]">New releases and artist updates</p>
              </div>
            </div>

            <button
              onClick={() => updateUser({ pushNotifications: !user.pushNotifications })}
              className={`relative inline-flex h-6 w-11 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none ${
                user.pushNotifications ? 'bg-[#8B5CF6]' : 'bg-[#282a2c]'
              }`}
            >
              <span
                className={`pointer-events-none inline-block h-5 w-5 transform rounded-full bg-white shadow-lg ring-0 transition duration-200 ease-in-out ${
                  user.pushNotifications ? 'translate-x-5' : 'translate-x-0'
                }`}
              />
            </button>
          </div>

          {/* App Theme */}
          <button
            onClick={() => setShowThemeModal(true)}
            className="flex items-center justify-between p-4 bg-[#191c1e] rounded-2xl border border-white/5 backdrop-blur-sm hover:bg-[#282a2c] transition-colors w-full text-left cursor-pointer"
          >
            <div className="flex items-center gap-3.5">
              <div className="w-10 h-10 rounded-xl bg-white/5 flex items-center justify-center text-[#d0bcff]">
                <Palette className="w-5 h-5" />
              </div>
              <div>
                <p className="text-sm font-semibold text-white">App Theme</p>
                <p className="text-xs text-[#958ea0]">
                  {user.theme === 'dark' ? 'Dark Mode (Default)' : user.theme === 'neon' ? 'Neon Horizon' : 'Midnight Space'}
                </p>
              </div>
            </div>
            <span className="text-xs text-[#d0bcff] font-medium">Change</span>
          </button>

          {/* Language */}
          <button
            onClick={() => setShowLanguageModal(true)}
            className="flex items-center justify-between p-4 bg-[#191c1e] rounded-2xl border border-white/5 backdrop-blur-sm hover:bg-[#282a2c] transition-colors w-full text-left cursor-pointer"
          >
            <div className="flex items-center gap-3.5">
              <div className="w-10 h-10 rounded-xl bg-white/5 flex items-center justify-center text-[#d0bcff]">
                <Globe className="w-5 h-5" />
              </div>
              <div>
                <p className="text-sm font-semibold text-white">Language</p>
                <p className="text-xs text-[#958ea0]">
                  {user.language === 'en' ? 'English' : 'العربية (Arabic)'}
                </p>
              </div>
            </div>
            <span className="text-xs text-[#d0bcff] font-medium">Change</span>
          </button>
        </section>

        {/* Log Out */}
        <section className="mt-4">
          <button
            onClick={handleLogout}
            className="w-full flex items-center justify-center gap-2 p-4 rounded-full border border-red-500/30 text-red-400 hover:bg-red-500/10 active:scale-98 transition-all font-semibold text-sm cursor-pointer"
          >
            <LogOut className="w-4 h-4" />
            <span>Log Out</span>
          </button>
        </section>
      </main>

      {/* Language Selector Modal */}
      {showLanguageModal && (
        <div className="fixed inset-0 z-50 bg-black/75 backdrop-blur-md flex items-center justify-center p-5">
          <div className="bg-[#111415] border border-white/10 rounded-2xl w-full max-w-sm p-5 shadow-2xl">
            <h3 className="text-lg font-bold text-white mb-3">Select Language</h3>
            <div className="flex flex-col gap-2">
              <button
                onClick={() => {
                  updateUser({ language: 'en' });
                  setShowLanguageModal(false);
                }}
                className={`flex items-center justify-between p-3 rounded-xl transition-all ${
                  user.language === 'en' ? 'bg-[#8B5CF6]/20 text-[#d0bcff] border border-[#8B5CF6]' : 'glass-panel text-white'
                }`}
              >
                <span>English</span>
                {user.language === 'en' && <Check className="w-4 h-4" />}
              </button>
              <button
                onClick={() => {
                  updateUser({ language: 'ar' });
                  setShowLanguageModal(false);
                }}
                className={`flex items-center justify-between p-3 rounded-xl transition-all ${
                  user.language === 'ar' ? 'bg-[#8B5CF6]/20 text-[#d0bcff] border border-[#8B5CF6]' : 'glass-panel text-white'
                }`}
              >
                <span dir="rtl">العربية (Arabic)</span>
                {user.language === 'ar' && <Check className="w-4 h-4" />}
              </button>
            </div>
            <button
              onClick={() => setShowLanguageModal(false)}
              className="mt-4 w-full h-10 rounded-xl glass-panel text-white text-xs font-semibold"
            >
              Cancel
            </button>
          </div>
        </div>
      )}

      {/* Theme Selector Modal */}
      {showThemeModal && (
        <div className="fixed inset-0 z-50 bg-black/75 backdrop-blur-md flex items-center justify-center p-5">
          <div className="bg-[#111415] border border-white/10 rounded-2xl w-full max-w-sm p-5 shadow-2xl">
            <h3 className="text-lg font-bold text-white mb-3">Select Theme</h3>
            <div className="flex flex-col gap-2">
              {(['dark', 'neon', 'midnight'] as const).map((t) => (
                <button
                  key={t}
                  onClick={() => {
                    updateUser({ theme: t });
                    setShowThemeModal(false);
                  }}
                  className={`flex items-center justify-between p-3 rounded-xl capitalize transition-all ${
                    user.theme === t ? 'bg-[#8B5CF6]/20 text-[#d0bcff] border border-[#8B5CF6]' : 'glass-panel text-white'
                  }`}
                >
                  <span>{t === 'dark' ? 'Dark Mode (Default)' : t === 'neon' ? 'Neon Horizon' : 'Midnight Space'}</span>
                  {user.theme === t && <Check className="w-4 h-4" />}
                </button>
              ))}
            </div>
            <button
              onClick={() => setShowThemeModal(false)}
              className="mt-4 w-full h-10 rounded-xl glass-panel text-white text-xs font-semibold"
            >
              Close
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
