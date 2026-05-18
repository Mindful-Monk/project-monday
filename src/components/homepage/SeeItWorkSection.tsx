'use client'

import React, { useState, useEffect, useRef, useCallback } from 'react'
import Image from 'next/image'
import { motion, AnimatePresence } from 'framer-motion'
import { Sparkles } from 'lucide-react'

interface NicheDemo {
  niche: string
  title: string
  thumbnail: string
}

const demos: NicheDemo[] = [
  { niche: 'Gaming', title: 'I Played the Most Dangerous Game Ever Made', thumbnail: '/showcaseImg/up/1.webp' },
  { niche: 'Finance', title: 'Millionaires VS Billionaires – What They Don\'t Tell You', thumbnail: '/showcaseImg/up/3.webp' },
  { niche: 'Vlogs', title: 'I Spent 24 Hours in a Luxury Underground Bunker', thumbnail: '/showcaseImg/up/5.webp' },
  { niche: 'Tech', title: 'This AI Will Change Everything You Know About Coding', thumbnail: '/showcaseImg/up/7.webp' },
]

const TYPING_SPEED = 45   // ms per character
const HOLD_AFTER_TYPE = 800 // ms to show full title before thumbnail
const RESULT_HOLD = 3000   // ms to show result before cycling

const SeeItWorkSection: React.FC = () => {
  const [activeIdx, setActiveIdx] = useState(0)
  const [typedText, setTypedText] = useState('')
  const [phase, setPhase] = useState<'typing' | 'generating' | 'result'>('typing')
  const [userInteracted, setUserInteracted] = useState(false)
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null)

  const demo = demos[activeIdx]

  // Typing animation
  useEffect(() => {
    setTypedText('')
    setPhase('typing')
    let charIdx = 0

    const typeInterval = setInterval(() => {
      charIdx++
      setTypedText(demo.title.slice(0, charIdx))
      if (charIdx >= demo.title.length) {
        clearInterval(typeInterval)
        // Wait a beat, then show "generating"
        timerRef.current = setTimeout(() => {
          setPhase('generating')
          // After a brief "generating" flash, show result
          timerRef.current = setTimeout(() => {
            setPhase('result')
          }, HOLD_AFTER_TYPE)
        }, 400)
      }
    }, TYPING_SPEED)

    return () => {
      clearInterval(typeInterval)
      if (timerRef.current) clearTimeout(timerRef.current)
    }
  }, [activeIdx, demo.title])

  // Auto-cycle when result is showing (unless user manually picked)
  useEffect(() => {
    if (phase !== 'result') return
    const cycleTimer = setTimeout(() => {
      setUserInteracted(false)
      setActiveIdx((prev) => (prev + 1) % demos.length)
    }, RESULT_HOLD)
    return () => clearTimeout(cycleTimer)
  }, [phase])

  const handleChipClick = useCallback((idx: number) => {
    setUserInteracted(true)
    setActiveIdx(idx)
  }, [])

  return (
    <section className="py-16 md:py-24 bg-[#0A0A0A]">
      <div className="container mx-auto px-4">
        {/* Heading */}
        <div className="text-center mb-10">
          <h2 className="text-3xl md:text-4xl font-bold tracking-tight mb-3">
            See it <span className="text-transparent bg-clip-text bg-gradient-to-r from-[#FF2D87] to-[#FF4D9E]">work</span>
          </h2>
          <p className="text-gray-400 text-base md:text-lg">Pick a niche. Watch NeamX generate a thumbnail in seconds.</p>
        </div>

        {/* Niche Chips */}
        <div className="flex items-center justify-center gap-2 mb-8">
          {demos.map((d, i) => (
            <button
              key={d.niche}
              onClick={() => handleChipClick(i)}
              className={`px-4 py-2 rounded-full text-sm font-semibold transition-all duration-200 border ${
                activeIdx === i
                  ? 'bg-[#FF2D87] border-[#FF2D87] text-white shadow-lg shadow-[#FF2D87]/20'
                  : 'bg-transparent border-white/10 text-gray-400 hover:border-white/30 hover:text-white'
              }`}
            >
              {d.niche}
            </button>
          ))}
        </div>

        {/* Demo Card */}
        <div className="max-w-2xl mx-auto">
          <div className="rounded-2xl bg-[#141414] border border-white/[0.06] overflow-hidden shadow-2xl">
            {/* Mock Input */}
            <div className="px-5 py-4 border-b border-white/[0.06] flex items-center gap-3">
              <div className="w-2 h-2 rounded-full bg-[#FF2D87] animate-pulse flex-shrink-0" />
              <span className="text-white text-sm md:text-base font-mono">
                {typedText}
                <span className="animate-pulse text-[#FF2D87]">|</span>
              </span>
            </div>

            {/* Result Area */}
            <div className="relative aspect-video bg-[#0f0f0f]">
              <AnimatePresence mode="wait">
                {phase === 'typing' && (
                  <motion.div
                    key="typing"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    className="absolute inset-0 flex items-center justify-center"
                  >
                    <div className="text-center">
                      <div className="w-8 h-8 border-2 border-white/10 border-t-[#FF2D87] rounded-full animate-spin mx-auto mb-3" />
                      <p className="text-gray-500 text-sm">Typing title...</p>
                    </div>
                  </motion.div>
                )}

                {phase === 'generating' && (
                  <motion.div
                    key="generating"
                    initial={{ opacity: 0, scale: 0.95 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0, scale: 0.95 }}
                    className="absolute inset-0 flex items-center justify-center"
                  >
                    <div className="text-center">
                      <Sparkles className="w-8 h-8 text-[#FF2D87] animate-pulse mx-auto mb-3" />
                      <p className="text-white text-sm font-medium">Generating thumbnail...</p>
                    </div>
                  </motion.div>
                )}

                {phase === 'result' && (
                  <motion.div
                    key={`result-${activeIdx}`}
                    initial={{ opacity: 0, scale: 0.97 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0 }}
                    transition={{ duration: 0.4 }}
                    className="absolute inset-0"
                  >
                    <Image
                      src={demo.thumbnail}
                      fill
                      className="object-cover"
                      alt={`Generated thumbnail for: ${demo.title}`}
                      sizes="(max-width: 768px) 100vw, 672px"
                    />
                    {/* "Generated" badge */}
                    <div className="absolute top-3 right-3 px-3 py-1 rounded-full bg-[#FF2D87] text-white text-xs font-bold flex items-center gap-1.5 shadow-lg">
                      <Sparkles className="w-3 h-3" />
                      Generated
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </div>

          {/* Cycle indicator dots */}
          <div className="flex items-center justify-center gap-1.5 mt-4">
            {demos.map((_, i) => (
              <div
                key={i}
                className={`h-1 rounded-full transition-all duration-300 ${
                  i === activeIdx ? 'w-6 bg-[#FF2D87]' : 'w-1.5 bg-white/20'
                }`}
              />
            ))}
          </div>
        </div>
      </div>
    </section>
  )
}

export default SeeItWorkSection
