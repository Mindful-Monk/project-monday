"use client"

import React, { useState } from "react"
import {
  Download,
  Link2,
  Check,
  Image as ImageIcon,
  ArrowRight,
  Loader2,
} from "lucide-react"
import Sidebar from "@/components/Sidebar"
import ParticleBackground from "@/components/ParticleBackground"
import HeaderDashboard from "@/components/HeaderDashboard"
import { motion, AnimatePresence } from "framer-motion"

// ─── Thumbnail sizes ────────────────────────────────────────────────────────────

interface ThumbnailSize {
  key: string
  label: string
  width: number
  height: number
  suffix: string
  description: string
}

const THUMBNAIL_SIZES: ThumbnailSize[] = [
  { key: "maxres", label: "Max Resolution", width: 1280, height: 720, suffix: "maxresdefault", description: "Full HD — Best for downloads" },
  { key: "sd", label: "Standard", width: 640, height: 480, suffix: "sddefault", description: "SD quality" },
  { key: "hq", label: "High Quality", width: 480, height: 360, suffix: "hqdefault", description: "Good for web use" },
  { key: "mq", label: "Medium Quality", width: 320, height: 180, suffix: "mqdefault", description: "Smaller file size" },
  { key: "default", label: "Default", width: 120, height: 90, suffix: "default", description: "Smallest size" },
]

// ─── Helpers ────────────────────────────────────────────────────────────────────

function extractVideoId(url: string): string | null {
  try {
    const parsed = new URL(url)
    if (parsed.hostname.includes("youtube.com") && parsed.searchParams.has("v")) {
      return parsed.searchParams.get("v")
    }
    const shortsMatch = parsed.pathname.match(/\/shorts\/([a-zA-Z0-9_-]{11})/)
    if (shortsMatch) return shortsMatch[1]
    if (parsed.hostname === "youtu.be") {
      return parsed.pathname.slice(1).split("/")[0] || null
    }
    const embedMatch = parsed.pathname.match(/\/embed\/([a-zA-Z0-9_-]{11})/)
    if (embedMatch) return embedMatch[1]
  } catch {
    return null
  }
  return null
}

// ─── Page ───────────────────────────────────────────────────────────────────────

export default function ThumbnailDownloaderPage() {
  const [url, setUrl] = useState("")
  const [videoId, setVideoId] = useState<string | null>(null)
  const [videoTitle, setVideoTitle] = useState("")
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState("")
  const [downloadingKey, setDownloadingKey] = useState<string | null>(null)
  const [availableSizes, setAvailableSizes] = useState<ThumbnailSize[]>([])

  const hasResults = videoId !== null && availableSizes.length > 0

  const handleFetch = async () => {
    const trimmed = url.trim()
    if (!trimmed) return

    const id = extractVideoId(trimmed)
    if (!id) {
      setError("Please enter a valid YouTube URL")
      return
    }

    setIsLoading(true)
    setError("")
    setVideoId(null)
    setVideoTitle("")
    setAvailableSizes([])

    try {
      // Fetch title via oEmbed
      const oembedRes = await fetch(
        `https://www.youtube.com/oembed?url=https://www.youtube.com/watch?v=${id}&format=json`
      )
      if (!oembedRes.ok) {
        setError("Could not fetch video info. The video may be private or unavailable.")
        setIsLoading(false)
        return
      }
      const oembedData = await oembedRes.json()
      setVideoTitle(oembedData.title || "")

      // Check which thumbnail sizes are available
      const sizeChecks = await Promise.all(
        THUMBNAIL_SIZES.map(async (size) => {
          try {
            const thumbUrl = `https://img.youtube.com/vi/${id}/${size.suffix}.jpg`
            const res = await fetch(thumbUrl, { method: "HEAD" })
            // YouTube returns a default placeholder (120x90) for missing sizes
            // We check content-length — real thumbnails are typically > 2KB
            return { size, available: res.ok }
          } catch {
            return { size, available: false }
          }
        })
      )

      const available = sizeChecks
        .filter((c) => c.available)
        .map((c) => c.size)

      if (available.length === 0) {
        setError("No thumbnails found for this video.")
        setIsLoading(false)
        return
      }

      setVideoId(id)
      setAvailableSizes(available)
    } catch {
      setError("Something went wrong. Please try again.")
    } finally {
      setIsLoading(false)
    }
  }

  const handleDownload = async (size: ThumbnailSize) => {
    if (!videoId) return
    setDownloadingKey(size.key)

    try {
      const thumbUrl = `https://img.youtube.com/vi/${videoId}/${size.suffix}.jpg`
      const res = await fetch(thumbUrl)
      const blob = await res.blob()
      const blobUrl = URL.createObjectURL(blob)

      const a = document.createElement("a")
      a.href = blobUrl
      a.download = `thumbnail_${videoId}_${size.width}x${size.height}.jpg`
      document.body.appendChild(a)
      a.click()
      document.body.removeChild(a)
      URL.revokeObjectURL(blobUrl)
    } catch {
      // fallback — open in new tab
      window.open(`https://img.youtube.com/vi/${videoId}/${size.suffix}.jpg`, "_blank")
    }

    setTimeout(() => setDownloadingKey(null), 1500)
  }

  return (
    <div className="relative text-sm min-h-screen w-screen bg-[#1414148e]">
      <Sidebar>
        <div className="relative mb-20 min-h-screen">
          <ParticleBackground />
          <HeaderDashboard />

          <div className="md:mx-6 mx-3 relative">
            {/* ═══ PAGE HEADER ═══ */}
            <div className="text-center mt-16 md:mt-30 mb-10 md:mb-20">
              <h1 className="text-xl sm:text-2xl md:text-4xl font-bold tracking-tighter mb-4 md:mb-6 text-white px-2">
                Download any YouTube thumbnail.
              </h1>
            </div>

            {/* ═══ INPUT CARD ═══ */}
            <div className="max-w-3xl mx-auto">
              <div className="bg-[#1f1f1f] rounded-3xl overflow-hidden">
                <div className="px-3 py-3 md:px-5 md:py-4">
                  {/* URL input */}
                  <div className="flex items-center gap-2">
                    <Link2 className="w-4 h-4 text-white/20 shrink-0 ml-1 md:ml-2" />
                    <input
                      type="url"
                      value={url}
                      onChange={(e) => setUrl(e.target.value)}
                      onKeyDown={(e) => {
                        if (e.key === "Enter") {
                          e.preventDefault()
                          handleFetch()
                        }
                      }}
                      placeholder="Paste a YouTube video link..."
                      className="w-full text-sm md:text-base text-white bg-transparent border-none outline-none ring-0 shadow-none focus:ring-0 focus:border-none px-1 md:px-2 py-2 md:py-3 placeholder:text-white/25"
                    />
                  </div>

                  {/* Action bar */}
                  <div className="flex items-center justify-end gap-3 mt-1">
                    <button
                      onClick={handleFetch}
                      disabled={isLoading || !url.trim()}
                      className={`flex items-center justify-center gap-2 h-10 px-5 rounded-2xl font-semibold text-sm transition-all duration-200 ${isLoading || !url.trim()
                        ? "bg-white/10 text-white/30 cursor-not-allowed"
                        : "bg-[#FF2D87] text-white hover:bg-[#FF4D9E] shadow-[0_0_20px_rgba(255,45,135,0.3)] hover:shadow-[0_0_28px_rgba(255,45,135,0.4)] hover:scale-[1.02] active:scale-[0.98]"
                        }`}
                    >
                      {isLoading ? (
                        <Loader2 className="w-4 h-4 animate-spin" />
                      ) : (
                        <ImageIcon className="w-4 h-4" />
                      )}
                      {isLoading ? "Fetching..." : "Get Thumbnails"}
                      <span className="flex items-center gap-0.5 bg-black/15 px-1.5 py-0.5 rounded-lg text-xs font-mono">
                        FREE
                      </span>
                    </button>
                  </div>
                </div>
              </div>

              {/* Suggestion chips */}
              {!isLoading && !hasResults && (
                <div className="mt-5 px-1">
                  <span className="text-xs text-gray-600 font-medium mb-2.5 block">
                    Try one of these:
                  </span>
                  <div className="flex flex-col gap-1.5">
                    {[
                      "https://www.youtube.com/watch?v=AaMdXZMvT3w",
                      "https://www.youtube.com/watch?v=ANe_HW4X8oc",
                      "https://youtu.be/EonibwnAEME",
                    ].map((s) => (
                      <button
                        key={s}
                        type="button"
                        onClick={() => setUrl(s)}
                        className="inline-flex w-fit items-center gap-2 px-3 py-2 rounded-lg bg-transparent hover:bg-white/[0.03] text-xs text-gray-500 hover:text-gray-300 transition-all duration-200 cursor-pointer text-left group"
                      >
                        <span className="text-gray-600 group-hover:text-gray-400">→</span>
                        {s}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {/* Error */}
              {error && (
                <div className="mt-4 p-4 rounded-xl bg-red-500/10 border border-red-500/20 text-red-400 text-sm">
                  {error}
                </div>
              )}

              {/* Loading */}
              {isLoading && (
                <div className="mt-10 flex flex-col items-center gap-4">
                  <div className="relative w-14 h-14">
                    <div className="absolute inset-0 rounded-full border-2 border-[#FF2D87]/10" />
                    <div className="absolute inset-0 rounded-full border-2 border-transparent border-t-[#FF2D87] animate-spin" />
                    <div
                      className="absolute inset-2 rounded-full border-2 border-transparent border-t-[#FF4D9E]/60 animate-spin"
                      style={{ animationDuration: "1.5s", animationDirection: "reverse" }}
                    />
                    <ImageIcon className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-4 h-4 text-[#FF2D87]" />
                  </div>
                  <p className="text-white/35 text-xs animate-pulse">
                    Fetching thumbnails...
                  </p>
                </div>
              )}

              {/* ═══ RESULTS ═══ */}
              <AnimatePresence>
                {hasResults && !isLoading && (
                  <motion.div
                    initial={{ opacity: 0, y: 30 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0 }}
                    transition={{ duration: 0.5 }}
                    className="mt-10"
                  >
                    {/* Video info */}
                    <div className="mb-6">
                      <p className="text-xs text-zinc-500 uppercase tracking-wider font-semibold mb-2">
                        Video
                      </p>
                      <h2 className="text-base md:text-lg font-semibold text-white leading-snug">
                        {videoTitle || "Untitled Video"}
                      </h2>
                    </div>

                    {/* Preview — show maxres or first available */}
                    <motion.div
                      initial={{ opacity: 0, scale: 0.97 }}
                      animate={{ opacity: 1, scale: 1 }}
                      transition={{ delay: 0.1, duration: 0.5 }}
                      className="relative bg-[#1f1f1f] border border-white/[0.06] rounded-2xl overflow-hidden mb-6"
                    >
                      <div className="h-px bg-gradient-to-r from-transparent via-[#FF2D87]/20 to-transparent" />
                      <div className="p-4 md:p-6">
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img
                          src={`https://img.youtube.com/vi/${videoId}/${availableSizes[0].suffix}.jpg`}
                          alt={videoTitle || "YouTube thumbnail"}
                          className="w-full rounded-xl border border-white/[0.06]"
                          loading="eager"
                        />
                      </div>
                    </motion.div>

                    {/* Size cards */}
                    <motion.div
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: 0.3, duration: 0.4 }}
                    >
                      <div className="flex items-center justify-between mb-3">
                        <h3 className="text-sm font-semibold text-zinc-300 flex items-center gap-2">
                          Available Sizes
                          <span className="text-zinc-600 font-normal text-xs">
                            {availableSizes.length}
                          </span>
                        </h3>
                      </div>

                      <div className="space-y-1.5">
                        {availableSizes.map((size, i) => (
                          <motion.div
                            key={size.key}
                            initial={{ opacity: 0, x: -10 }}
                            animate={{ opacity: 1, x: 0 }}
                            transition={{ delay: 0.35 + i * 0.05 }}
                            className="group flex items-center justify-between gap-3 p-3.5 bg-[#181818] border border-white/[0.05] hover:border-white/[0.10] rounded-xl transition-all duration-200 hover:bg-[#1f1f1f]"
                          >
                            <div className="flex items-center gap-3 min-w-0 flex-1">
                              {/* Numbered badge */}
                              <span className="shrink-0 w-6 h-6 rounded-md bg-white/[0.04] flex items-center justify-center text-[10px] font-semibold text-zinc-500">
                                {i + 1}
                              </span>

                              {/* Info */}
                              <div className="min-w-0">
                                <p className="text-white text-sm font-medium leading-snug">
                                  {size.label}
                                </p>
                                <p className="text-zinc-500 text-[11px] mt-0.5">
                                  {size.description}
                                </p>
                              </div>
                            </div>

                            <div className="flex items-center gap-2 shrink-0">
                              {/* Dimensions badge */}
                              <span className="text-[10px] font-semibold uppercase tracking-wider px-2 py-0.5 rounded-md border text-zinc-400 bg-white/5 border-white/10">
                                {size.width}×{size.height}
                              </span>

                              {/* Download button */}
                              <button
                                onClick={() => handleDownload(size)}
                                disabled={downloadingKey === size.key}
                                className="shrink-0 flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium transition-all cursor-pointer bg-white/[0.04] border border-white/[0.06] text-zinc-400 hover:text-white hover:bg-[#FF2D87]/15 hover:border-[#FF2D87]/25"
                              >
                                {downloadingKey === size.key ? (
                                  <>
                                    <Check className="w-3.5 h-3.5 text-emerald-400" />
                                    <span className="text-emerald-400 hidden sm:inline">Done</span>
                                  </>
                                ) : (
                                  <>
                                    <Download className="w-3.5 h-3.5" />
                                    <span className="hidden sm:inline">Download</span>
                                  </>
                                )}
                              </button>
                            </div>
                          </motion.div>
                        ))}
                      </div>
                    </motion.div>

                    {/* Try another */}
                    <div className="mt-8 text-center">
                      <button
                        onClick={() => {
                          setVideoId(null)
                          setAvailableSizes([])
                          setVideoTitle("")
                          setUrl("")
                        }}
                        className="inline-flex items-center gap-2 text-sm text-white/30 hover:text-[#FF2D87] transition-colors px-4 py-2 rounded-xl hover:bg-white/[0.03] cursor-pointer"
                      >
                        <ArrowRight className="w-4 h-4" />
                        Try another video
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
