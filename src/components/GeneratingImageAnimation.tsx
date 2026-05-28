"use client";

import { useEffect, useState, useMemo } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  Brain,
  Globe,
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

/* ── V4 "thinking" phrases that cycle while generating ── */
const V4_THOUGHTS = [
  "Understanding your intent…",
  "Researching trending thumbnails…",
  "Analyzing competitor visuals…",
  "Planning spatial composition…",
  "Choosing optimal color palette…",
  "Mapping text placement zones…",
  "Evaluating visual hierarchy…",
  "Selecting lighting approach…",
  "Optimizing for click-through…",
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

  /* ── Particle positions (memoized to avoid re-renders) ── */
  const particles = useMemo(
    () =>
      Array.from({ length: 14 }, (_, i) => ({
        id: i,
        x: `${8 + Math.random() * 84}%`,
        y: `${8 + Math.random() * 84}%`,
        size: 2 + Math.random() * 3,
        delay: Math.random() * 4,
        dur: 3 + Math.random() * 4,
      })),
    []
  );

  return (
    <div className="relative w-full aspect-[16/9] mx-auto rounded-2xl overflow-hidden bg-[#050505] border border-white/10 shadow-2xl">
      {/* ── 1. Ambient background ── */}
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

      {/* ── 2. Floating particles (V4 only) ── */}
      {isV4 &&
        particles.map((p) => (
          <motion.div
            key={p.id}
            className="absolute rounded-full bg-purple-400/40"
            style={{ left: p.x, top: p.y, width: p.size, height: p.size }}
            animate={{ opacity: [0, 0.8, 0], y: [0, -20, 0] }}
            transition={{
              duration: p.dur,
              repeat: Infinity,
              delay: p.delay,
              ease: "easeInOut",
            }}
          />
        ))}

      {/* ── 3. Grain overlay ── */}
      <div className="absolute inset-0 opacity-[0.05] bg-[url('https://grainy-gradients.vercel.app/noise.svg')]" />

      {/* ── 4. Central HUD ── */}
      <div className="absolute inset-0 flex flex-col items-center justify-center z-10 p-8">
        {/* Progress ring */}
        <div className="relative mb-6">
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
              strokeDasharray="289.027"
              strokeDashoffset={289.027 - (progress / 100) * 289.027}
              strokeLinecap="round"
              className="transition-all duration-300 ease-out"
            />
            <defs>
              <linearGradient
                id="loaderGradient"
                x1="0%"
                y1="0%"
                x2="100%"
                y2="0%"
              >
                <stop offset="0%" stopColor={isV4 ? "#a855f7" : "#8b5cf6"} />
                <stop offset="100%" stopColor={isV4 ? "#6366f1" : "#3b82f6"} />
              </linearGradient>
            </defs>
          </svg>

          {/* Center icon */}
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

        {/* Percentage */}
        <motion.div className="text-3xl font-bold text-white tracking-tight tabular-nums mb-1">
          {Math.round(progress)}%
        </motion.div>

        {/* Step label (non-V4) OR Thinking/Generating ticker (V4) */}
        {isV4 ? (
          <div className="w-72 mt-2">
            <div className="flex items-center gap-2 justify-center mb-2">
              {progress >= 56 ? (
                <>
                  <Sparkles size={12} className="text-purple-400" />
                  <span className="text-[10px] uppercase tracking-widest text-purple-400/80 font-semibold">
                    Generating
                  </span>
                </>
              ) : (
                <>
                  <Brain size={12} className="text-purple-400" />
                  <span className="text-[10px] uppercase tracking-widest text-purple-400/80 font-semibold">
                    Thinking
                  </span>
                </>
              )}
              <span className="flex gap-0.5">
                {[0, 1, 2].map((i) => (
                  <motion.span
                    key={i}
                    className="w-1 h-1 rounded-full bg-purple-400"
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
            <div className="h-5 overflow-hidden relative">
              <AnimatePresence mode="wait">
                {progress >= 99 ? (
                  <motion.p
                    key="hold-tight"
                    initial={{ y: 14, opacity: 0, filter: "blur(2px)" }}
                    animate={{ y: 0, opacity: 0.7, filter: "blur(0px)" }}
                    transition={{ duration: 0.4 }}
                    className="text-[11px] text-amber-400/70 text-center font-mono absolute w-full"
                  >
                    Almost there — hold tight ✨
                  </motion.p>
                ) : (
                  <motion.p
                    key={thought}
                    initial={{ y: 14, opacity: 0, filter: "blur(2px)" }}
                    animate={{ y: 0, opacity: 0.6, filter: "blur(0px)" }}
                    exit={{ y: -14, opacity: 0, filter: "blur(2px)" }}
                    transition={{ duration: 0.4 }}
                    className="text-[11px] text-white/50 text-center font-mono absolute w-full"
                  >
                    {V4_THOUGHTS[thought]}
                  </motion.p>
                )}
              </AnimatePresence>
            </div>
          </div>
        ) : (
          <div className="h-6 overflow-hidden relative w-64 mb-1">
            <AnimatePresence mode="wait">
              <motion.p
                key={step}
                initial={{ y: 20, opacity: 0 }}
                animate={{ y: 0, opacity: 1 }}
                exit={{ y: -20, opacity: 0 }}
                className="text-xs font-medium text-gray-400 uppercase tracking-widest absolute w-full text-center"
              >
                {steps[step].text}
              </motion.p>
            </AnimatePresence>
          </div>
        )}


      </div>

      {/* ── 5. Bottom bar ── */}
      <div className="absolute bottom-0 left-0 right-0 p-4 border-t border-white/5 bg-black/20 backdrop-blur-md flex justify-between text-[10px] text-white/30 font-mono uppercase tracking-widest">
        <span>NeamX AI {isV4 && "· V4"}</span>
        <div className="flex items-center gap-2">
          <span className="w-1.5 h-1.5 rounded-full bg-green-500/50 animate-pulse" />
          {isV4
            ? progress >= 99
              ? "Finishing up"
              : progress >= 56
                ? "Generating"
                : "Reasoning"
            : "Processing"
          }
        </div>
      </div>
    </div>
  );
}