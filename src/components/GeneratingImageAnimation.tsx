"use client";

import { useEffect, useState, useMemo } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  Brain,
  Sparkles,
  Cpu,
  Layers,
  ImageIcon,
  Aperture,
  Palette,
  Search,
  Lightbulb,
  Eye,
} from "lucide-react";

import Image from "next/image";

/* ── V4 "thinking" phrases that cycle while generating ── */
const V4_THOUGHTS = [
  "Understanding your intent…",
  "Researching trending visuals…",
  "Analyzing competitor design patterns…",
  "Planning spatial composition…",
  "Choosing optimal color harmony…",
  "Mapping typography zones…",
  "Evaluating visual hierarchy…",
  "Calibrating cinematic lighting…",
  "Optimizing for maximum CTR…",
  "Rendering final pixels…",
];

interface Props {
  loading: boolean;
  aspectRatio: string;
  progress: number;
  modelVersion?: string;
}

export default function GeneratingImageAnimation({
  loading,
  aspectRatio,
  progress,
  modelVersion,
}: Props) {
  const [step, setStep] = useState(0);
  const [thought, setThought] = useState(0);

  const isV4 = modelVersion === "V4" || modelVersion === "V4_mini";

  /* ── Standard steps (all models) ── */
  const steps = useMemo(
    () =>
      isV4
        ? [
            { text: "Searching the web…", icon: Search },
            { text: "Reasoning through prompt…", icon: Brain },
            { text: "Planning composition…", icon: Lightbulb },
            { text: "Generating image…", icon: Sparkles },
            { text: "Refining details…", icon: Eye },
            { text: "Finalizing render…", icon: ImageIcon },
          ]
        : [
            { text: "Analyzing input…", icon: Cpu },
            { text: "Generating assets…", icon: Layers },
            { text: "Weaving colors…", icon: Palette },
            { text: "Enhancing textures…", icon: Aperture },
            { text: "Adding magic dust…", icon: Sparkles },
            { text: "Finalizing render…", icon: ImageIcon },
          ],
    [isV4]
  );

  /* ── Map progress → step index ── */
  useEffect(() => {
    if (!loading) return;
    const idx = Math.min(
      Math.floor((progress / 100) * steps.length),
      steps.length - 1
    );
    setStep(idx);
  }, [progress, loading, steps]);

  /* ── V4 thinking ticker ── */
  useEffect(() => {
    if (!loading || !isV4) return;
    const interval = setInterval(() => {
      setThought((t) => (t + 1) % V4_THOUGHTS.length);
    }, 2800);
    return () => clearInterval(interval);
  }, [loading, isV4]);

  const CurrentIcon = steps[step].icon;

  /* ── Elegant particles with varied colors, sizes, and slow drifting ── */
  const particles = useMemo(
    () =>
      Array.from({ length: 20 }, (_, i) => {
        const colors = [
          "rgba(168, 85, 247, 0.35)", // Purple
          "rgba(99, 102, 241, 0.35)",  // Indigo
          "rgba(59, 130, 246, 0.35)",  // Blue
          "rgba(236, 72, 153, 0.25)",  // Pink
          "rgba(251, 191, 36, 0.25)",  // Amber
        ];
        return {
          id: i,
          x: `${4 + Math.random() * 92}%`,
          y: `${10 + Math.random() * 80}%`,
          size: 1.2 + Math.random() * 1.8,
          color: colors[Math.floor(Math.random() * colors.length)],
          delay: Math.random() * 6,
          dur: 5 + Math.random() * 6,
        };
      }),
    []
  );

  /* ── Dynamic aspect ratio styling for real-time fidelity ── */
  const aspectClass = useMemo(() => {
    if (aspectRatio === "9:16") return "aspect-[9/16] max-w-[340px]";
    if (aspectRatio === "1:1") return "aspect-square max-w-[480px]";
    return "aspect-[16/9] w-full";
  }, [aspectRatio]);

  return (
    <div className={`relative w-full mx-auto rounded-2xl overflow-hidden bg-gradient-to-br from-[#0a0911] via-[#040407] to-[#010103] border border-white/[0.06] shadow-[inset_0_1px_1px_rgba(255,255,255,0.05),_0_25px_60px_-15px_rgba(0,0,0,0.9)] transition-all duration-500 ${aspectClass}`}>
      
      {/* ── 1. High-Fidelity Ambient Background Glows ── */}
      <div className="absolute inset-0 opacity-25 overflow-hidden pointer-events-none">
        {/* Glow 1: Top-Left Violet */}
        <motion.div
          className="absolute top-[-20%] left-[-20%] w-[80%] h-[80%] rounded-full bg-purple-600/20 blur-[100px]"
          animate={{
            scale: [1, 1.15, 1],
            x: [0, 20, 0],
            y: [0, -15, 0],
          }}
          transition={{ duration: 12, repeat: Infinity, ease: "easeInOut" }}
        />
        {/* Glow 2: Bottom-Right Indigo-Blue */}
        <motion.div
          className="absolute bottom-[-30%] right-[-20%] w-[90%] h-[90%] rounded-full bg-indigo-600/15 blur-[120px]"
          animate={{
            scale: [1, 1.2, 1],
            x: [0, -25, 0],
            y: [0, 20, 0],
          }}
          transition={{ duration: 15, repeat: Infinity, ease: "easeInOut" }}
        />
        {/* Glow 3: Center-Left Pink */}
        <motion.div
          className="absolute top-[20%] left-[-30%] w-[70%] h-[70%] rounded-full bg-pink-600/10 blur-[90px]"
          animate={{
            scale: [1, 1.1, 1],
            x: [0, 15, 0],
          }}
          transition={{ duration: 10, repeat: Infinity, ease: "easeInOut" }}
        />
      </div>

      {/* ── 2. Floating Starfield / Particles ── */}
      {isV4 &&
        particles.map((p) => (
          <motion.div
            key={p.id}
            className="absolute rounded-full pointer-events-none"
            style={{ 
              left: p.x, 
              top: p.y, 
              width: p.size, 
              height: p.size, 
              backgroundColor: p.color,
              boxShadow: `0 0 8px ${p.color}`
            }}
            animate={{ 
              opacity: [0, 0.75, 0], 
              y: [0, -40, 0],
              x: [0, 10, 0]
            }}
            transition={{
              duration: p.dur,
              repeat: Infinity,
              delay: p.delay,
              ease: "easeInOut",
            }}
          />
        ))}

      {/* ── 3. Subtle Technical Overlay Grid & Grain ── */}
      <div className="absolute inset-0 opacity-[0.03] bg-[linear-gradient(to_right,rgba(255,255,255,0.05)_1px,transparent_1px),linear-gradient(to_bottom,rgba(255,255,255,0.05)_1px,transparent_1px)] bg-[size:24px_24px] pointer-events-none" />
      <div className="absolute inset-0 opacity-[0.04] bg-[url('https://grainy-gradients.vercel.app/noise.svg')] pointer-events-none" />

      {/* ── 4. Central HUD Control Center ── */}
      <div className="absolute inset-0 flex flex-col items-center justify-center z-10 p-6">
        
        {/* Progress Concentric Rings */}
        <div className="relative mb-5 flex items-center justify-center">
          {/* Inner glass backplate */}
          <div className="absolute w-20 h-20 rounded-full bg-white/[0.01] border border-white/[0.03] backdrop-blur-[2px] pointer-events-none" />
          
          <svg className="w-28 h-28 transform -rotate-90">
            {/* Outer dotted decorative ring (rotates slowly) */}
            <motion.circle
              cx="56"
              cy="56"
              r="53"
              stroke="rgba(255, 255, 255, 0.02)"
              strokeWidth="1"
              strokeDasharray="2 6"
              fill="transparent"
              animate={{ rotate: 360 }}
              transition={{ duration: 50, repeat: Infinity, ease: "linear" }}
              style={{ transformOrigin: "center" }}
            />
            
            {/* Middle Track */}
            <circle
              cx="56"
              cy="56"
              r="46"
              stroke="rgba(255, 255, 255, 0.04)"
              strokeWidth="1.5"
              fill="transparent"
            />
            
            {/* Active Glowing Progress Arc */}
            <motion.circle
              cx="56"
              cy="56"
              r="46"
              stroke="url(#hudLoaderGradient)"
              strokeWidth="2.5"
              fill="transparent"
              strokeDasharray="289.027"
              strokeDashoffset={289.027 - (progress / 100) * 289.027}
              strokeLinecap="round"
              className="transition-all duration-300 ease-out"
              style={{
                filter: "drop-shadow(0 0 5px rgba(168, 85, 247, 0.5))",
              }}
            />
            
            <defs>
              <linearGradient
                id="hudLoaderGradient"
                x1="0%"
                y1="0%"
                x2="100%"
                y2="100%"
              >
                <stop offset="0%" stopColor={isV4 ? "#d8b4fe" : "#a78bfa"} />
                <stop offset="50%" stopColor={isV4 ? "#a855f7" : "#8b5cf6"} />
                <stop offset="100%" stopColor={isV4 ? "#6366f1" : "#3b82f6"} />
              </linearGradient>
            </defs>
          </svg>

          {/* Central Branded NeamX Logo */}
          <div className="absolute inset-0 flex items-center justify-center">
            <motion.div
              animate={{ 
                scale: [0.93, 1.07, 0.93],
                rotate: [0, 8, -8, 0],
              }}
              transition={{ 
                duration: 5, 
                repeat: Infinity, 
                ease: "easeInOut" 
              }}
              className="relative w-8 h-8 flex items-center justify-center select-none pointer-events-none"
              style={{
                filter: "drop-shadow(0 0 7px rgba(168, 85, 247, 0.6))",
              }}
            >
              <Image
                src="/logo.webp"
                alt="NeamX Logo"
                width={32}
                height={32}
                className="object-contain"
                priority
              />
            </motion.div>
          </div>
        </div>

        {/* Minimalist Large Percentage */}
        <motion.div className="text-5xl font-extralight text-white tracking-tighter tabular-nums mb-1.5 select-none">
          {Math.round(progress)}<span className="text-xl text-white/30 ml-0.5">%</span>
        </motion.div>

        {/* Step Ticker */}
        {isV4 ? (
          <div className="w-72 mt-1 flex flex-col items-center">
            {/* High-fidelity Glass Pill Badge */}
            <div className="flex items-center gap-2 px-3 py-1 rounded-full bg-white/[0.02] border border-white/[0.06] backdrop-blur-md shadow-[0_4px_12px_rgba(0,0,0,0.4)] mb-3">
              <span className="relative flex h-2 w-2">
                <span className={`animate-ping absolute inline-flex h-full w-full rounded-full opacity-75 ${progress >= 56 ? "bg-blue-400" : "bg-purple-400"}`}></span>
                <span className={`relative inline-flex rounded-full h-2 w-2 ${progress >= 56 ? "bg-blue-500" : "bg-purple-500"}`}></span>
              </span>
              <span className="text-[9px] uppercase tracking-[0.2em] text-white/70 font-semibold font-mono">
                {progress >= 56 ? "Generating" : "Thinking"}
              </span>
              
              <span className="flex gap-0.5 ml-1">
                {[0, 1, 2].map((i) => (
                  <motion.span
                    key={i}
                    className={`w-1 h-1 rounded-full ${progress >= 56 ? "bg-blue-400/80" : "bg-purple-400/80"}`}
                    animate={{ opacity: [0.2, 1, 0.2] }}
                    transition={{
                      duration: 1.2,
                      repeat: Infinity,
                      delay: i * 0.2,
                    }}
                  />
                ))}
              </span>
            </div>

            {/* Cycling thoughts with slide, fade, and blur-in */}
            <div className="h-6 overflow-hidden relative w-full flex justify-center items-center">
              <AnimatePresence mode="wait">
                {progress >= 99 ? (
                  <motion.p
                    key="hold-tight"
                    initial={{ y: 8, opacity: 0, filter: "blur(1.5px)" }}
                    animate={{ y: 0, opacity: 0.8, filter: "blur(0px)" }}
                    exit={{ y: -8, opacity: 0, filter: "blur(1.5px)" }}
                    transition={{ duration: 0.35 }}
                    className="text-[11px] text-amber-300/80 text-center font-mono tracking-wide absolute w-full"
                  >
                    Almost there — hold tight ✨
                  </motion.p>
                ) : (
                  <motion.p
                    key={thought}
                    initial={{ y: 8, opacity: 0, filter: "blur(2px)" }}
                    animate={{ y: 0, opacity: 0.5, filter: "blur(0px)" }}
                    exit={{ y: -8, opacity: 0, filter: "blur(2px)" }}
                    transition={{ duration: 0.35 }}
                    className="text-[11px] text-white/60 text-center font-mono tracking-wide absolute w-full px-4 truncate"
                  >
                    {V4_THOUGHTS[thought]}
                  </motion.p>
                )}
              </AnimatePresence>
            </div>
          </div>
        ) : (
          <div className="h-6 overflow-hidden relative w-64 mt-1 flex justify-center items-center">
            <AnimatePresence mode="wait">
              <motion.p
                key={step}
                initial={{ y: 8, opacity: 0, filter: "blur(1.5px)" }}
                animate={{ y: 0, opacity: 0.55, filter: "blur(0px)" }}
                exit={{ y: -8, opacity: 0, filter: "blur(1.5px)" }}
                transition={{ duration: 0.35 }}
                className="text-[10px] font-mono text-zinc-400 uppercase tracking-[0.22em] absolute w-full text-center"
              >
                {steps[step].text}
              </motion.p>
            </AnimatePresence>
          </div>
        )}
      </div>

      {/* ── 5. Integrated Glassmorphic Status Bar ── */}
      <div className="absolute bottom-0 left-0 right-0 p-4 bg-gradient-to-t from-black/70 to-transparent flex items-center justify-between text-[9px] text-white/30 font-mono uppercase tracking-[0.25em] select-none z-20">
        <div className="flex items-center gap-2">
          <span className="w-1 h-1 rounded-full bg-white/25" />
          <span>NEAMX AI {isV4 && "· V4"}</span>
        </div>
        
        <div className="flex items-center gap-2 bg-white/[0.02] border border-white/[0.05] px-2.5 py-1 rounded-md backdrop-blur-md shadow-[0_2px_8px_rgba(0,0,0,0.3)]">
          <span className="relative flex h-1.5 w-1.5">
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
            <span className="relative inline-flex rounded-full h-1.5 w-1.5 bg-emerald-500"></span>
          </span>
          <span className="text-white/40 font-semibold tracking-[0.2em] text-[8.5px]">
            {isV4
              ? progress >= 99
                ? "Finishing"
                : progress >= 56
                  ? "Generating"
                  : "Reasoning"
              : "Processing"
            }
          </span>
        </div>
      </div>
    </div>
  );
}