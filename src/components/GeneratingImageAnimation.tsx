"use client";

import { useEffect, useState, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Sparkles, Wand2, Zap, Star } from "lucide-react";

export default function GeneratingImageAnimation({ loading, aspectRatio, progress }: any) {
  const [messageIndex, setMessageIndex] = useState(0);
  const [clicks, setClicks] = useState<{ id: number; x: number; y: number }[]>([]);
  const containerRef = useRef<HTMLDivElement>(null);

  const messages = [
    "Initializing AI magic...",
    "Dreaming up concepts...",
    "Mixing colors and light...",
    "Adding magical details...",
    "Polishing every pixel...",
    "Almost ready to reveal...",
  ];

  // Cycle messages independent of progress
  useEffect(() => {
    if (!loading) return;
    const interval = setInterval(() => {
      setMessageIndex((prev) => (prev + 1) % messages.length);
    }, 2500);
    return () => clearInterval(interval);
  }, [loading]);

  // Handle click interactions
  const handleClick = (e: React.MouseEvent) => {
    if (!containerRef.current) return;
    const rect = containerRef.current.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;

    const newClick = { id: Date.now(), x, y };
    setClicks((prev) => [...prev, newClick]);

    // Cleanup click after animation
    setTimeout(() => {
      setClicks((prev) => prev.filter((c) => c.id !== newClick.id));
    }, 1000);
  };

  return (
    <div
      ref={containerRef}
      onClick={handleClick}
      className={`${aspectRatio == '1:1' ? 'aspect-square w-auto h-[40vh]' : aspectRatio == '9:16' ? 'aspect-[9/16] h-[70vh]' : 'aspect-[16/9] w-full'} relative rounded-2xl shadow-2xl overflow-hidden cursor-pointer group`}
    >
      <AnimatePresence mode="wait">
        {loading && (
          <motion.div
            className="absolute inset-0 flex flex-col items-center justify-center bg-black"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{
              opacity: 0,
              scale: 1.5,
              filter: "brightness(2)",
              transition: { duration: 0.8, ease: "easeInOut" }
            }}
          >
            {/* Dynamic Gradient Background */}
            <motion.div
              className="absolute inset-0 opacity-60"
              animate={{
                background: [
                  "radial-gradient(circle at 50% 50%, #4f46e5 0%, #0f172a 100%)",
                  "radial-gradient(circle at 50% 50%, #9333ea 0%, #0f172a 100%)",
                  "radial-gradient(circle at 50% 50%, #db2777 0%, #0f172a 100%)",
                  "radial-gradient(circle at 50% 50%, #4f46e5 0%, #0f172a 100%)",
                ],
              }}
              transition={{ duration: 8, repeat: Infinity, ease: "linear" }}
            />

            {/* Interactive Clicks/Sparkles */}
            {clicks.map((click) => (
              <motion.div
                key={click.id}
                className="absolute pointer-events-none"
                style={{ left: click.x, top: click.y }}
                initial={{ scale: 0, opacity: 1 }}
                animate={{ scale: 2.5, opacity: 0 }}
                transition={{ duration: 0.8 }}
              >
                <Sparkles className="w-8 h-8 text-yellow-300 fill-yellow-300" />
                <div className="absolute inset-0 bg-white/50 blur-xl rounded-full" />
              </motion.div>
            ))}

            {/* Floating Orbs */}
            {[...Array(5)].map((_, i) => (
              <motion.div
                key={i}
                className="absolute w-32 h-32 bg-white/5 rounded-full blur-3xl"
                animate={{
                  x: [Math.random() * 100 - 50, Math.random() * 100 - 50],
                  y: [Math.random() * 100 - 50, Math.random() * 100 - 50],
                  scale: [1, 1.2, 1],
                }}
                transition={{
                  duration: 5 + Math.random() * 5,
                  repeat: Infinity,
                  repeatType: "reverse",
                }}
                style={{
                  left: `${Math.random() * 100}%`,
                  top: `${Math.random() * 100}%`,
                }}
              />
            ))}

            {/* Central Content */}
            <div className="relative z-10 flex flex-col items-center gap-8">

              {/* Pulsing Magic Circle */}
              <div className="relative">
                <motion.div
                  className="absolute inset-0 bg-gradient-to-r from-blue-500 to-purple-500 rounded-full blur-xl"
                  animate={{ scale: [1, 1.2, 1], opacity: [0.5, 0.8, 0.5] }}
                  transition={{ duration: 2, repeat: Infinity }}
                />
                <div className="relative bg-black/40 backdrop-blur-xl p-6 rounded-full border border-white/10 shadow-2xl">
                  <Wand2 className="w-12 h-12 text-white" />
                </div>

                {/* Orbiting Particles */}
                <motion.div
                  className="absolute inset-0"
                  animate={{ rotate: 360 }}
                  transition={{ duration: 8, repeat: Infinity, ease: "linear" }}
                >
                  <div className="absolute -top-2 left-1/2 w-3 h-3 bg-blue-400 rounded-full blur-[2px] shadow-[0_0_10px_#60a5fa]" />
                </motion.div>
                <motion.div
                  className="absolute inset-0"
                  animate={{ rotate: -360 }}
                  transition={{ duration: 12, repeat: Infinity, ease: "linear" }}
                >
                  <div className="absolute -bottom-2 left-1/2 w-2 h-2 bg-purple-400 rounded-full blur-[2px] shadow-[0_0_10px_#c084fc]" />
                </motion.div>
              </div>

              {/* Progress & Message */}
              <div className="flex flex-col items-center gap-4 text-center px-4">
                <motion.div
                  className="text-5xl font-black text-transparent bg-clip-text bg-gradient-to-r from-white via-blue-200 to-white drop-shadow-[0_0_15px_rgba(255,255,255,0.5)]"
                  animate={{ scale: [1, 1.05, 1] }}
                  transition={{ duration: 1, repeat: Infinity }}
                >
                  {Math.floor(progress)}%
                </motion.div>

                <div className="h-8 overflow-hidden">
                  <AnimatePresence mode="wait">
                    <motion.p
                      key={messageIndex}
                      initial={{ y: 20, opacity: 0 }}
                      animate={{ y: 0, opacity: 1 }}
                      exit={{ y: -20, opacity: 0 }}
                      className="text-lg font-medium text-blue-200 flex items-center gap-2"
                    >
                      <Star className="w-4 h-4 fill-blue-200" />
                      {messages[messageIndex]}
                      <Star className="w-4 h-4 fill-blue-200" />
                    </motion.p>
                  </AnimatePresence>
                </div>
              </div>

              {/* Interactive Hint */}
              <motion.p
                className="text-white/40 text-sm font-light tracking-widest uppercase"
                animate={{ opacity: [0.3, 0.7, 0.3] }}
                transition={{ duration: 3, repeat: Infinity }}
              >
                Tap anywhere to add magic
              </motion.p>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
