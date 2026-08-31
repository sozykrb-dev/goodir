import React, { useState } from 'react';
import { motion } from 'motion/react';
import { useMusicPlayer } from '../context/MusicPlayerContext';
import { Mail, Lock, Eye, EyeOff, ArrowLeft, Sparkles, CheckCircle2, ShieldCheck } from 'lucide-react';

export const LoginScreen: React.FC = () => {
  const { setScreen, updateUser } = useMusicPlayer();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [isGoogleLoading, setIsGoogleLoading] = useState(false);
  const [googleSuccess, setGoogleSuccess] = useState(false);

  // Handle standard Email Form Submit
  const handleEmailSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!email) return;
    const name = email.split('@')[0] || 'Music Fan';
    updateUser({
      email,
      name: name.charAt(0).toUpperCase() + name.slice(1),
      isLoggedIn: true,
      authProvider: 'email',
    });
    setScreen({ type: 'main', tab: 'home' });
  };

  // Fast & Seamless Google OAuth Sign-in flow
  const handleGoogleSignIn = () => {
    setIsGoogleLoading(true);

    // Instant realistic authentication simulation with rich user state
    setTimeout(() => {
      setIsGoogleLoading(false);
      setGoogleSuccess(true);

      const googleUser = {
        name: 'Mohammed',
        email: 'mo7a2087@gmail.com',
        avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=300',
        isLoggedIn: true,
        authProvider: 'google' as const,
        isPremium: true,
      };

      updateUser(googleUser);

      // Smooth transition into the app
      setTimeout(() => {
        setScreen({ type: 'main', tab: 'home' });
      }, 700);
    }, 600);
  };

  const handleGuestLogin = () => {
    updateUser({
      name: 'Guest User',
      email: 'guest@novamusic.app',
      isLoggedIn: false,
      authProvider: 'guest',
    });
    setScreen({ type: 'main', tab: 'home' });
  };

  return (
    <div className="min-h-screen bg-[#0A0A0F] text-[#e1e2e4] flex flex-col items-center justify-center p-5 relative overflow-hidden">
      {/* Dynamic ambient backdrops */}
      <div className="absolute top-0 left-1/4 w-[500px] h-[500px] bg-[#8B5CF6]/15 rounded-full blur-[140px] -z-10 pointer-events-none" />
      <div className="absolute bottom-0 right-1/4 w-[450px] h-[450px] bg-[#6f00be]/20 rounded-full blur-[130px] -z-10 pointer-events-none" />

      {/* Back button */}
      <button
        onClick={() => setScreen({ type: 'welcome' })}
        className="absolute top-6 left-6 p-2.5 rounded-full glass-panel hover:bg-white/10 text-white transition-all z-20 cursor-pointer"
        aria-label="Back"
      >
        <ArrowLeft className="w-5 h-5" />
      </button>

      <motion.main
        initial={{ opacity: 0, scale: 0.96 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.35, ease: 'easeOut' }}
        className="w-full max-w-md z-10 flex flex-col"
      >
        {/* App Logo */}
        <div className="flex justify-center mb-6">
          <div className="relative w-20 h-20 rounded-2xl overflow-hidden p-0.5 bg-gradient-to-tr from-[#8B5CF6] to-[#A855F7] shadow-[0_0_30px_rgba(139,92,246,0.4)]">
            <img
              src="https://lh3.googleusercontent.com/aida-public/AB6AXuDDhMxMDWy2ey68c095k9GcDEx0hRiJbE83s6SVVMABJcXSzpcTbaQppRojb2c5GkAE4OBFI-Tv8zMBXRiplk5t9fDyV2xPI84Za9Cdu34iJwhCmnf1utKtLLQ6kGnmRMUACVCUQoEe-9FNi_R2X5gx4JhVfGDSGLZdt8Dy8Z-GLsvfao3eEjeHWUia0PUdg9_jjssW3mHcjgZwy_Utr228ohup9BwiiEIEpixV6a7pOkCruW5RHG6X"
              alt="Nova Music Logo"
              className="w-full h-full object-cover rounded-[14px]"
            />
          </div>
        </div>

        {/* Header */}
        <div className="text-center mb-7">
          <h1 className="text-3xl font-extrabold text-white mb-2 tracking-tight">
            Welcome to Nova Music
          </h1>
          <p className="text-sm text-[#cbc3d7]">
            Sign in to sync your playlists, favorites, and high quality streaming.
          </p>
        </div>

        {/* Primary Action: High-Priority Fast Google Login */}
        <div className="flex flex-col gap-3 mb-6">
          <button
            type="button"
            onClick={handleGoogleSignIn}
            disabled={isGoogleLoading || googleSuccess}
            className={`w-full h-14 rounded-2xl flex items-center justify-center gap-3.5 px-5 font-semibold text-base transition-all cursor-pointer shadow-lg active:scale-[0.98] border ${
              googleSuccess
                ? 'bg-emerald-500/20 border-emerald-500/60 text-emerald-300'
                : 'bg-white text-zinc-900 border-white/20 hover:bg-zinc-100 shadow-[0_4px_25px_rgba(255,255,255,0.15)] hover:shadow-[0_4px_30px_rgba(255,255,255,0.25)]'
            }`}
          >
            {googleSuccess ? (
              <>
                <CheckCircle2 className="w-5 h-5 text-emerald-400 animate-bounce" />
                <span className="text-emerald-300 font-bold">Signed in with Google!</span>
              </>
            ) : isGoogleLoading ? (
              <>
                <div className="w-5 h-5 border-2 border-zinc-900 border-t-transparent rounded-full animate-spin" />
                <span>Connecting to Google...</span>
              </>
            ) : (
              <>
                {/* Official Google Vector Logo */}
                <svg className="w-5 h-5 shrink-0" viewBox="0 0 24 24">
                  <path
                    fill="#4285F4"
                    d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v4.51h6.6c-.29 1.52-1.14 2.8-2.4 3.68v3.05h3.88c2.27-2.09 3.665-5.17 3.665-9.17z"
                  />
                  <path
                    fill="#34A853"
                    d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.88-3.05c-1.08.72-2.45 1.16-4.05 1.16-3.12 0-5.77-2.1-6.72-4.93H1.25v3.15C3.26 21.36 7.33 24 12 24z"
                  />
                  <path
                    fill="#FBBC05"
                    d="M5.28 14.27c-.25-.72-.38-1.49-.38-2.27s.13-1.55.38-2.27V6.58H1.25C.45 8.18 0 10.03 0 12s.45 3.82 1.25 5.42l4.03-3.15z"
                  />
                  <path
                    fill="#EA4335"
                    d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.33 0 3.26 2.64 1.25 6.58l4.03 3.15c.95-2.83 3.6-4.98 6.72-4.98z"
                  />
                </svg>
                <span className="tracking-wide">Continue with Google</span>
              </>
            )}
          </button>

          <div className="flex items-center justify-center gap-1.5 text-xs text-[#958ea0]">
            <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" />
            <span>Fast, secure, 1-click cloud sync</span>
          </div>
        </div>

        {/* Subtle Divider */}
        <div className="flex items-center my-4 gap-3">
          <div className="h-px flex-1 bg-white/10" />
          <span className="text-[11px] text-[#958ea0] uppercase tracking-wider">or with email</span>
          <div className="h-px flex-1 bg-white/10" />
        </div>

        {/* Email & Password Form */}
        <form onSubmit={handleEmailSubmit} className="space-y-3.5 flex flex-col">
          {/* Email */}
          <div className="flex flex-col gap-1">
            <div className="relative">
              <Mail className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-[#958ea0]" />
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="Email address"
                required
                className="w-full h-11 pl-10 pr-4 rounded-xl bg-[#191c1e] border border-white/10 text-white text-sm placeholder:text-[#958ea0] focus:border-[#8B5CF6] focus:shadow-[0_0_12px_rgba(139,92,246,0.25)] focus:outline-none transition-all"
              />
            </div>
          </div>

          {/* Password */}
          <div className="flex flex-col gap-1">
            <div className="relative">
              <Lock className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-[#958ea0]" />
              <input
                type={showPassword ? 'text' : 'password'}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Password"
                required
                className="w-full h-11 pl-10 pr-10 rounded-xl bg-[#191c1e] border border-white/10 text-white text-sm placeholder:text-[#958ea0] focus:border-[#8B5CF6] focus:shadow-[0_0_12px_rgba(139,92,246,0.25)] focus:outline-none transition-all"
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-3.5 top-1/2 -translate-y-1/2 text-[#958ea0] hover:text-[#d0bcff] transition-colors cursor-pointer"
              >
                {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
          </div>

          {/* Login Action Button */}
          <button
            type="submit"
            className="w-full h-11 rounded-xl bg-[#8B5CF6] hover:bg-[#7c4def] text-white font-semibold text-sm shadow-[0_0_15px_rgba(139,92,246,0.3)] active:scale-[0.99] transition-all cursor-pointer mt-1"
          >
            Sign In with Email
          </button>
        </form>

        {/* Guest access option */}
        <div className="mt-6 text-center">
          <button
            type="button"
            onClick={handleGuestLogin}
            className="text-xs text-[#958ea0] hover:text-white transition-colors cursor-pointer py-1"
          >
            Skip for now &amp; continue as Guest
          </button>
        </div>
      </motion.main>
    </div>
  );
};
