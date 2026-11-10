'use client'

import { useState, useEffect } from "react"
import Link from "next/link"
import Image from "next/image"
import { usePathname } from "next/navigation"
import { motion, AnimatePresence } from "framer-motion"
import { Menu, X, ArrowRight } from "lucide-react"
import UrgencyBanner from "./UrgencyBanner"

const SHOW_URGENCY_BANNER = false

const PromoBanner = () => {
  const [timeLeft, setTimeLeft] = useState('')
  const [showVideoPopup, setShowVideoPopup] = useState(false)

  useEffect(() => {
    const calculateTimeLeft = () => {
      const now = new Date()
      const target = new Date(now)
      target.setHours(24, 0, 0, 0)
      const diff = target.getTime() - now.getTime()
      const h = Math.floor((diff % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60))
      const m = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60))
      const s = Math.floor((diff % (1000 * 60)) / 1000)
      return `${h}h ${m}m ${s}s`
    }
    setTimeLeft(calculateTimeLeft())
    const timer = setInterval(() => setTimeLeft(calculateTimeLeft()), 1000)
    return () => clearInterval(timer)
  }, [])

  // Lock body scroll when popup is open
  useEffect(() => {
    if (showVideoPopup) {
      document.body.style.overflow = 'hidden'
    } else {
      document.body.style.overflow = ''
    }
    return () => { document.body.style.overflow = '' }
  }, [showVideoPopup])

  return (
    <>
      <button
        type="button"
        onClick={() => setShowVideoPopup(true)}
        className="w-full bg-[#FF2D87] hover:bg-[#FF4D9E] transition-colors text-white h-8 md:h-9 flex items-center justify-center gap-1.5 md:gap-2 text-xs md:text-sm font-bold tracking-wide px-3 md:px-4 cursor-pointer relative z-[60]"
      >
        <span className="uppercase xs:inline">NEW:</span>
        <span className="uppercase">Styles in NeamX</span>
        <span className="text-white/50 hidden sm:inline">—</span>
        <span className="font-medium text-white/80 hidden sm:inline">Watch demo</span>
        <ArrowRight className="w-3 h-3 md:w-3.5 md:h-3.5" />
      </button>

      {/* Video Popup Modal */}
      <AnimatePresence>
        {showVideoPopup && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="fixed inset-0 z-[9999] flex items-center justify-center p-4 md:p-8"
            onClick={() => setShowVideoPopup(false)}
          >
            {/* Backdrop */}
            <div className="absolute inset-0 bg-black/80 backdrop-blur-md" />

            {/* Modal content */}
            <motion.div
              initial={{ scale: 0.92, opacity: 0, y: 20 }}
              animate={{ scale: 1, opacity: 1, y: 0 }}
              exit={{ scale: 0.92, opacity: 0, y: 20 }}
              transition={{ duration: 0.25, ease: [0.16, 1, 0.3, 1] }}
              className="relative w-full max-w-3xl"
              onClick={(e) => e.stopPropagation()}
            >
              {/* Close button */}
              <button
                type="button"
                onClick={() => setShowVideoPopup(false)}
                className="absolute -top-10 right-0 md:-top-12 md:-right-2 p-2 rounded-full text-white/50 hover:text-white hover:bg-white/10 transition-all duration-150 z-10"
                aria-label="Close video"
              >
                <X size={20} />
              </button>

              <div className="rounded-2xl overflow-hidden border border-white/[0.1] bg-[#111] shadow-[0_25px_60px_-12px_rgba(0,0,0,0.8)]">
                <div className="relative w-full" style={{ paddingBottom: '56.25%' }}>
                  <iframe
                    className="absolute inset-0 w-full h-full"
                    src="https://www.youtube.com/embed/TFYMBG1ULgs?autoplay=1&mute=0&loop=1&controls=1&modestbranding=1&rel=0" title="Styles in NeamX"
                    allow="autoplay; encrypted-media; fullscreen"
                    // allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                    allowFullScreen
                  />
                </div>

                {/* Bottom bar with CTA */}
                <div className="flex items-center justify-between px-5 py-4 bg-[#0d0d0d] border-t border-white/[0.06]">
                  <div className="flex items-center gap-2">
                    <span className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full bg-gradient-to-r from-[#FF4D9E]/20 to-[#FF8FBE]/20 border border-[#FF4D9E]/30 text-xs font-semibold text-[#FF8FBE] uppercase tracking-wider">
                      ✦ New
                    </span>
                    <span className="text-xs text-white/40 font-medium hidden sm:inline">Styles in NeamX — Create your own style or choose from the community.</span>
                  </div>
                  <Link
                    href="/thumbnail"
                    onClick={() => setShowVideoPopup(false)}
                    className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-[#FF2D87] hover:bg-[#FF4D9E] text-white text-sm font-bold transition-colors duration-200"
                  >
                    Try Now
                    <ArrowRight className="w-3.5 h-3.5" />
                  </Link>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  )
}

const Header = () => {
  const [isScrolled, setIsScrolled] = useState(false)
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)
  const pathname = usePathname()

  useEffect(() => {
    const handleScroll = () => setIsScrolled(window.scrollY > 20)
    window.addEventListener("scroll", handleScroll)
    return () => window.removeEventListener("scroll", handleScroll)
  }, [])

  // Close menu on route change
  useEffect(() => { setMobileMenuOpen(false) }, [pathname])

  const navLinks = [
    { name: "Features", href: "/#features", badge: '' },
    { name: "How It Works", href: "/#how-it-works" },
    { name: "Pricing", href: "/pricing" },
  ]

  return (
    <>
      <header className="fixed top-0 left-0 right-0 z-50 flex flex-col items-center font-sans">
        {SHOW_URGENCY_BANNER && <UrgencyBanner />}

        {/* ── Nav Pill ── */}
        <div className="w-full flex justify-center px-3 md:px-4 pt-2.5 md:pt-5 pb-1.5 md:pb-2 transition-all duration-300">
          <motion.div
            initial={{ y: -20, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ duration: 0.5, ease: "easeOut", delay: 0.2 }}
            className={`
              relative w-full max-w-7xl rounded-full transition-all duration-300
              ${isScrolled
                ? "bg-zinc-900/85 backdrop-blur-xl border border-white/10 shadow-2xl py-1.5 md:py-2 px-3 md:px-4 scale-[0.98]"
                : "bg-zinc-900/60 backdrop-blur-lg border border-white/5 py-2 md:py-3 px-3 md:px-6"
              }
            `}
          >
            <div className="flex items-center justify-between">

              {/* Logo */}
              <Link href="/" className="flex items-center group transition-transform duration-200 hover:scale-105" aria-label="NeamX">
                <span className="font-bold text-lg md:text-2xl tracking-tight text-white leading-none">
                  Neam
                </span>
                <Image
                  src="/logo.webp"
                  alt="X"
                  width={22}
                  height={22}
                  className="object-contain group-hover:rotate-12 transition-transform duration-300 md:w-7 md:h-7"
                />
              </Link>

              {/* Desktop Nav */}
              <nav className="hidden md:flex items-center gap-1">
                {navLinks.map((link) => {
                  const isActive = pathname === link.href
                  return (
                    <Link
                      key={link.name}
                      href={link.href}
                      className={`
                        relative px-4 py-2 rounded-full text-sm font-medium transition-colors duration-200
                        ${isActive ? "text-white" : "text-gray-400 hover:text-white hover:bg-white/5"}
                      `}
                    >
                      {link.name}
                      {link.badge && (
                        <span className="absolute top-1 right-0 flex h-2 w-2">
                          <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-[#FF2D87] opacity-75" />
                          <span className="relative inline-flex rounded-full h-2 w-2 bg-[#FF2D87]" />
                        </span>
                      )}
                    </Link>
                  )
                })}
              </nav>

              {/* Desktop CTA */}
              <div className="hidden md:flex items-center gap-4">
                <Link href="/thumbnail">
                  <button className="group relative px-5 py-2 rounded-full bg-white text-black font-semibold text-sm overflow-hidden transition-transform hover:scale-105">
                    <div className="absolute inset-0 bg-linear-to-r from-purple-400 via-blue-400 to-purple-400 opacity-0 group-hover:opacity-20 transition-opacity duration-300" />
                    <span className="relative flex items-center gap-2">
                      Try Now <ArrowRight className="w-3.5 h-3.5" />
                    </span>
                  </button>
                </Link>
              </div>

              {/* Mobile: CTA pill + hamburger */}
              <div className="flex md:hidden items-center gap-2">
                <Link href="/thumbnail">
                  <button className="px-3 py-1.5 rounded-full bg-white text-black font-bold text-xs tracking-wide flex items-center gap-1">
                    Try Now <ArrowRight className="w-2.5 h-2.5" />
                  </button>
                </Link>
                <button
                  className="p-1.5 text-gray-400 hover:text-white rounded-lg hover:bg-white/5 transition-colors"
                  onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
                  aria-label={mobileMenuOpen ? "Close menu" : "Open menu"}
                >
                  {mobileMenuOpen ? <X size={18} /> : <Menu size={18} />}
                </button>
              </div>

            </div>
          </motion.div>
        </div>
      </header>

      {/* Mobile Menu */}
      <AnimatePresence>
        {mobileMenuOpen && (
          <>
            {/* Backdrop */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 z-30 bg-black/40 backdrop-blur-sm md:hidden"
              onClick={() => setMobileMenuOpen(false)}
            />

            {/* Menu panel */}
            <motion.div
              initial={{ opacity: 0, y: -8, scale: 0.97 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -8, scale: 0.97 }}
              transition={{ duration: 0.18, ease: 'easeOut' }}
              className="fixed inset-x-3 top-[88px] z-40 md:hidden"
            >
              <div className="rounded-2xl bg-zinc-900/95 border border-white/10 shadow-2xl backdrop-blur-xl overflow-hidden">
                <nav className="p-3 flex flex-col gap-1">
                  {navLinks.map((link) => (
                    <Link
                      key={link.name}
                      href={link.href}
                      onClick={() => setMobileMenuOpen(false)}
                      className="flex items-center justify-between px-4 py-3 rounded-xl hover:bg-white/[0.06] transition-colors group"
                    >
                      <span className="text-base font-medium text-white/80 group-hover:text-white transition-colors">{link.name}</span>
                      {link.badge
                        ? <span className="px-2 py-0.5 rounded text-xs font-bold bg-[#FF2D87] text-white uppercase tracking-wider">{link.badge}</span>
                        : <ArrowRight size={13} className="text-white/20 group-hover:text-white/50 group-hover:translate-x-0.5 transition-all" />
                      }
                    </Link>
                  ))}
                </nav>

                <div className="px-3 pb-3">
                  <Link
                    href="/thumbnail"
                    onClick={() => setMobileMenuOpen(false)}
                    className="w-full py-3 rounded-xl bg-[#FF2D87] hover:bg-[#FF4D9E] text-white font-bold text-sm text-center flex items-center justify-center gap-2 transition-colors"
                  >
                    Generate Thumbnail <ArrowRight className="w-3.5 h-3.5" />
                  </Link>
                </div>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </>
  )
}

export default Header
