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
    <div className="relative text-sm min-h-screen w-screen">
      <Sidebar>
        <div className="relative mb-20 min-h-screen">
          <HeaderDashboard />

          <div className="md:mx-6 mx-3 relative">
            {/* ═══ PAGE HEADER ═══ */}
            <div className="text-center md:mt-12 mt-20 mb-10">

              <h1 className="text-3xl md:text-4xl font-bold tracking-tight mb-2">
                YouTube Title{" "}
                <span className="text-transparent bg-clip-text bg-linear-to-r from-purple-400 to-blue-500">
                  Generator
                </span>
              </h1>
            </div>

            {/* ═══ INPUT CARD ═══ */}
            <div className="max-w-3xl mx-auto">
              <div className="bg-zinc-900/50 backdrop-blur-xl border border-white/10 rounded-[24px] p-6 md:p-8 shadow-2xl shadow-purple-900/20 transition-all duration-300">
                {/* Topic Input */}
                <div className="mb-6">
                  <label className="block text-xs font-semibold text-zinc-400 uppercase tracking-wider mb-2">
                    Enter Video Title or Topic
                  </label>
                  <textarea
                    value={topic}
                    onChange={(e) => setTopic(e.target.value)}
                    placeholder="e.g. How to start a YouTube channel in 2025 with zero subscribers..."
                    className="w-full bg-zinc-800/40 border border-white/[0.07] rounded-xl px-5 py-4 text-white placeholder-zinc-600 focus:border-purple-500/40 focus:outline-none focus:ring-1 focus:ring-purple-500/15 transition-all resize-none text-[15px] leading-relaxed"
                    rows={3}
                  />
                </div>


                {/* Count + Generate */}
                <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
                  <div className="relative">
                    <select
                      value={count}
                      onChange={(e) => setCount(parseInt(e.target.value))}
                      className="appearance-none bg-zinc-800/40 border border-white/[0.07] rounded-xl px-4 py-3 pr-10 text-white text-sm font-medium focus:outline-none focus:border-purple-500/40 cursor-pointer w-full sm:w-auto"
                    >
                      {countOptions.map((c) => (
                        <option key={c} value={c}>
                          {c} Titles
                        </option>
                      ))}
                    </select>
                    <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-zinc-600 pointer-events-none" />
                  </div>

                  <button
                    onClick={handleGenerate}
                    disabled={isLoading || !topic.trim()}
                    className={`flex-1 flex items-center justify-center gap-2 px-8 py-3 rounded-xl font-bold text-base transition-all duration-300 cursor-pointer ${isLoading
                        ? "bg-zinc-800 text-zinc-500 cursor-not-allowed"
                        : "bg-[#8B5CF6] text-white shadow-lg shadow-purple-500/30 hover:shadow-purple-500/50 hover:scale-105"
                      }`}
                  >
                    {isLoading ? (
                      <>
                        <RefreshCw className="w-4 h-4 animate-spin" />
                        <span>Generating...</span>
                      </>
                    ) : (
                      <>
                        <Sparkles className="w-4 h-4" />
                        <span>Generate</span>
                      </>
                    )}
                    <div className={`flex items-center gap-0.5 px-2 py-0.5 rounded-lg text-sm font-mono tracking-tight ${isLoading ? 'bg-black/5' : 'bg-black/10 text-white'}`}>
                      <Sparkle className="w-3.5 h-3.5 fill-current" />{isFree ? "FREE" : TITLE_GENERATION_COST}
                    </div>
                  </button>
                </div>
              </div>

              {/* Subscription / Credit Messages */}
              {showSubscriptionMessage && (
                <div className="mt-4">
                  <SubscriptionExpiredMessage />
                </div>
              )}

              {showCreditMessage && (
                <div className="mt-4">
                  <InsufficientCreditsMessage />
                </div>
              )}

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
                    <div className="absolute inset-0 rounded-full border-2 border-purple-500/10" />
                    <div className="absolute inset-0 rounded-full border-2 border-transparent border-t-purple-500 animate-spin" />
                    <div className="absolute inset-2 rounded-full border-2 border-transparent border-t-blue-400 animate-spin direction-reverse animation-duration-[1.5s]" />
                    <Sparkles className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-4 h-4 text-purple-400" />
                  </div>
                  <p className="text-zinc-500 text-sm animate-pulse">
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
                      <div className="relative bg-zinc-900/70 backdrop-blur-2xl border border-white/[0.07] rounded-2xl overflow-hidden">
                        {/* Top accent */}
                        <div className="h-px bg-linear-to-r from-transparent via-purple-500/40 to-transparent" />

                        <div className="p-6 md:p-8">
                          {/* Header + Copy */}
                          <div className="flex items-center justify-between mb-4">
                            <div className="flex items-center gap-2">
                              <div className="w-6 h-6 rounded-md bg-linear-to-br from-purple-500 to-blue-600 flex items-center justify-center">
                                <Crown className="w-3 h-3 text-white" />
                              </div>
                              <p className="text-[11px] font-semibold uppercase tracking-wider text-purple-400">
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
                              className="group flex items-center justify-between gap-3 p-3.5 bg-zinc-900/40 border border-white/[0.04] hover:border-white/[0.08] rounded-xl transition-all duration-200 hover:bg-zinc-900/60"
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
                        className="inline-flex items-center gap-2 text-sm text-zinc-500 hover:text-purple-400 transition-colors px-4 py-2 rounded-xl hover:bg-white/[0.03] cursor-pointer"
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
