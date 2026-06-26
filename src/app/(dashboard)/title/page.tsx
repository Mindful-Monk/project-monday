"use client"

import React, { useState, useEffect } from "react"
import {
  Sparkles,
  Sparkle,
  Copy,
  Check,
  RefreshCw,
  Type,
  ChevronDown,
  Crown,
  Gauge,
} from "lucide-react"
import Sidebar from "@/components/Sidebar"
import ParticleBackground from "@/components/ParticleBackground"
import HeaderDashboard from "@/components/HeaderDashboard"
import { InsufficientCreditsMessage } from "@/components/InsufficientCreditsMessage"
import { SubscriptionExpiredMessage } from "@/components/SubscriptionExpiredMessage"
import { useSession } from "next-auth/react"
import axios from "axios"
import { motion, AnimatePresence } from "framer-motion"
import Link from "next/link"

interface TitleBreakdown {
  emotionalTrigger: string;
  hookStrategy: string;
  targetAudience: string;
  powerWords: string[];
  whyItWorks: string;
}

interface PrimaryTitle {
  title: string;
  predictedCtr: "High" | "Medium" | "Low";
  viralScore: number;
  hookType: string;
  breakdown: TitleBreakdown;
}

interface VariationTitle {
  title: string;
  predictedCtr: "High" | "Medium" | "Low";
  viralScore: number;
  hookType: string;
}


const TITLE_GENERATION_COST = 1
const countOptions = [5, 10, 15]

function CtrBadge({ level }: { level: string }) {
  const config: Record<string, { text: string; classes: string }> = {
    High: { text: "High CTR", classes: "text-emerald-300 bg-emerald-500/10 border-emerald-500/20" },
    Medium: { text: "Medium CTR", classes: "text-amber-300 bg-amber-500/10 border-amber-500/20" },
    Low: { text: "Low CTR", classes: "text-zinc-400 bg-white/5 border-white/10" },
  }
  const c = config[level] || config.Low
  return (
    <span className={`text-[10px] font-semibold uppercase tracking-wider px-2 py-0.5 rounded-md border ${c.classes}`}>
      {c.text}
    </span>
  )
}

function ScorePill({ value, label }: { value: number; label: string }) {
  const color =
    value >= 80
      ? "text-emerald-400 border-emerald-500/20 bg-emerald-500/5"
      : value >= 50
        ? "text-amber-400 border-amber-500/20 bg-amber-500/5"
        : "text-zinc-400 border-white/10 bg-white/5"
  return (
    <div className={`flex items-center gap-1.5 px-2.5 py-1 rounded-lg border text-xs font-semibold ${color}`}>
      <span>{value}</span>
      <span className="text-[9px] font-normal uppercase tracking-wider opacity-70">{label}</span>
    </div>
  )
}

export default function VideoTitleGeneratorPage() {
  const { data: session, status, update } = useSession()
  const [topic, setTopic] = useState("")
  const [count, setCount] = useState(5)
  const [primary, setPrimary] = useState<PrimaryTitle | null>(null)
  const [variations, setVariations] = useState<VariationTitle[]>([])
  const [isLoading, setIsLoading] = useState(false)
  const [copiedIndex, setCopiedIndex] = useState<number | null>(null)
  const [error, setError] = useState("")
  const [showCreditMessage, setShowCreditMessage] = useState(false)
  const [showSubscriptionMessage, setShowSubscriptionMessage] = useState(false)
  const [isFree, setIsFree] = useState(false)

  const hasResults = primary !== null

  const checkIsFree = async () => {
    try {
      const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/fetchIsFree`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
      })
      const data = await response.json()
      if (data.success) {
        setIsFree(data.isFree)
      }
    } catch (err) {
      console.error("Failed to check free limit:", err)
    }
  }

  useEffect(() => {
    if (status === "authenticated") {
      checkIsFree()
    }
  }, [status])

  const handleGenerate = async () => {
    if (status !== "authenticated") return

    if (session?.user?.subscriptionStatus === 'expired') {
      setShowSubscriptionMessage(true)
      return
    }

    if (!topic.trim()) return

    setShowCreditMessage(false)
    setShowSubscriptionMessage(false)
    setIsLoading(true)
    setError("")
    setPrimary(null)
    setVariations([])

    try {
      const res = await axios.post("/api/generateVideoTitle", {
        topic: topic.trim(),
        style: "viral",
        count,
      })

      if (res.data.success) {
        setPrimary(res.data.primary)
        setVariations(res.data.variations || [])
        await update()
        await checkIsFree()
      } else {
        setError(res.data.message || res.data.error || "Failed to generate titles")
      }
    } catch (err: any) {
      const msg = err.response?.data?.message || err.response?.data?.error || "Something went wrong. Please try again."
      if (msg.includes("upgrade plan")) {
        setError(msg)
      } else {
        setError(msg)
      }
    } finally {
      setIsLoading(false)
    }
  }

  const handleCopy = (title: string, index: number) => {
    navigator.clipboard.writeText(title)
    setCopiedIndex(index)
    setTimeout(() => setCopiedIndex(null), 2000)
  }

  const handleCopyAll = () => {
    const all = [primary?.title, ...variations.map(v => v.title)].filter(Boolean).join("\n")
    navigator.clipboard.writeText(all)
    setCopiedIndex(-1)
    setTimeout(() => setCopiedIndex(null), 2000)
  }

  const charCount = primary?.title?.length || 0

  return (
    <div className="relative flex min-h-screen bg-[#08080A] overflow-x-hidden text-sm w-screen">
      {/* ── Dynamic Glowing Background ── */}
      <div className="absolute inset-0 pointer-events-none overflow-hidden z-0" aria-hidden="true">
        {/* Subtle Grid Overlay */}
        <div className="absolute inset-0 bg-[linear-gradient(to_right,#80808012_1px,transparent_1px),linear-gradient(to_bottom,#80808012_1px,transparent_1px)] bg-[size:24px_24px] [mask-image:radial-gradient(ellipse_60%_50%_at_50%_0%,#000_70%,transparent_100%)] opacity-50" />

        {/* Glow Blob 1: Top-Right (Pink/Magenta) */}
        <motion.div
          animate={{
            x: [0, -30, 0],
            y: [0, 40, 0],
            scale: [1, 1.1, 1]
          }}
          transition={{ duration: 15, repeat: Infinity, ease: "easeInOut" }}
          className="absolute -top-[15%] -right-[10%] w-[600px] h-[600px] rounded-full bg-gradient-to-br from-[#FF2D87] to-[#FF8FBE] opacity-[0.08] blur-[80px] will-change-transform transform-gpu"
        />

        {/* Glow Blob 2: Mid-Left (Purple/Indigo) */}
        <motion.div
          animate={{
            x: [0, 40, 0],
            y: [0, -30, 0],
            scale: [1, 1.15, 1]
          }}
          transition={{ duration: 18, repeat: Infinity, ease: "easeInOut", delay: 2 }}
          className="absolute top-[20%] -left-[10%] w-[550px] h-[550px] rounded-full bg-gradient-to-tr from-[#8B5CF6] to-[#6366F1] opacity-[0.06] blur-[80px] will-change-transform transform-gpu"
        />

        {/* Glow Blob 3: Bottom-Center (Magenta/Violet) */}
        <motion.div
          animate={{
            x: [0, -20, 20, 0],
            y: [0, -20, 0],
            scale: [1, 1.05, 1]
          }}
          transition={{ duration: 20, repeat: Infinity, ease: "easeInOut", delay: 5 }}
          className="absolute -bottom-[10%] left-[20%] w-[800px] h-[600px] rounded-full bg-gradient-to-r from-[#FF2D87] via-[#8B5CF6] to-transparent opacity-[0.07] blur-[90px] will-change-transform transform-gpu"
        />

        {/* Noise Texture Overlay */}
        <div className="absolute inset-0 opacity-[0.025]" style={{ backgroundImage: 'url("data:image/svg+xml,%3Csvg viewBox=\'0 0 256 256\' xmlns=\'http://www.w3.org/2000/svg\'%3E%3Cfilter id=\'noise\'%3E%3CfeTurbulence type=\'fractalNoise\' baseFrequency=\'0.8\' numOctaves=\'4\' stitchTiles=\'stitch\'/%3E%3C/filter%3E%3Crect width=\'100%25\' height=\'100%25\' filter=\'url(%23noise)\' opacity=\'0.5\'/%3E%3C/svg%3E")' }} />
      </div>

      <Sidebar>
        <div className="flex-1 flex flex-col min-w-0 relative mb-20 min-h-screen">
          <HeaderDashboard />

          <div className="md:mx-6 mx-3 relative">
            {/* ─── PAGE HEADER ─── */}
            <div className="text-center mt-12 md:mt-20 mb-8 md:mb-12 flex flex-col items-center">
              {/* Decorative top badge */}
              {/* <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[10px] font-extrabold tracking-wider uppercase bg-[#FF2D87]/10 border border-[#FF2D87]/20 text-[#FF2D87] mb-4 shadow-[0_0_15px_rgba(255,45,135,0.08)]">
                <Sparkles className="w-3 h-3 text-[#FF2D87]" />
                <span>Title Optimizer</span>
              </div> */}

              <h1 className="text-2xl sm:text-3xl md:text-5xl font-extrabold tracking-tight mb-3 md:mb-4 text-transparent bg-clip-text bg-gradient-to-r from-white via-white to-gray-400 px-2 leading-tight">
                Write a title that gets clicked.
              </h1>

              <p className="text-zinc-500 text-xs sm:text-sm md:text-base max-w-md mx-auto font-medium leading-relaxed">
                Generate high-performing, click-worthy titles tailored to optimize your CTR and audience hook.
              </p>
            </div>

            {/* ─── INPUT CARD ─── */}
            <div className="max-w-3xl mx-auto">
              <div className="border border-white/[0.08] bg-[#121214]/80 backdrop-blur-xl shadow-2xl shadow-black/80 rounded-3xl overflow-hidden">
                <div className="px-4 py-4 md:px-6 md:py-5">
                  {/* Topic textarea */}
                  <textarea
                    value={topic}
                    onChange={(e) => setTopic(e.target.value)}
                    onKeyDown={(e) => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); handleGenerate(); } }}
                    placeholder="e.g. How to start a YouTube channel in 2025 with zero subscribers..."
                    className="w-full resize-none text-sm md:text-base text-white bg-transparent border-none outline-none ring-0 shadow-none focus:ring-0 focus:border-none px-1 md:px-2 py-2 md:py-3 placeholder:text-white/25 leading-relaxed mb-1"
                    rows={2}
                  />

                  {/* Options bar */}
                  <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-3 ">
                    <div className="flex flex-wrap gap-2">
                      <select
                        value={count}
                        onChange={(e) => setCount(parseInt(e.target.value))}
                        className="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-white/[0.06] border border-white/[0.08] text-xs text-white/70 hover:bg-white/[0.09] transition-colors cursor-pointer outline-none"
                      >
                        {countOptions.map((c) => (
                          <option key={c} value={c}>{c} Titles</option>
                        ))}
                      </select>
                    </div>

                    <button
                      onClick={handleGenerate}
                      disabled={isLoading || !topic.trim()}
                      className={`flex items-center justify-center gap-2 h-10 px-5 rounded-xl font-semibold text-sm transition-all duration-200 ${isLoading
                        ? 'bg-white/5 text-white/30 cursor-not-allowed border border-white/5'
                        : 'bg-gradient-to-r from-[#FF2D87] to-[#FF4D9E] text-white hover:shadow-[0_0_20px_rgba(255,45,135,0.4)] hover:scale-[1.02] active:scale-[0.98]'
                        }`}
                    >
                      {isLoading ? (
                        <RefreshCw className="w-4 h-4 animate-spin" />
                      ) : (
                        <Sparkles className="w-4 h-4" />
                      )}
                      {isLoading ? 'Generating...' : 'Generate Titles'}
                      <span className="flex items-center gap-0.5 bg-black/20 px-1.5 py-0.5 rounded-lg text-[10px] font-bold">
                        <Sparkle className="w-3 h-3 fill-current" />
                        {isFree ? 'FREE' : TITLE_GENERATION_COST}
                      </span>
                    </button>
                  </div>
                </div>
              </div>

              {/* Suggestion chips */}
              {!isLoading && !hasResults && (
                <div className="mt-5 px-1">
                  <span className="text-xs text-gray-600 font-medium mb-2.5 block">Try one of these:</span>
                  <div className="flex flex-col gap-1.5">
                    {['How I built a $10k/month business from scratch', 'The truth about waking up at 5am', 'I tried every productivity app for 30 days', 'Why most YouTube channels fail in year one'].map((s) => (
                      <button
                        key={s}
                        type="button"
                        onClick={() => setTopic(s)}
                        className="inline-flex w-fit items-center gap-2 px-3 py-2 rounded-lg bg-transparent hover:bg-white/[0.03] text-xs text-gray-500 hover:text-gray-300 transition-all duration-200 cursor-pointer text-left group"
                      >
                        <span className="text-gray-600 group-hover:text-gray-400">→</span>
                        {s}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {/* Subscription / Credit Messages */}
              <SubscriptionExpiredMessage isOpen={showSubscriptionMessage} onClose={() => setShowSubscriptionMessage(false)} />
              <InsufficientCreditsMessage isOpen={showCreditMessage} onClose={() => setShowCreditMessage(false)} />

              {/* Error */}
              {error && (
                <div className="mt-4 p-4 rounded-xl bg-red-500/10 border border-red-500/20 text-red-400 text-sm">
                  {error.includes("upgrade plan") ? (
                    <>
                      {error.split("upgrade plan")[0]}
                      <Link href="/pricing" className="underline hover:text-red-300 transition-colors">
                        upgrade plan
                      </Link>
                      {error.split("upgrade plan")[1]}
                    </>
                  ) : (
                    error
                  )}
                </div>
              )}

              {/* Loading */}
              {isLoading && (
                <div className="mt-10 flex flex-col items-center gap-4">
                  <div className="relative w-14 h-14">
                    <div className="absolute inset-0 rounded-full border-2 border-[#FF2D87]/10" />
                    <div className="absolute inset-0 rounded-full border-2 border-transparent border-t-[#FF2D87] animate-spin" />
                    <div className="absolute inset-2 rounded-full border-2 border-transparent border-t-[#FF4D9E]/60 animate-spin" style={{ animationDuration: '1.5s', animationDirection: 'reverse' }} />
                    <Sparkles className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-4 h-4 text-[#FF2D87]" />
                  </div>
                  <p className="text-white/35 text-xs animate-pulse">
                    Analyzing your topic for CTR optimization...
                  </p>
                </div>
              )}

              {/* ═══════════════════════════════════════════ */}
              {/* RESULTS                                    */}
              {/* ═══════════════════════════════════════════ */}
              <AnimatePresence>
                {hasResults && !isLoading && (
                  <motion.div
                    initial={{ opacity: 0, y: 30 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0 }}
                    transition={{ duration: 0.5 }}
                    className="mt-10"
                  >
                    {/* ─── PRIMARY TITLE (RECOMMENDED) ─── */}
                    <motion.div
                      initial={{ opacity: 0, scale: 0.97 }}
                      animate={{ opacity: 1, scale: 1 }}
                      transition={{ delay: 0.1, duration: 0.5 }}
                      className="relative"
                    >
                      <div className="relative border border-[#FF2D87]/20 bg-[#121214]/60 backdrop-blur-xl shadow-2xl shadow-black/80 rounded-2xl overflow-hidden">
                        {/* Top accent */}
                        <div className="h-px bg-gradient-to-r from-transparent via-[#FF2D87]/30 to-transparent" />

                        <div className="p-6 md:p-8">
                          {/* Header + Copy */}
                          <div className="flex items-center justify-between mb-4">
                            <div className="flex items-center gap-2">
                              <div className="w-6 h-6 rounded-md bg-[#FF2D87]/20 flex items-center justify-center">
                                <Crown className="w-3 h-3 text-[#FF2D87]" />
                              </div>
                              <p className="text-[11px] font-semibold uppercase tracking-wider text-[#FF2D87]">
                                Top Pick
                              </p>
                            </div>
                            <button
                              onClick={() => handleCopy(primary!.title, -2)}
                              className="flex items-center gap-1.5 text-xs font-medium text-zinc-500 hover:text-white bg-white/[0.03] hover:bg-white/[0.07] border border-white/[0.06] px-3 py-1.5 rounded-lg transition-all duration-200 cursor-pointer"
                            >
                              {copiedIndex === -2 ? (
                                <>
                                  <Check className="w-3 h-3 text-emerald-400" />
                                  <span className="text-emerald-400">Copied</span>
                                </>
                              ) : (
                                <>
                                  <Copy className="w-3 h-3" />
                                  Copy
                                </>
                              )}
                            </button>
                          </div>

                          {/* The Title */}
                          <h2 className="text-xl md:text-2xl font-bold text-white leading-snug tracking-tight mb-4">
                            {primary!.title}
                          </h2>

                          {/* Compact metrics — single row, no clutter */}
                          <div className="flex flex-wrap items-center gap-2 mb-4">
                            <CtrBadge level={primary!.predictedCtr} />
                            <ScorePill value={primary!.viralScore} label="Score" />
                            <span className={`text-[10px] font-semibold uppercase tracking-wider px-2 py-0.5 rounded-md border ${charCount <= 60
                              ? "text-emerald-400 bg-emerald-500/5 border-emerald-500/15"
                              : charCount <= 70
                                ? "text-amber-400 bg-amber-500/5 border-amber-500/15"
                                : "text-rose-400 bg-rose-500/5 border-rose-500/15"
                              }`}>
                              {charCount} chars
                            </span>
                          </div>

                          {/* Single insight line */}
                          <p className="text-zinc-500 text-[13px] leading-relaxed">
                            {primary!.breakdown.whyItWorks}
                          </p>
                        </div>
                      </div>
                    </motion.div>

                    {/* ─── VARIATIONS ─── */}
                    {variations.length > 0 && (
                      <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: 0.3, duration: 0.4 }}
                        className="mt-6"
                      >
                        <div className="flex items-center justify-between mb-3">
                          <h3 className="text-sm font-semibold text-zinc-300 flex items-center gap-2">
                            Alternative Titles
                            <span className="text-zinc-600 font-normal text-xs">
                              {variations.length}
                            </span>
                          </h3>
                          <button
                            onClick={handleCopyAll}
                            className="flex items-center gap-1.5 text-xs font-medium text-zinc-500 hover:text-purple-400 transition-colors px-3 py-1.5 rounded-lg hover:bg-white/[0.03] cursor-pointer"
                          >
                            {copiedIndex === -1 ? (
                              <>
                                <Check className="w-3.5 h-3.5 text-emerald-400" />
                                <span className="text-emerald-400">Copied All</span>
                              </>
                            ) : (
                              <>
                                <Copy className="w-3.5 h-3.5" />
                                Copy All
                              </>
                            )}
                          </button>
                        </div>

                        <div className="space-y-1.5">
                          {variations.map((item, i) => (
                            <motion.div
                              key={i}
                              initial={{ opacity: 0, x: -10 }}
                              animate={{ opacity: 1, x: 0 }}
                              transition={{ delay: 0.35 + i * 0.03 }}
                              className="group flex items-center justify-between gap-3 p-3.5 bg-[#121214]/50 backdrop-blur-md border border-white/[0.06] hover:border-[#FF2D87]/30 hover:shadow-[0_0_15px_rgba(255,45,135,0.06)] hover:bg-[#121214]/85 rounded-xl transition-all duration-300"
                            >
                              <div className="flex items-center gap-3 min-w-0 flex-1">
                                <span className="shrink-0 w-6 h-6 rounded-md bg-white/[0.04] flex items-center justify-center text-[10px] font-semibold text-zinc-500">
                                  {i + 2}
                                </span>
                                <p className="text-white text-sm leading-relaxed truncate">
                                  {item.title}
                                </p>
                              </div>

                              <div className="flex items-center gap-2 shrink-0">
                                <CtrBadge level={item.predictedCtr} />

                                {/* Viral score pill */}
                                <div className="hidden sm:flex items-center gap-1.5 pl-2 border-l border-white/[0.05]">
                                  <Gauge className="w-3 h-3 text-zinc-600" />
                                  <span className="text-[10px] font-semibold text-zinc-400 w-5 text-right tabular-nums">
                                    {item.viralScore}
                                  </span>
                                </div>

                                <button
                                  onClick={() => handleCopy(item.title, i)}
                                  className="shrink-0 p-2 rounded-lg hover:bg-white/[0.06] transition-all cursor-pointer text-zinc-600 hover:text-white opacity-0 group-hover:opacity-100"
                                  title="Copy title"
                                >
                                  {copiedIndex === i ? (
                                    <Check className="w-3.5 h-3.5 text-emerald-400" />
                                  ) : (
                                    <Copy className="w-3.5 h-3.5" />
                                  )}
                                </button>
                              </div>
                            </motion.div>
                          ))}
                        </div>
                      </motion.div>
                    )}

                    {/* Regenerate */}
                    <div className="mt-8 text-center">
                      <button
                        onClick={handleGenerate}
                        disabled={isLoading}
                        className="inline-flex items-center gap-2 text-sm text-white/30 hover:text-[#FF2D87] transition-colors px-4 py-2 rounded-xl hover:bg-white/[0.03] cursor-pointer"
                      >
                        <RefreshCw className="w-4 h-4" />
                        Regenerate
                      </button>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </div>
        </div>
      </Sidebar>
    </div>
  )
}
