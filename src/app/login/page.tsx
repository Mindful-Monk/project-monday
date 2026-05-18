'use client'

import { useEffect, useState } from 'react'
import { signIn } from 'next-auth/react'
import Link from 'next/link'
import Image from 'next/image'
import { motion, AnimatePresence } from 'framer-motion'
import { ArrowRight, Shield, Zap, Star, Lock, CheckCircle } from 'lucide-react'

/* ─── Brand Icons ─────────────────────────────────────────── */

const GoogleIcon = () => (
  <Image width={20} height={20} src="/google.svg" alt="Google" />
)

const DiscordIcon = () => (
  <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor">
    <path d="M20.317 4.37a19.791 19.791 0 0 0-4.885-1.515.074.074 0 0 0-.079.037c-.21.375-.444.864-.608 1.25a18.27 18.27 0 0 0-5.487 0 12.64 12.64 0 0 0-.617-1.25.077.077 0 0 0-.079-.037A19.736 19.736 0 0 0 3.677 4.37a.07.07 0 0 0-.032.027C.533 9.046-.32 13.58.099 18.057a.082.082 0 0 0 .031.057 19.9 19.9 0 0 0 5.993 3.03.078.078 0 0 0 .084-.028 14.09 14.09 0 0 0 1.226-1.994.076.076 0 0 0-.041-.106 13.107 13.107 0 0 1-1.872-.892.077.077 0 0 1-.008-.128 10.2 10.2 0 0 0 .372-.292.074.074 0 0 1 .077-.01c3.928 1.793 8.18 1.793 12.062 0a.074.074 0 0 1 .078.01c.12.098.246.198.373.292a.077.077 0 0 1-.006.127 12.299 12.299 0 0 1-1.873.892.077.077 0 0 0-.041.107c.36.698.772 1.362 1.225 1.993a.076.076 0 0 0 .084.028 19.839 19.839 0 0 0 6.002-3.03.077.077 0 0 0 .032-.054c.5-5.177-.838-9.674-3.549-13.66a.061.061 0 0 0-.031-.03zM8.02 15.33c-1.183 0-2.157-1.085-2.157-2.419 0-1.333.956-2.419 2.157-2.419 1.21 0 2.176 1.096 2.157 2.42 0 1.333-.956 2.418-2.157 2.418zm7.975 0c-1.183 0-2.157-1.085-2.157-2.419 0-1.333.956-2.419 2.157-2.419 1.21 0 2.176 1.096 2.157 2.42 0 1.333-.947 2.418-2.157 2.418z" />
  </svg>
)

const GithubIcon = () => (
  <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor">
    <path d="M12 0C5.374 0 0 5.373 0 12c0 5.302 3.438 9.8 8.207 11.387.599.111.793-.261.793-.577v-2.234c-3.338.726-4.033-1.416-4.033-1.416-.546-1.387-1.333-1.756-1.333-1.756-1.089-.745.083-.729.083-.729 1.205.084 1.839 1.237 1.839 1.237 1.07 1.834 2.807 1.304 3.492.997.107-.775.418-1.305.762-1.604-2.665-.305-5.467-1.334-5.467-5.931 0-1.311.469-2.381 1.236-3.221-.124-.303-.535-1.524.117-3.176 0 0 1.008-.322 3.301 1.23A11.509 11.509 0 0 1 12 5.803c1.02.005 2.047.138 3.006.404 2.291-1.552 3.297-1.23 3.297-1.23.653 1.653.242 2.874.118 3.176.77.84 1.235 1.911 1.235 3.221 0 4.609-2.807 5.624-5.479 5.921.43.372.823 1.102.823 2.222v3.293c0 .319.192.694.801.576C20.566 21.797 24 17.3 24 12c0-6.627-5.373-12-12-12z" />
  </svg>
)

/* ─── Data ────────────────────────────────────────────────── */

const providers = [
  {
    id: 'google',
    label: 'Continue with Google',
    icon: GoogleIcon,
    className: 'bg-white hover:bg-gray-50 text-gray-900',
    glowColor: 'rgba(255,255,255,0.12)',
  },
  {
    id: 'discord',
    label: 'Continue with Discord',
    icon: DiscordIcon,
    className: 'bg-[#5865F2] hover:bg-[#4752C4] text-white',
    glowColor: 'rgba(88,101,242,0.35)',
  },
  {
    id: 'github',
    label: 'Continue with GitHub',
    icon: GithubIcon,
    className: 'bg-[#161b22] hover:bg-[#1c2430] text-white border border-white/[0.10]',
    glowColor: 'rgba(255,255,255,0.06)',
  },
]

const testimonials = [
  {
    quote: "NeamX 3x'd my channel's CTR. I went from 4% to 12% in 3 weeks.",
    name: 'Marcus T.',
    handle: 'Toronto, Canada',
    stars: 5,
  },
  {
    quote: "Replaced Canva for good. Takes 60 seconds vs my old 45-minute workflow.",
    name: 'Serena S.',
    handle: 'Brasília, Brazil',
    stars: 5,
  },
  {
    quote: "Every thumbnail looks pro now. My subscribers even asked if I hired a designer.",
    name: 'Jake R.',
    handle: 'Sydney, Australia',
    stars: 5,
  },
]

/* ─── Animated testimonial rotator ───────────────────────── */
function TestimonialRotator() {
  const [idx, setIdx] = useState(0)

  useEffect(() => {
    const t = setInterval(() => setIdx(i => (i + 1) % testimonials.length), 4000)
    return () => clearInterval(t)
  }, [])

  const t = testimonials[idx]

  return (
    <div className="relative h-44">
      <AnimatePresence mode="wait">
        <motion.div
          key={idx}
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -16 }}
          transition={{ duration: 0.45, ease: 'easeOut' }}
          className="absolute inset-0 flex flex-col justify-start"
        >
          {/* Stars */}
          <div className="flex gap-0.5 mb-4">
            {Array.from({ length: t.stars }).map((_, i) => (
              <Star key={i} className="w-4 h-4 fill-[#FF2D87] text-[#FF2D87]" />
            ))}
          </div>

          {/* Quote */}
          <p className="text-white/80 text-base leading-relaxed font-light mb-5">
            &ldquo;{t.quote}&rdquo;
          </p>

          {/* Author */}
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-full bg-gradient-to-br from-[#FF2D87] to-[#ff6eb0] flex items-center justify-center text-white text-xs font-bold flex-shrink-0">
              {t.name[0]}
            </div>
            <div>
              <p className="text-white text-sm font-semibold">{t.name}</p>
              <p className="text-white/40 text-xs">{t.handle}</p>
            </div>
          </div>
        </motion.div>
      </AnimatePresence>


    </div>
  )
}

/* ─── Page ────────────────────────────────────────────────── */
const LoginPage = () => {
  const [mounted, setMounted] = useState(false)

  useEffect(() => { setMounted(true) }, [])
  if (!mounted) return null

  return (
    <div className="h-screen w-screen flex overflow-hidden bg-[#070707]" style={{ fontFamily: "'Inter', sans-serif" }}>

      {/* ══════════ LEFT PANEL ══════════ */}
      <div className="hidden lg:flex flex-col justify-between w-[52%] xl:w-[55%] relative overflow-hidden bg-[#0a0a0a] border-r border-white/[0.05] px-14 py-12">

        {/* Layered glow orbs */}
        <div className="absolute inset-0 pointer-events-none">
          <div className="absolute top-[-10%] left-[-10%] w-[520px] h-[520px] rounded-full bg-[#FF2D87]/[0.07] blur-[130px]" />
          <div className="absolute bottom-[-5%] right-[-5%] w-[380px] h-[380px] rounded-full bg-[#FF2D87]/[0.04] blur-[110px]" />
          {/* subtle grid overlay */}
          <div
            className="absolute inset-0 opacity-[0.025]"
            style={{
              backgroundImage: 'linear-gradient(rgba(255,255,255,0.5) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.5) 1px, transparent 1px)',
              backgroundSize: '48px 48px',
            }}
          />
        </div>

        {/* Logo */}
        <div className="relative z-10">
          <Link href="/" className="inline-flex items-center gap-1 group">
            <span className="text-2xl font-extrabold text-white tracking-tight">Neam</span>
            <Image
              src="/logo.webp"
              alt="NeamX logo"
              width={30}
              height={30}
              priority
              className="w-[30px] h-[30px] group-hover:rotate-12 transition-transform duration-300"
            />
          </Link>
        </div>

        {/* Center content */}
        <div className="relative z-10 space-y-12">

          {/* Headline */}
          <div>
            <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-[#FF2D87]/10 border border-[#FF2D87]/20 text-[#FF2D87] text-xs font-semibold mb-6 tracking-wider uppercase">
              <Zap className="w-3.5 h-3.5" />
              40,000+ thumbnails generated
            </div>
            <h1 className="text-4xl xl:text-5xl font-bold text-white leading-tight tracking-tight">
              Your content is great.<br />
              <span className="text-[#FF2D87]">Make sure viewers know it.</span>
            </h1>
            <p className="mt-4 text-white/50 text-base leading-relaxed max-w-md">
              NeamX generates click-worthy YouTube thumbnails in 60 seconds — no design skills required.
            </p>
          </div>

          {/* Rotating testimonial */}
          <TestimonialRotator />

          {/* Stats row */}
          <div className="grid grid-cols-3 gap-4">
            {[
              { value: '550K+', label: 'Users Signups' },
              { value: '3×', label: 'Avg CTR lift' },
              { value: '20+', label: 'Countries' },
            ].map((s) => (
              <div key={s.label} className="bg-white/[0.03] border border-white/[0.06] rounded-2xl px-4 py-4">
                <div className="text-2xl font-bold text-white mb-1">{s.value}</div>
                <div className="text-white/40 text-xs">{s.label}</div>
              </div>
            ))}
          </div>

        </div>

        {/* Bottom caption */}
        <div className="relative z-10 text-white/25 text-xs">
          © 2026 NeamX Inc. · Built for creators.
        </div>

      </div>

      {/* ══════════ RIGHT PANEL ══════════ */}
      <div className="flex-1 flex flex-col items-center justify-center px-6 relative overflow-hidden">

        {/* Mobile background glow */}
        <div className="absolute inset-0 pointer-events-none lg:hidden">
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[500px] h-[500px] bg-[#FF2D87]/[0.06] rounded-full blur-[130px]" />
        </div>

        <motion.div
          initial={{ opacity: 0, y: 28 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
          className="w-full max-w-[400px] relative z-10"
        >

          {/* Mobile logo */}
          <div className="flex justify-center mb-8 lg:hidden">
            <Link href="/" className="inline-flex items-center gap-1 group">
              <span className="text-3xl font-extrabold text-white tracking-tight">Neam</span>
              <Image
                src="/logo.webp"
                alt="NeamX logo"
                width={36}
                height={36}
                priority
                className="w-9 h-9 group-hover:rotate-12 transition-transform duration-300"
              />
            </Link>
          </div>

          {/* Card */}
          <div className="bg-[#111113] border border-white/[0.08] rounded-3xl p-8 shadow-[0_32px_80px_rgba(0,0,0,0.6),0_0_0_1px_rgba(255,255,255,0.03)]">



            {/* Header */}
            <div className="text-center mb-8">
              <h2 className="text-2xl font-bold text-white mb-2 tracking-tight">
                Sign in to NeamX
              </h2>
              <p className="text-white/40 text-sm">
                Join 550,000+ users already creating
              </p>
            </div>

            {/* Provider buttons */}
            <div className="space-y-3">
              {providers.map((provider, i) => (
                <motion.button
                  key={provider.id}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.15 + i * 0.07, duration: 0.4, ease: 'easeOut' }}
                  onClick={() => signIn(provider.id)}
                  style={{ ['--glow' as string]: provider.glowColor }}
                  className={`
                    group w-full h-[52px] rounded-2xl font-medium text-sm
                    flex items-center px-5 gap-3
                    transition-all duration-200
                    hover:-translate-y-[2px] active:translate-y-0
                    hover:shadow-[0_8px_30px_var(--glow)]
                    cursor-pointer relative overflow-hidden
                    ${provider.className}
                  `}
                >
                  <provider.icon />
                  <span className="flex-1 text-left">{provider.label}</span>
                  <ArrowRight className="w-4 h-4 opacity-0 -translate-x-2 group-hover:opacity-100 group-hover:translate-x-0 transition-all duration-200" />
                </motion.button>
              ))}
            </div>

            {/* Divider */}
            <div className="flex items-center gap-3 my-6">
              <div className="flex-1 h-px bg-white/[0.05]" />
              <div className="flex items-center gap-1.5 text-white/20 text-xs">
                <Lock className="w-3 h-3" />
                <span>encrypted & private</span>
              </div>
              <div className="flex-1 h-px bg-white/[0.05]" />
            </div>



            {/* Terms */}
            <p className="text-[11px] text-center text-white/25 leading-relaxed">
              By continuing you agree to our{' '}
              <Link href="/terms-and-conditions" className="text-white/40 hover:text-white underline underline-offset-2 transition-colors">
                Terms
              </Link>{' '}
              and{' '}
              <Link href="/privacy-policy" className="text-white/40 hover:text-white underline underline-offset-2 transition-colors">
                Privacy Policy
              </Link>.
            </p>

          </div>



          {/* Back link */}
          <div className="text-center mt-5">
            <Link href="/" className="text-xs text-white/20 hover:text-white/50 transition-colors inline-flex items-center gap-1">
              <span>←</span>
              <span>Back to neamx.com</span>
            </Link>
          </div>

        </motion.div>
      </div>

    </div>
  )
}

export default LoginPage