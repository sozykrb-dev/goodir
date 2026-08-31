import React from 'react';
import { motion } from 'motion/react';
import { useMusicPlayer } from '../context/MusicPlayerContext';
import { ArrowRight, Sparkles } from 'lucide-react';

export const WelcomeScreen: React.FC = () => {
  const { setScreen } = useMusicPlayer();

  return (
    <div className="min-h-screen w-full bg-[#0A0A0F] text-[#e1e2e4] flex flex-col items-center justify-between relative overflow-hidden bg-gradient-to-b from-[#0A0A0F] via-[#120B20] to-[#1a0f30] px-5 py-12 selection:bg-[#d0bcff]">
      {/* Ambient background glow */}
      <div className="absolute inset-0 pointer-events-none opacity-40 flex items-center justify-center">
        <div className="w-[350px] h-[350px] bg-[#8B5CF6] rounded-full blur-[120px] mix-blend-screen opacity-30 animate-pulse" />
      </div>

      <div className="w-full flex justify-end">
        <button
          onClick={() => setScreen({ type: 'login' })}
          className="text-xs uppercase font-semibold text-[#d0bcff]/80 hover:text-white px-4 py-2 rounded-full glass-panel transition-all"
        >
          Sign In
        </button>
      </div>

      {/* Main Content */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.8, ease: 'easeOut' }}
        className="flex flex-col items-center justify-center text-center max-w-sm z-10 my-auto"
      >
        {/* Animated Logo */}
        <div className="relative w-36 h-36 mb-8 rounded-full flex items-center justify-center p-1 bg-gradient-to-tr from-[#8B5CF6] to-[#A855F7] shadow-[0_0_50px_rgba(139,92,246,0.5)]">
          <div className="w-full h-full rounded-full bg-[#111415] flex items-center justify-center overflow-hidden border border-white/10">
            <img
              src="https://lh3.googleusercontent.com/aida-public/AB6AXuDDhMxMDWy2ey68c095k9GcDEx0hRiJbE83s6SVVMABJcXSzpcTbaQppRojb2c5GkAE4OBFI-Tv8zMBXRiplk5t9fDyV2xPI84Za9Cdu34iJwhCmnf1utKtLLQ6kGnmRMUACVCUQoEe-9FNi_R2X5gx4JhVfGDSGLZdt8Dy8Z-GLsvfao3eEjeHWUia0PUdg9_jjssW3mHcjgZwy_Utr228ohup9BwiiEIEpixV6a7pOkCruW5RHG6X"
              alt="Nova Music Logo"
              className="w-full h-full object-cover scale-105"
            />
          </div>
        </div>

        <h1 className="text-4xl sm:text-5xl font-extrabold tracking-tight bg-gradient-to-r from-[#d0bcff] via-[#ddb7ff] to-[#f0dbff] bg-clip-text text-transparent mb-3">
          Nova Music
        </h1>
        <p className="text-lg text-[#cbc3d7] font-medium max-w-xs mb-2">
          Your world, amplified.
        </p>
        <p className="text-xs text-[#958ea0] max-w-xs flex items-center justify-center gap-1">
          <Sparkles className="w-3.5 h-3.5 text-[#d0bcff]" /> Powered by InnerTube Audio Engine
        </p>
      </motion.div>

      {/* CTA Button */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.8, delay: 0.2 }}
        className="w-full max-w-sm z-10"
      >
        <button
          onClick={() => setScreen({ type: 'main', tab: 'home' })}
          className="w-full h-14 bg-gradient-to-r from-[#8B5CF6] to-[#A855F7] rounded-[20px] text-white font-semibold text-lg flex items-center justify-center gap-2 shadow-[0_0_30px_rgba(139,92,246,0.4)] hover:shadow-[0_0_40px_rgba(139,92,246,0.6)] active:scale-95 transition-all group cursor-pointer"
        >
          <span>Get Started</span>
          <ArrowRight className="w-5 h-5 transition-transform group-hover:translate-x-1.5" />
        </button>
      </motion.div>
    </div>
  );
};
