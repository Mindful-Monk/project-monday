'use client'

import { useState, useEffect } from "react"
import Link from "next/link"
import Image from "next/image"
import { usePathname } from "next/navigation"
import { motion, AnimatePresence } from "framer-motion"
import { Menu, X, ArrowRight, Sparkles } from "lucide-react"

const PromoBanner = () => {
  const [timeLeft, setTimeLeft] = useState('')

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

  return (
    <Link href="/pricing" className="w-full bg-gradient-to-r from-pink-600 via-rose-500 to-pink-600 hover:brightness-110 transition-all text-white h-10 md:h-11 flex items-center justify-center gap-3 text-xs md:text-sm font-bold uppercase tracking-wide px-4 cursor-pointer relative z-[60] shadow-xl shadow-pink-900/20">
      <span className="hidden md:inline text-white/90">🔥 LIMITED OFFER:</span>
      <span className="drop-shadow-sm">NeamX Special Deal Ends in: <span className="tabular-nums font-black text-white">{timeLeft}</span>
      </span>
      <span className="bg-white text-pink-600 px-2.5 py-0.5 rounded-full text-[10px] md:text-xs font-black ml-1 shadow-sm">GET 50% OFF</span>
      <ArrowRight className="w-4 h-4" />
    </Link>
  )
}

const Header = () => {
  const [isScrolled, setIsScrolled] = useState(false)
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)
  const pathname = usePathname()

  // Detect Scroll for "Shrinking" effect
  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 20)
    }
    window.addEventListener("scroll", handleScroll)
    return () => window.removeEventListener("scroll", handleScroll)
  }, [])

  const navLinks = [
    { name: "Generate", href: "/dashboard/thumbnail-generate", badge: '' },
    { name: "Edit", href: "/dashboard/thumbnail-edit" },
    { name: "Keywords", href: "/dashboard/keyword-generator", },
    { name: "Pricing", href: "/pricing" },
  ]

  return (
    <>
      <header className="fixed top-0 left-0 right-0 z-50 flex flex-col items-center font-sans">
        {/* <PromoBanner /> */}

        <div className="w-full flex justify-center px-4 pt-3 pb-2 transition-all duration-300">
          <motion.div
            initial={{ y: -20, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ duration: 0.5, ease: "easeOut", delay: 0.2 }}
            className={`
              relative w-full max-w-7xl rounded-full transition-all duration-300
              ${isScrolled
                ? "bg-zinc-900/80 backdrop-blur-xl border border-white/10 shadow-2xl py-2 px-4 scale-[0.98]"
                : "bg-zinc-900/60 backdrop-blur-lg border border-white/5 py-3 px-6"
              }
            `}
          >
            <div className="flex items-center justify-between">

              {/* 1. LOGO */}
              <Link href="/" className="flex items-center group transition-transform duration-200 hover:scale-105" aria-label="NeamX">
                <span className="font-bold text-2xl tracking-tight text-white">
                  Neam
                </span>
                <Image
                  src="/logo.webp"
                  alt="X"
                  width={28}
                  height={28}
                  className="object-contain group-hover:rotate-12 transition-transform duration-300"
                />
              </Link>

              {/* 2. DESKTOP NAV (Centered) */}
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
                          <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-purple-400 opacity-75"></span>
                          <span className="relative inline-flex rounded-full h-2 w-2 bg-purple-500"></span>
                        </span>
                      )}
                    </Link>
                  )
                })}
              </nav>

              {/* 3. CTA BUTTONS */}
              <div className="hidden md:flex items-center gap-4">
                {/* The "Glow" Button */}
                <Link href="/dashboard">
                  <button className="group relative px-5 py-2 rounded-full bg-white text-black font-semibold text-sm overflow-hidden transition-transform hover:scale-105">
                    <div className="absolute inset-0 bg-gradient-to-r from-purple-400 via-blue-400 to-purple-400 opacity-0 group-hover:opacity-20 transition-opacity duration-300" />
                    <span className="relative flex items-center gap-2">
                      Create Now <ArrowRight className="w-3.5 h-3.5" />
                    </span>
                  </button>
                </Link>
              </div>

              {/* 4. MOBILE MENU TOGGLE */}
              <button
                className="md:hidden p-2 text-gray-400 hover:text-white"
                onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              >
                {mobileMenuOpen ? <X /> : <Menu />}
              </button>
            </div>
          </motion.div>
        </div>
      </header>

      {/* 5. MOBILE MENU OVERLAY */}
      <AnimatePresence>
        {mobileMenuOpen && (
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            className="fixed inset-x-4 top-24 z-40 p-4 rounded-3xl bg-zinc-900 border border-white/10 shadow-2xl md:hidden"
          >
            <nav className="flex flex-col gap-2">
              {navLinks.map((link) => (
                <Link
                  key={link.name}
                  href={link.href}
                  onClick={() => setMobileMenuOpen(false)}
                  className="flex items-center justify-between p-4 rounded-xl bg-white/5 hover:bg-white/10 transition-colors"
                >
                  <span className="text-white font-medium">{link.name}</span>
                  {link.badge && (
                    <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-purple-500 text-white uppercase tracking-wider">
                      {link.badge}
                    </span>
                  )}
                </Link>
              ))}
              <div className="h-px bg-white/10 my-2" />
              <Link
                href="/dashboard"
                onClick={() => setMobileMenuOpen(false)}
                className="w-full py-3 rounded-xl bg-white text-black font-bold text-center flex items-center justify-center gap-2"
              >
                Create Now <ArrowRight className="w-4 h-4" />
              </Link>
            </nav>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  )
}

export default Header