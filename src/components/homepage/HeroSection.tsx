'use client'

import React, { useCallback, useEffect, useRef, useState } from 'react'
import { ArrowRight, Download, Play, Sparkles } from 'lucide-react'
import Image from 'next/image'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { motion, AnimatePresence, useScroll, useTransform } from 'framer-motion'

interface AvatarData {
  src: string
  alt: string
}

const avatars: AvatarData[] = [
  { src: '/media/testimonialAvatar1.webp', alt: 'Creator using NeamX' },
  { src: '/media/testimonialAvatar2.1.webp', alt: 'YouTuber using NeamX' },
  { src: '/media/testimonialAvatar3.1.webp', alt: 'Digital creator with NeamX' },
  { src: '/media/testimonialAvatar4.1.webp', alt: 'Happy user of NeamX' },
]

// ── Pre-generated title - thumbnail mapping ──
const demoTitles = [
  { title: "The Crash of Flight 103", thumbnail: "/showcaseImg/demo/1.webp" },
  { title: "Why Dogs Stare?", thumbnail: "/showcaseImg/demo/2.webp" },
  { title: "GTA V Cars Jump From Extreme Height", thumbnail: "/showcaseImg/demo/3.webp" },
  { title: "My First Vlog", thumbnail: "/showcaseImg/demo/5.webp" },
  { title: "SMP Video Minecraft", thumbnail: "/showcaseImg/demo/6.webp" },
  { title: "Reacting to Your Memes", thumbnail: "/showcaseImg/demo/7.webp" },
  { title: "My Cat's Revenge Story", thumbnail: "/showcaseImg/demo/4.webp" },
  { title: "The Rise of Netflix", thumbnail: "/showcaseImg/demo/8.webp" },
]

// Showcase thumbnails with view counts
const heroThumbnails = [
  [
    { src: '/showcaseImg/up/2.1.webp', views: '890,000+', title: 'Iceberg of Misterious people', alt: 'AI-generated YouTube thumbnail for mystery documentary video' },
    { src: '/showcaseImg/up/1.1.webp', views: '1,200,000+', title: 'Lionel Messi\'s Final Match', alt: 'AI-generated YouTube thumbnail for sports video about Messi' },
    { src: '/showcaseImg/up/3.2.webp', views: '2,100,000+', title: 'How I Tricked The Internet', alt: 'AI-generated viral YouTube thumbnail with high CTR' },
  ],
  [
    { src: '/showcaseImg/up/4.1.webp', views: '3,400,000+', title: 'Whom You are Loyal To?', alt: 'NeamX AI thumbnail maker output for trending YouTube video' },
    { src: '/showcaseImg/up/5.1.webp', views: '670,000+', title: 'China’s Dirty Money Problem, Explained', alt: 'AI-generated YouTube thumbnail for finance and documentary niche' },
    { src: '/showcaseImg/up/6.1.webp', views: '1,800,000+', title: 'Finally My Cat Eat a Food', alt: 'AI-generated YouTube thumbnail for pet and vlog channel' },
  ],
  [
    { src: '/showcaseImg/up/7.1.webp', views: '4,200,000+', title: 'Why CR7 is the GOAT?', alt: 'AI-generated YouTube thumbnail for football sports content' },
    { src: '/showcaseImg/up/8.1.webp', views: '950,000+', title: 'BGMI Live Stream Play', alt: 'AI-generated YouTube thumbnail for gaming live stream' },
    { src: '/showcaseImg/up/9.1.webp', views: '1,500,000+', title: 'Learn to Speak Gujarati', alt: 'AI-generated YouTube thumbnail for education and language channel' },
  ],
]

type HeroState = 'idle' | 'generating' | 'result'

const HeroSection: React.FC = () => {
  const router = useRouter()
  const sectionRef = useRef(null)
  const inputRef = useRef<HTMLInputElement>(null)

  // ── State ──
  const [titleInput, setTitleInput] = useState('')
  const [userHasTyped, setUserHasTyped] = useState(false)
  const [heroState, setHeroState] = useState<HeroState>('idle')
  const [currentTitleIndex, setCurrentTitleIndex] = useState(0)
  const [displayedText, setDisplayedText] = useState('')
  const [resultThumbnail, setResultThumbnail] = useState<{ title: string; thumbnail: string } | null>(null)
  const [progressWidth, setProgressWidth] = useState(0)

  // Refs for cleanup
  const typewriterTimeout = useRef<NodeJS.Timeout | null>(null)
  const charIndex = useRef(0)
  const isDeleting = useRef(false)
  const isPaused = useRef(false)

  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ['start start', 'end start'],
  })
  const opacity = useTransform(scrollYProgress, [0, 0.5], [1, 0])
  const scale = useTransform(scrollYProgress, [0, 0.5], [1, 0.92])
  const y = useTransform(scrollYProgress, [0, 0.5], [0, 60])

  // ── Typewriter effect ──
  const runTypewriter = useCallback(() => {
    if (userHasTyped || heroState !== 'idle') return

    const currentTitle = demoTitles[currentTitleIndex].title

    if (!isDeleting.current && !isPaused.current) {
      // Typing forward
      if (charIndex.current < currentTitle.length) {
        charIndex.current++
        setDisplayedText(currentTitle.slice(0, charIndex.current))
        typewriterTimeout.current = setTimeout(runTypewriter, 40 + Math.random() * 30)
      } else {
        // Finished typing — pause
        isPaused.current = true
        typewriterTimeout.current = setTimeout(() => {
          isPaused.current = false
          isDeleting.current = true
          runTypewriter()
        }, 2500)
      }
    } else if (isDeleting.current) {
      // Deleting
      if (charIndex.current > 0) {
        charIndex.current--
        setDisplayedText(currentTitle.slice(0, charIndex.current))
        typewriterTimeout.current = setTimeout(runTypewriter, 20)
      } else {
        // Finished deleting — move to next title
        isDeleting.current = false
        setCurrentTitleIndex((prev) => (prev + 1) % demoTitles.length)
        typewriterTimeout.current = setTimeout(runTypewriter, 300)
      }
    }
  }, [currentTitleIndex, userHasTyped, heroState])

  // Start/restart typewriter when index changes
  useEffect(() => {
    if (userHasTyped || heroState !== 'idle') return

    charIndex.current = 0
    isDeleting.current = false
    isPaused.current = false
    setDisplayedText('')

    typewriterTimeout.current = setTimeout(runTypewriter, 200)

    return () => {
      if (typewriterTimeout.current) clearTimeout(typewriterTimeout.current)
    }
  }, [currentTitleIndex, userHasTyped, heroState, runTypewriter])

  // ── User interaction breaks typewriter ──
  const handleInputFocus = () => {
    if (!userHasTyped) {
      setUserHasTyped(true)
      setDisplayedText('')
      setTitleInput('')
      if (typewriterTimeout.current) clearTimeout(typewriterTimeout.current)
    }
  }

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (!userHasTyped) {
      setUserHasTyped(true)
      if (typewriterTimeout.current) clearTimeout(typewriterTimeout.current)
    }
    setTitleInput(e.target.value)
  }

  // ── Generate handler ──
  const handleGenerate = (e: React.FormEvent) => {
    e.preventDefault()

    if (userHasTyped && titleInput.trim()) {
      // Custom title → redirect to actual generate page
      // router.push(`/thumbnail?title=${encodeURIComponent(titleInput.trim())}`)
      router.push(`/thumbnail`)
      return
    }

    if (!userHasTyped) {
      // Pre-loaded title → instant demo
      const matchedTitle = demoTitles[currentTitleIndex]
      setResultThumbnail(matchedTitle)

      // Stop typewriter
      if (typewriterTimeout.current) clearTimeout(typewriterTimeout.current)

      // Start fake generation
      setHeroState('generating')
      setProgressWidth(0)

      // Kick off progress bar after a tiny delay so CSS transition catches it
      requestAnimationFrame(() => {
        requestAnimationFrame(() => {
          setProgressWidth(100)
        })
      })

      // After progress completes, show result
      setTimeout(() => {
        setHeroState('result')
      }, 800)
    } else {
      // User focused but typed nothing → redirect to generate page
      router.push('/thumbnail')
    }
  }

  // ── Reset / try another ──
  const handleTryAnother = () => {
    setHeroState('idle')
    setUserHasTyped(false)
    setResultThumbnail(null)
    setProgressWidth(0)
    setTitleInput('')
    setDisplayedText('')
    charIndex.current = 0
    isDeleting.current = false
    isPaused.current = false
    // Advance to next title to keep it fresh
    setCurrentTitleIndex((prev) => (prev + 1) % demoTitles.length)
  }

  // ── Download handler ──
  const handleDownload = () => {
    if (!resultThumbnail) return
    const link = document.createElement('a')
    link.href = resultThumbnail.thumbnail
    link.download = `neamx-thumbnail-${Date.now()}.webp`
    document.body.appendChild(link)
    link.click()
    document.body.removeChild(link)
  }

  return (
    <section
      ref={sectionRef}
      className="relative flex flex-col items-center justify-center pt-28 md:pt-44 pb-8 overflow-hidden"
      aria-labelledby="hero-heading"
    >
      {/* ── Background ── */}
      <div className="absolute inset-0 pointer-events-none" aria-hidden="true">
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[1200px] h-[600px] bg-[radial-gradient(ellipse_at_center,_#FF2D87_0%,_transparent_70%)] opacity-[0.06]" />
        <div className="absolute inset-0 opacity-[0.03]" style={{ backgroundImage: 'url("data:image/svg+xml,%3Csvg viewBox=\'0 0 256 256\' xmlns=\'http://www.w3.org/2000/svg\'%3E%3Cfilter id=\'noise\'%3E%3CfeTurbulence type=\'fractalNoise\' baseFrequency=\'0.9\' numOctaves=\'4\' stitchTiles=\'stitch\'/%3E%3C/filter%3E%3Crect width=\'100%25\' height=\'100%25\' filter=\'url(%23noise)\' opacity=\'0.5\'/%3E%3C/svg%3E")' }} />
      </div>

      {/* ── Content ── */}
      <motion.div
        style={{ opacity, scale, y }}
        className="container mx-auto px-4 text-center z-10"
      >
        {/* 1 ─ Social proof widget */}
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.1 }}
          className="flex flex-col sm:flex-row items-center justify-center gap-2 sm:gap-3 mb-6 md:mb-10"
        >


          {/* User count pill */}
          <div className="flex items-center gap-2.5 px-3.5 py-2.5 rounded-3xl bg-white/[0.04] border border-white/[0.08]">
            {/* Avatars */}
            <div className="flex -space-x-2">
              {avatars.map((avatar, i) => (
                <div key={i} className="relative w-7 h-7 rounded-full overflow-hidden border-2 border-[#141414] shadow-sm">
                  <Image
                    src={avatar.src}
                    alt={avatar.alt}
                    fill
                    className="object-cover"
                    sizes="28px"
                  />
                </div>
              ))}
            </div>
            <span className="text-sm text-gray-300 font-medium">
              Trusted by <span className="text-[#FF4D9E] font-semibold tabular-nums">548,291</span> Creators
            </span>
          </div>
        </motion.div>

        {/* 2 ─ Headline — */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.2 }}
        >
          <h1
            id="hero-heading"
            className="text-3xl sm:text-4xl md:text-5xl lg:text-6xl font-bold tracking-tighter mb-4 md:mb-5 leading-[1.1]"
          >
            <span className="block">Free AI Thumbnail Maker</span>
            <span className="block text-transparent bg-clip-text bg-gradient-to-r from-[#FF2D87] to-[#FF4D9E]">
              For YouTube
            </span>
          </h1>
        </motion.div>

        {/* 3 ─ Subhead — */}
        <motion.p
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.35 }}
          className="text-sm sm:text-lg md:text-xl text-gray-400 max-w-2xl mx-auto mb-6 md:mb-10 leading-relaxed px-2 sm:px-0"
        >
          Type a title. Get a thumbnail that gets clicked.
          <br />
          In 60 seconds.
        </motion.p>

        {/* 4 ─ PRODUCT IN HERO — input box + generate CTA / Result */}
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.45 }}
          className="max-w-xl mx-auto mb-5"
        >
          <AnimatePresence mode="wait">
            {heroState === 'result' && resultThumbnail ? (
              /* ── Result State ── */
              <motion.div
                key="result"
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.95 }}
                transition={{ duration: 0.4, ease: [0.25, 0.46, 0.45, 0.94] }}
                className="flex flex-col items-center"
              >
                {/* Thumbnail */}
                <div className="relative w-full aspect-video rounded-2xl overflow-hidden border border-white/[0.08] shadow-2xl shadow-black/60 mb-4">
                  <Image
                    src={resultThumbnail.thumbnail}
                    fill
                    className="object-cover"
                    alt={resultThumbnail.title}
                    sizes="(max-width: 768px) 100vw, 560px"
                    priority
                  />
                </div>

                {/* Title label */}
                <p className="text-sm text-gray-400 mb-5 font-medium">
                  Video Title: &quot;{resultThumbnail.title}&quot;
                </p>

                {/* Action buttons */}
                <div className="flex flex-col xs:flex-row items-center justify-center gap-2.5 mb-4 w-full">
                  <button
                    onClick={handleDownload}
                    className="w-full xs:w-auto px-4 py-2.5 rounded-xl border border-white/10 text-gray-300 hover:bg-white/5 hover:text-white transition-colors text-sm font-medium flex items-center justify-center gap-2"
                  >
                    <Download className="w-4 h-4" />
                    Download
                  </button>
                  <Link href="/thumbnail" className="w-full xs:w-auto">
                    <button className="w-full px-4 py-2.5 bg-[#FF2D87] hover:bg-[#FF4D9E] text-white font-bold text-sm rounded-xl transition-colors flex items-center justify-center gap-2 shadow-lg shadow-[#FF2D87]/20">
                      Generate for My Channel
                      <ArrowRight className="w-4 h-4" />
                    </button>
                  </Link>
                </div>

                {/* Try another */}
                <button
                  onClick={handleTryAnother}
                  className="text-sm text-gray-500 hover:text-white transition-colors cursor-pointer"
                >
                  ← Try another title
                </button>
              </motion.div>
            ) : (
              /* ── Input State (idle + generating) ── */
              <motion.div
                key="input"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.3 }}
              >
                <form onSubmit={handleGenerate} className="relative flex flex-col sm:flex-row gap-2 sm:gap-0">
                  <input
                    ref={inputRef}
                    type="text"
                    value={userHasTyped ? titleInput : displayedText}
                    onChange={handleInputChange}
                    onFocus={handleInputFocus}
                    placeholder={userHasTyped ? "Enter your video title..." : ""}
                    readOnly={!userHasTyped}
                    className={`w-full px-5 py-3.5 sm:py-4 sm:pr-52 md:pr-64 rounded-2xl bg-[#141414] border text-white text-base focus:outline-none transition-all ${heroState === 'generating'
                      ? 'border-[#FF2D87]/40 opacity-80'
                      : 'border-white/[0.08] placeholder:text-gray-500 focus:border-[#FF2D87]/40 focus:ring-2 focus:ring-[#FF2D87]/20'
                      }`}
                    style={!userHasTyped ? { caretColor: 'transparent' } : undefined}
                  />

                  {/* Blinking cursor for typewriter */}
                  {!userHasTyped && heroState === 'idle' && (
                    <span
                      className="absolute left-6 lg:top-1/2 top-1/4 sm:top-1/2 -translate-y-1/2 text-white text-base pointer-events-none"
                      style={{ paddingLeft: `${displayedText.length * 0.55}em` }}
                    >
                      <span className="animate-pulse text-[#FF2D87]">|</span>
                    </span>
                  )}

                  {/* Progress bar overlay — only during generating */}
                  {heroState === 'generating' && (
                    <div className="absolute bottom-0 left-0 right-0 h-[3px] mx-2 rounded-b-2xl overflow-hidden">
                      <div
                        className="h-full bg-gradient-to-r from-[#FF2D87] to-[#FF4D9E] rounded-b-2xl"
                        style={{
                          width: `${progressWidth}%`,
                          transition: 'width 0.7s ease-out',
                        }}
                      />
                    </div>
                  )}

                  <Link href='/thumbnail'>
                    <button
                      type="submit"
                      disabled={heroState === 'generating'}
                      className={`sm:absolute sm:right-2 sm:top-1/2 sm:-translate-y-1/2 w-full sm:w-auto px-5 py-3 sm:py-2.5 text-white font-bold text-sm rounded-2xl sm:rounded-xl transition-colors flex items-center justify-center gap-2 shadow-lg shadow-[#FF2D87]/20 ${heroState === 'generating'
                        ? 'bg-[#FF2D87]/60 cursor-not-allowed'
                        : 'bg-[#FF2D87] hover:bg-[#FF4D9E]'
                        }`}
                    >
                      <>
                        <Sparkles className="w-4 h-4" />
                        <span>Generate Thumbnail</span>
                      </>
                    </button>
                  </Link>

                  {/* <button
                    type="submit"
                    disabled={heroState === 'generating'}
                    className={`sm:absolute sm:right-2 sm:top-1/2 sm:-translate-y-1/2 w-full sm:w-auto px-5 py-3 sm:py-2.5 text-white font-bold text-sm rounded-2xl sm:rounded-xl transition-colors flex items-center justify-center gap-2 shadow-lg shadow-[#FF2D87]/20 ${heroState === 'generating'
                      ? 'bg-[#FF2D87]/60 cursor-not-allowed'
                      : 'bg-[#FF2D87] hover:bg-[#FF4D9E]'
                      }`}
                  >
                    {heroState === 'generating' ? (
                      <>
                        <div className="w-4 h-4 border-2 border-white/40 border-t-white rounded-full animate-spin" />
                        <span>Generating...</span>
                      </>
                    ) : (
                      <>
                        <Sparkles className="w-4 h-4" />
                        <span>Generate Thumbnail</span>
                      </>
                    )}
                  </button> */}
                </form>
              </motion.div>
            )}
          </AnimatePresence>
        </motion.div>

        {/* 5 ─ Secondary actions — Watch Demo + Explore */}
        {heroState !== 'result' && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.5, delay: 0.55 }}
            className="flex items-center justify-center gap-4 sm:gap-6 mb-8 md:mb-14"
          >
            <Link
              href="/explore/all"
              className="text-sm text-gray-400 hover:text-white transition-colors font-medium flex items-center gap-1.5"
            >
              Explore thumbnails
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
            {/* <span className="text-gray-700">|</span>
            <Link
              href="/thumbnail"
              className="text-sm text-gray-400 hover:text-white transition-colors font-medium flex items-center gap-1.5"
            >
              <Play className="w-3.5 h-3.5 fill-gray-400" />
              Watch Demo · 47 sec
            </Link> */}
          </motion.div>
        )}

        {/* Extra bottom spacing when result is showing (replaces secondary actions) */}
        {heroState === 'result' && <div className="mb-14" />}

        {/* 6 ─ Thumbnail Showcase WITH VIEW COUNTS */}
        <motion.div
          initial={{ opacity: 0, y: 40 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 0.7 }}
          className="relative max-w-4xl mx-auto"
        >
          <div className="absolute left-0 top-0 bottom-0 w-16 md:w-24 z-10 bg-gradient-to-r from-[#0A0A0A] to-transparent pointer-events-none" />
          <div className="absolute right-0 top-0 bottom-0 w-16 md:w-24 z-10 bg-gradient-to-l from-[#0A0A0A] to-transparent pointer-events-none" />
          <div className="absolute left-0 right-0 -bottom-1 h-32 z-10 bg-gradient-to-t from-[#0A0A0A] to-transparent pointer-events-none" />
          <div className="absolute left-0 right-0 -top-1 h-16 z-10 bg-gradient-to-b from-[#0A0A0A] to-transparent pointer-events-none" />

          <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5 md:gap-4 overflow-hidden max-h-[220px] sm:max-h-[300px] md:max-h-[360px]">
            {heroThumbnails.map((col, colIdx) => {
              const speeds = [25, 35, 28]
              return (
                <div key={colIdx} className="overflow-hidden">
                  {/* Inner track: original + clone for seamless loop */}
                  <div
                    className="flex flex-col gap-3 md:gap-4"
                    style={{ animation: `heroScrollUp ${speeds[colIdx]}s linear infinite` }}
                  >
                    {/* Original set */}
                    {col.map((thumb, imgIdx) => (
                      <div key={`a-${imgIdx}`} className="flex-shrink-0 rounded-2xl overflow-hidden bg-[#1a1a1a] border border-white/[0.06] shadow-lg shadow-black/50">
                        <div className="relative aspect-video w-full">
                          <Image
                            src={thumb.src}
                            fill
                            className="object-cover"
                            alt={thumb.alt || `AI-generated YouTube thumbnail by NeamX with ${thumb.views} views`}
                            sizes="(max-width: 768px) 33vw, 300px"
                          />
                        </div>
                        <div className="px-3 py-2.5">
                          <p className="text-white font-bold text-[11px] md:text-[13px] leading-snug mb-0.5 line-clamp-2">{thumb.title}</p>
                          <p className="text-gray-500 text-[10px] md:text-[11px] font-medium tabular-nums">{thumb.views} views</p>
                        </div>
                      </div>
                    ))}
                    {/* Cloned set for seamless loop */}
                    {col.map((thumb, imgIdx) => (
                      <div key={`b-${imgIdx}`} className="flex-shrink-0 rounded-2xl overflow-hidden bg-[#1a1a1a] border border-white/[0.06] shadow-lg shadow-black/50">
                        <div className="relative aspect-video w-full">
                          <Image
                            src={thumb.src}
                            fill
                            className="object-cover"
                            alt={thumb.alt || `AI-generated YouTube thumbnail by NeamX with ${thumb.views} views`}
                            sizes="(max-width: 768px) 33vw, 300px"
                          />
                        </div>
                        <div className="px-3 py-2.5">
                          <p className="text-white font-bold text-[11px] md:text-[13px] leading-snug mb-0.5 line-clamp-2">{thumb.title}</p>
                          <p className="text-gray-500 text-[10px] md:text-[11px] font-medium tabular-nums">{thumb.views} views</p>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )
            })}
          </div>
        </motion.div>
      </motion.div>


    </section>
  )
}

export default HeroSection