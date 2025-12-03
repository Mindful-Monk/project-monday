"use client";

import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Sparkles, Cpu, Layers, ImageIcon, Aperture, Palette } from "lucide-react";

export default function GeneratingImageAnimation({ loading, aspectRatio, progress }: any) {
  const [step, setStep] = useState(0);

  const steps = [
    { text: "Analyzing input...", icon: Cpu },
    { text: "Generating assets...", icon: Layers },
    { text: "Weaving colors...", icon: Palette },
    { text: "Enhancing textures...", icon: Aperture },
    { text: "Adding magic dust...", icon: Sparkles },
    { text: "Finalizing render...", icon: ImageIcon },
  ];
  useEffect(() => {
    if (!loading) return;
    // Map progress (0-100) to the 4 steps
    const currentStepIndex = Math.min(Math.floor((progress / 100) * steps.length), steps.length - 1);
    setStep(currentStepIndex);
  }, [progress, loading]);

  // Dynamic Sizing based on aspect ratio
  const widthClass = aspectRatio === '1:1' ? 'w-[400px]' : aspectRatio === '9:16' ? 'w-[300px]' : 'w-full';
  const heightClass = aspectRatio === '1:1' ? 'h-[400px]' : aspectRatio === '9:16' ? 'h-[533px]' : 'h-[360px]';

  const CurrentIcon = steps[step].icon;

  return (
    <div className={`relative ${widthClass} ${heightClass} rounded-2xl overflow-hidden bg-[#050505] border border-white/10 shadow-2xl`}>

      {/* 1. The "Latent" Background Effect (Slow, blurry blobs representing AI thinking) */}
      <div className="absolute inset-0 opacity-30">
        <motion.div
          className="absolute top-[-50%] left-[-50%] w-[200%] h-[200%] bg-[radial-gradient(circle_at_center,_var(--tw-gradient-stops))] from-indigo-500/20 via-purple-500/5 to-transparent blur-3xl"
          animate={{ rotate: 360, scale: [1, 1.1, 1] }}
          transition={{ duration: 15, repeat: Infinity, ease: "linear" }}
        />
        <motion.div
          className="absolute bottom-[-50%] right-[-50%] w-[200%] h-[200%] bg-[radial-gradient(circle_at_center,_var(--tw-gradient-stops))] from-blue-500/20 via-cyan-500/5 to-transparent blur-3xl"
          animate={{ rotate: -360, scale: [1, 1.2, 1] }}
          transition={{ duration: 20, repeat: Infinity, ease: "linear" }}
        />
      </div>

      {/* 2. Grain Overlay (Adds texture to remove the "cheap digital" look) */}
      <div className="absolute inset-0 opacity-[0.05] bg-[url('https://grainy-gradients.vercel.app/noise.svg')]" />

      {/* 3. Central HUD */}
      <div className="absolute inset-0 flex flex-col items-center justify-center z-10 p-8">

        {/* Progress Ring (SVG for perfect precision) */}
        <div className="relative mb-8">
          <svg className="w-24 h-24 transform -rotate-90">
            {/* Track */}
            <circle
              cx="48"
              cy="48"
              r="46"
              stroke="currentColor"
              strokeWidth="1.5"
              fill="transparent"
              className="text-white/5"
            />
            {/* Indicator */}
            <motion.circle
              cx="48"
              cy="48"
              r="46"
              stroke="url(#loaderGradient)"
              strokeWidth="2"
              fill="transparent"
              strokeDasharray="289.02652413026095" // 2 * PI * 46
              strokeDashoffset={289.02652413026095 - (progress / 100) * 289.02652413026095}
              strokeLinecap="round"
              className="transition-all duration-300 ease-out"
            />
            <defs>
              <linearGradient id="loaderGradient" x1="0%" y1="0%" x2="100%" y2="0%">
                <stop offset="0%" stopColor="#8b5cf6" />
                <stop offset="100%" stopColor="#3b82f6" />
              </linearGradient>
            </defs>
          </svg>

          {/* Center Icon (Changes based on step) */}
          <div className="absolute inset-0 flex items-center justify-center text-white/80">
            <AnimatePresence mode="wait">
              <motion.div
                key={step}
                initial={{ opacity: 0, scale: 0.5, filter: "blur(4px)" }}
                animate={{ opacity: 1, scale: 1, filter: "blur(0px)" }}
                exit={{ opacity: 0, scale: 0.5, filter: "blur(4px)" }}
                transition={{ duration: 0.3 }}
              >
                <CurrentIcon size={28} strokeWidth={1.5} />
              </motion.div>
            </AnimatePresence>
          </div>
        </div>

        {/* Text Status */}
        <div className="text-center space-y-1">
          <motion.div
            className="text-3xl font-bold text-white tracking-tight tabular-nums"
          >
            {Math.round(progress)}%
          </motion.div>

          <div className="h-6 overflow-hidden relative w-64">
            <AnimatePresence mode="wait">
              <motion.p
                key={step}
                initial={{ y: 20, opacity: 0 }}
                animate={{ y: 0, opacity: 1 }}
                exit={{ y: -20, opacity: 0 }}
                className="text-xs font-medium text-gray-400 uppercase tracking-widest absolute w-full"
              >
                {steps[step].text}
              </motion.p>
            </AnimatePresence>
          </div>
        </div>
      </div>

      {/* 4. Bottom Metadata (Adds a "Pro Software" feel) */}
      <div className="absolute bottom-0 left-0 right-0 p-4 border-t border-white/5 bg-black/20 backdrop-blur-md flex justify-between text-[10px] text-white/30 font-mono uppercase tracking-widest">
        <span>NeamX AI</span>
        <div className="flex items-center gap-2">
          <span className="w-1.5 h-1.5 rounded-full bg-green-500/50 animate-pulse" />
          Processing
        </div>
      </div>

    </div>
  );
}