"use client";

import React, { useState, useEffect, useCallback } from "react";
import {
  Upload,
  Link2,
  Loader2,
  Sparkles,
  Wand2,
  RefreshCw,
  Plus,
  Eye,
  Type,
  Smile,
  Zap,
  AlertCircle,
  Flame,
  TrendingUp,
  ArrowRight,
} from "lucide-react";
import dynamic from "next/dynamic";
import Sidebar from "@/components/Sidebar";
import ParticleBackground from "@/components/ParticleBackground";
import HeaderDashboard from "@/components/HeaderDashboard";
import { motion, AnimatePresence } from "framer-motion";
import { useSession } from "next-auth/react";
import { useRouter } from "next/navigation";
import type { BrainScores } from "@/components/virality/BrainHeatmap";
import { InsufficientCreditsMessage } from "@/components/InsufficientCreditsMessage";
import { SubscriptionExpiredMessage } from "@/components/SubscriptionExpiredMessage";

const BrainHeatmap = dynamic(
  () => import("@/components/virality/BrainHeatmap"),
  {
    ssr: false,
    loading: () => (
      <div className="w-full aspect-square rounded-2xl bg-black/40 border border-white/[0.05] flex items-center justify-center">
        <Loader2 className="w-5 h-5 text-pink-500 animate-spin" />
      </div>
    ),
  }
);

interface AnalysisResult {
  overall: number;
  scores: BrainScores;
  explanations: Record<string, string>;
  fixes: string[];
  fixPrompt: string;
}

const SCORE_CARDS: {
  key: keyof BrainScores;
  label: string;
  icon: any;
}[] = [
    { key: "visualImpact", label: "Visual Impact", icon: Eye },
    { key: "clickImpulse", label: "Click Impulse", icon: Zap },
    { key: "textPull", label: "Text Readability", icon: Type },
    { key: "emotionScore", label: "Emotion", icon: Smile },
    { key: "curiosityGap", label: "Curiosity Gap", icon: Flame },
    { key: "distractionRisk", label: "Distraction Risk", icon: AlertCircle },
  ];

function extractVideoId(url: string): string | null {
  try {
    const parsed = new URL(url);
    if (parsed.hostname.includes("youtube.com") && parsed.searchParams.has("v"))
      return parsed.searchParams.get("v");
    if (parsed.hostname === "youtu.be")
      return parsed.pathname.slice(1).split("/")[0] || null;
    const shortsMatch = parsed.pathname.match(/\/shorts\/([a-zA-Z0-9_-]{11})/);
    if (shortsMatch) return shortsMatch[1];
    const embedMatch = parsed.pathname.match(/\/embed\/([a-zA-Z0-9_-]{11})/);
    if (embedMatch) return embedMatch[1];
  } catch {
    return null;
  }
  return null;
}

function getScoreColor(score: number): string {
  if (score >= 75) return "#10b981";
  if (score >= 50) return "#ec4899";
  return "#f59e0b";
}

function getScoreLabel(score: number): string {
  if (score >= 85) return "Excellent";
  if (score >= 70) return "Strong";
  if (score >= 50) return "Decent";
  return "Needs Work";
}

function getScoreDescription(score: number): string {
  if (score >= 85)
    return "This thumbnail has the visual elements that drive clicks. Ship it.";
  if (score >= 70)
    return "Solid baseline. Small tweaks could push it to outstanding.";
  if (score >= 50)
    return "Working, but missing key triggers. See suggestions below.";
  return "Several issues are hurting your CTR. We recommend a rework.";
}

function ScoreGauge({ value }: { value: number }) {
  const radius = 80;
  const stroke = 8;
  const circumference = radius * 2 * Math.PI;
  const offset = circumference - (value / 100) * circumference;
  const color = getScoreColor(value);

  return (
    <div className="relative flex items-center justify-center w-48 h-48 shrink-0">
      <svg className="w-full h-full -rotate-90" viewBox="0 0 200 200">
        <circle
          className="text-white/[0.04]"
          stroke="currentColor"
          strokeWidth={stroke}
          fill="transparent"
          r={radius}
          cx="100"
          cy="100"
        />
        <circle
          stroke={color}
          strokeWidth={stroke}
          strokeDasharray={circumference}
          strokeDashoffset={offset}
          strokeLinecap="round"
          fill="transparent"
          r={radius}
          cx="100"
          cy="100"
          className="transition-all duration-1000 ease-out"
          style={{ filter: `drop-shadow(0 0 12px ${color}66)` }}
        />
      </svg>
      <div className="absolute flex flex-col items-center">
        <span className="text-6xl font-bold tabular-nums text-white">
          {value}
        </span>
        <span className="text-[10px] text-white/40 font-medium uppercase tracking-wider mt-1">
          out of 100
        </span>
      </div>
    </div>
  );
}

export default function ThumbnailViralityPage() {
  const { data: session, status } = useSession();
  const router = useRouter();

  const [inputMode, setInputMode] = useState<"upload" | "url">("upload");
  const [url, setUrl] = useState("");
  const [videoTitle, setVideoTitle] = useState("");
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState("");
  const [analysis, setAnalysis] = useState<AnalysisResult | null>(null);
  const [hoveredRegion, setHoveredRegion] = useState<keyof BrainScores | null>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [showCreditMessage, setShowCreditMessage] = useState(false);
  const [showSubscriptionMessage, setShowSubscriptionMessage] = useState(false);

  // ─── Shared file validation + load ────────────────────────────────────────────
  const processFile = useCallback((file: File) => {
    if (!["image/jpeg", "image/png", "image/webp"].includes(file.type)) {
      setError("Only JPG, PNG, WEBP allowed");
      return;
    }
    if (file.size > 10 * 1024 * 1024) {
      setError("File must be under 10MB");
      return;
    }
    setError("");
    const reader = new FileReader();
    reader.onload = (ev) => {
      setImagePreview(ev.target?.result as string);
      setAnalysis(null);
    };
    reader.readAsDataURL(file);
  }, []);

  const handleFileChange = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => {
      const file = e.target.files?.[0];
      if (file) processFile(file);
    },
    [processFile]
  );

  // ─── Drag and Drop Handlers ───────────────────────────────────────────────────
  const handleDragOver = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (!isDragging) setIsDragging(true);
  }, [isDragging]);

  const handleDragLeave = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    // Only set to false if leaving the dropzone entirely
    if (e.currentTarget === e.target) {
      setIsDragging(false);
    }
  }, []);

  const handleDrop = useCallback(
    (e: React.DragEvent) => {
      e.preventDefault();
      e.stopPropagation();
      setIsDragging(false);
      const file = e.dataTransfer.files?.[0];
      if (file) processFile(file);
    },
    [processFile]
  );

  const handleUrlFetch = useCallback(async () => {
    const videoId = extractVideoId(url.trim());
    if (!videoId) {
      setError("Please enter a valid YouTube URL");
      return;
    }
    setError("");
    const maxres = `https://img.youtube.com/vi/${videoId}/maxresdefault.jpg`;
    const hq = `https://img.youtube.com/vi/${videoId}/hqdefault.jpg`;
    try {
      const check = await fetch(maxres, { method: "HEAD" });
      setImagePreview(check.ok ? maxres : hq);
      setAnalysis(null);
    } catch {
      setImagePreview(hq);
      setAnalysis(null);
    }
  }, [url]);

  const handleAnalyze = async () => {
    if (!imagePreview) return;
    setIsLoading(true);
    setError("");
    setAnalysis(null);

    try {
      const body: Record<string, string> = {};
      if (imagePreview.startsWith("data:")) {
        body.imageBase64 = imagePreview;
      } else {
        body.imageUrl = imagePreview;
      }
      if (videoTitle.trim()) body.videoTitle = videoTitle.trim();

      const res = await fetch("/api/analyzeThumbnail", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });
      const data = await res.json();
      if (!data.success) {
        if (res.status === 402 || data.error?.includes("credits") || data.message?.includes("credits")) {
          setShowCreditMessage(true);
        } else if (res.status === 403 || data.error?.includes("expired") || data.message?.includes("expired")) {
          setShowSubscriptionMessage(true);
        } else {
          setError(data.error || data.message || "Analysis failed");
        }
        return;
      }
      setAnalysis(data.analysis);
    } catch {
      setError("Something went wrong. Please try again.");
    } finally {
      setIsLoading(false);
    }
  };

  const handleFixIt = () => {
    if (!analysis) return;
    const params = new URLSearchParams();
    params.set("fixPrompt", analysis.fixPrompt);
    if (imagePreview && !imagePreview.startsWith("data:")) {
      params.set("referenceUrl", imagePreview);
    }
    router.push(`/thumbnail?${params.toString()}`);
  };

  const resetAll = () => {
    setAnalysis(null);
    setImagePreview(null);
    setUrl("");
    setVideoTitle("");
  };

  const hasResults = analysis !== null && !isLoading;

  return (
    <div className="relative text-sm min-h-screen w-screen bg-[#070609] text-white">
      <Sidebar>
        <div className="relative mb-20 min-h-screen">
          <ParticleBackground />
          <HeaderDashboard />

          <div className="md:mx-6 mx-3 relative mt-16 md:mt-24">
            <div className="max-w-7xl mx-auto">
              <div className="mb-8 max-w-2xl">
                <h1 className="text-2xl md:text-3xl font-bold tracking-tight text-white">
                  Thumbnail CTR Predictor
                </h1>
                <p className="text-sm text-white/50 mt-2 leading-relaxed">
                  Upload your thumbnail and get a click-through rate score backed by visual analysis. Find what's working and what's holding you back.
                </p>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                {/* ─── LEFT: INPUT ─────────────────────────────────────── */}
                <div className="bg-[#0f0e14] rounded-2xl border border-white/[0.06] p-6 h-fit lg:sticky lg:top-24">
                  <div className="flex gap-1 p-1 bg-white/[0.03] rounded-xl mb-5 w-fit">
                    {(
                      [
                        { key: "upload", label: "Upload Image", icon: Upload },
                        { key: "url", label: "YouTube Link", icon: Link2 },
                      ] as const
                    ).map(({ key, label, icon: Icon }) => (
                      <button
                        key={key}
                        type="button"
                        onClick={() => {
                          setInputMode(key);
                          setError("");
                        }}
                        className={`flex items-center gap-2 px-4 py-2 rounded-lg text-xs font-medium transition-all cursor-pointer ${inputMode === key
                            ? "bg-white text-black"
                            : "text-white/50 hover:text-white"
                          }`}
                      >
                        <Icon size={12} />
                        {label}
                      </button>
                    ))}
                  </div>

                  {inputMode === "upload" ? (
                    imagePreview && imagePreview.startsWith("data:") ? (
                      <div className="relative rounded-xl overflow-hidden border border-white/[0.06] bg-black/40">
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img
                          src={imagePreview}
                          alt="Uploaded thumbnail"
                          className="w-full aspect-video object-cover"
                        />
                        <button
                          onClick={() => {
                            setImagePreview(null);
                            setAnalysis(null);
                          }}
                          className="absolute top-3 right-3 p-2 rounded-lg bg-black/70 backdrop-blur text-white/70 hover:text-white hover:bg-black/90 transition-all cursor-pointer"
                        >
                          <RefreshCw size={13} />
                        </button>
                      </div>
                    ) : (
                      <label
                        onDragOver={handleDragOver}
                        onDragLeave={handleDragLeave}
                        onDrop={handleDrop}
                        className={`flex flex-col items-center justify-center gap-3 aspect-video rounded-xl border border-dashed transition-all cursor-pointer group ${isDragging
                            ? "border-pink-500/60 bg-pink-500/[0.06] scale-[1.01]"
                            : "border-white/[0.1] bg-white/[0.01] hover:bg-white/[0.03] hover:border-pink-500/40"
                          }`}
                      >
                        <input
                          type="file"
                          accept="image/jpeg,image/png,image/webp"
                          className="hidden"
                          onChange={handleFileChange}
                        />
                        <div
                          className={`w-10 h-10 rounded-xl border flex items-center justify-center transition-all ${isDragging
                              ? "border-pink-500/60 bg-pink-500/15 scale-110"
                              : "border-white/[0.08] bg-white/[0.04] group-hover:border-pink-500/40 group-hover:bg-pink-500/10"
                            }`}
                        >
                          <Plus
                            className={`w-4 h-4 transition-colors ${isDragging
                                ? "text-pink-400"
                                : "text-white/50 group-hover:text-pink-400"
                              }`}
                          />
                        </div>
                        <div className="text-center pointer-events-none">
                          <p className="text-xs text-white/60 font-medium">
                            {isDragging ? "Release to upload" : "Click or drag to upload"}
                          </p>
                          <p className="text-[10px] text-white/30 mt-0.5">
                            PNG, JPG, or WEBP · Max 10MB
                          </p>
                        </div>
                      </label>
                    )
                  ) : imagePreview && !imagePreview.startsWith("data:") ? (
                    <div className="relative rounded-xl overflow-hidden border border-white/[0.06] bg-black/40">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={imagePreview}
                        alt="YouTube thumbnail"
                        className="w-full aspect-video object-cover"
                      />
                      <button
                        onClick={() => {
                          setImagePreview(null);
                          setAnalysis(null);
                          setUrl("");
                        }}
                        className="absolute top-3 right-3 p-2 rounded-lg bg-black/70 backdrop-blur text-white/70 hover:text-white hover:bg-black/90 transition-all cursor-pointer"
                      >
                        <RefreshCw size={13} />
                      </button>
                    </div>
                  ) : (
                    <div className="flex items-center gap-2 rounded-xl bg-white/[0.02] border border-white/[0.08] px-3 focus-within:border-pink-500/40 transition-all">
                      <Link2 className="w-4 h-4 text-white/30 shrink-0" />
                      <input
                        type="url"
                        value={url}
                        onChange={(e) => setUrl(e.target.value)}
                        onKeyDown={(e) => {
                          if (e.key === "Enter") {
                            e.preventDefault();
                            handleUrlFetch();
                          }
                        }}
                        placeholder="Paste YouTube URL..."
                        className="w-full text-xs text-white bg-transparent border-none outline-none ring-0 py-3.5 placeholder:text-white/25"
                      />
                      <button
                        onClick={handleUrlFetch}
                        disabled={!url.trim()}
                        className="shrink-0 p-2 rounded-lg text-white/60 hover:text-white hover:bg-white/[0.06] transition-all cursor-pointer disabled:opacity-30 disabled:cursor-not-allowed"
                      >
                        <ArrowRight size={14} />
                      </button>
                    </div>
                  )}

                  <div className="mt-4">
                    <label className="text-xs text-white/50 font-medium mb-2 block">
                      Video title{" "}
                      <span className="text-white/25">
                        (optional, improves accuracy)
                      </span>
                    </label>
                    <input
                      type="text"
                      value={videoTitle}
                      onChange={(e) => setVideoTitle(e.target.value)}
                      placeholder="e.g. I Tried Coding for 24 Hours Straight"
                      className="w-full text-xs text-white bg-white/[0.02] border border-white/[0.08] rounded-xl outline-none focus:border-pink-500/40 px-3.5 py-3 placeholder:text-white/20 transition-all"
                    />
                  </div>

                  <button
                    onClick={handleAnalyze}
                    disabled={isLoading || !imagePreview}
                    className={`mt-5 w-full flex items-center justify-center gap-2 h-12 rounded-xl font-semibold text-sm transition-all cursor-pointer ${isLoading || !imagePreview
                        ? "bg-white/[0.04] text-white/30 cursor-not-allowed"
                        : "bg-pink-500 text-white hover:bg-pink-600 active:scale-[0.99] shadow-lg shadow-pink-500/20"
                      }`}
                  >
                    {isLoading ? (
                      <>
                        <Loader2 className="w-4 h-4 animate-spin" />
                        Analyzing...
                      </>
                    ) : (
                      <>
                        <Sparkles className="w-4 h-4" />
                        Analyze Thumbnail
                        <span className="ml-1 text-[10px] font-mono opacity-70">
                          2 credits
                        </span>
                      </>
                    )}
                  </button>

                  {error && (
                    <div className="mt-3 px-3 py-2.5 rounded-lg bg-red-500/10 border border-red-500/20 text-red-400 text-xs">
                      {error}
                    </div>
                  )}
                </div>

                {/* ─── RIGHT: RESULTS ─────────────────────────────────── */}
                <div className="space-y-6">
                  {!hasResults && !isLoading && (
                    <div className="rounded-2xl border border-dashed border-white/[0.08] bg-white/[0.01] p-12 flex flex-col items-center justify-center min-h-[400px] text-center">
                      <div className="w-12 h-12 rounded-2xl bg-pink-500/10 border border-pink-500/20 flex items-center justify-center mb-4">
                        <TrendingUp className="w-5 h-5 text-pink-400" />
                      </div>
                      <h3 className="text-sm font-semibold text-white">
                        Results will appear here
                      </h3>
                      <p className="text-xs text-white/40 mt-1.5 max-w-xs">
                        Upload a thumbnail and click analyze to see your CTR score and improvement suggestions
                      </p>
                    </div>
                  )}

                  {isLoading && (
                    <div className="rounded-2xl border border-white/[0.06] bg-[#0f0e14] p-12 flex flex-col items-center justify-center min-h-[400px]">
                      <Loader2 className="w-6 h-6 text-pink-500 animate-spin mb-4" />
                      <p className="text-sm text-white/60 font-medium">
                        Analyzing your thumbnail...
                      </p>
                      <p className="text-xs text-white/30 mt-1.5">
                        This usually takes 5-10 seconds
                      </p>
                    </div>
                  )}

                  <AnimatePresence>
                    {hasResults && (
                      <motion.div
                        initial={{ opacity: 0, y: 16 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.4 }}
                        className="space-y-6"
                      >
                        <div className="rounded-2xl border border-white/[0.06] bg-[#0f0e14] p-6">
                          <div className="flex flex-col sm:flex-row items-center gap-6">
                            <ScoreGauge value={analysis.overall} />
                            <div className="text-center sm:text-left flex-1">
                              <p className="text-[10px] text-white/40 font-semibold uppercase tracking-wider">
                                CTR Score
                              </p>
                              <h2
                                className="text-2xl font-bold mt-1"
                                style={{ color: getScoreColor(analysis.overall) }}
                              >
                                {getScoreLabel(analysis.overall)}
                              </h2>
                              <p className="text-sm text-white/60 mt-2 leading-relaxed">
                                {getScoreDescription(analysis.overall)}
                              </p>
                            </div>
                          </div>
                        </div>

                        <div className="rounded-2xl border border-white/[0.06] bg-[#0f0e14] p-4">
                          <BrainHeatmap
                            scores={analysis.scores}
                            hoveredRegion={hoveredRegion}
                            onRegionHover={setHoveredRegion}
                          />
                        </div>

                        <div className="rounded-2xl border border-white/[0.06] bg-[#0f0e14] p-6 space-y-4">
                          <h3 className="text-sm font-semibold text-white">Breakdown</h3>
                          <div className="space-y-2.5">
                            {SCORE_CARDS.map((card) => {
                              const score = analysis.scores[card.key];
                              const isHovered = hoveredRegion === card.key;
                              const Icon = card.icon;
                              const scoreColor = getScoreColor(score);

                              return (
                                <div
                                  key={card.key}
                                  onMouseEnter={() => setHoveredRegion(card.key)}
                                  onMouseLeave={() => setHoveredRegion(null)}
                                  className={`p-3.5 rounded-xl border transition-all cursor-pointer ${isHovered
                                      ? "bg-white/[0.03] border-white/[0.12]"
                                      : "bg-transparent border-white/[0.04] hover:bg-white/[0.02]"
                                    }`}
                                >
                                  <div className="flex items-center gap-3 mb-2.5">
                                    <div className="p-1.5 rounded-lg bg-white/[0.04] border border-white/[0.06]">
                                      <Icon className="w-3.5 h-3.5 text-white/70" />
                                    </div>
                                    <span className="text-xs font-medium text-white flex-1">
                                      {card.label}
                                    </span>
                                    <span
                                      className="text-sm font-bold tabular-nums"
                                      style={{ color: scoreColor }}
                                    >
                                      {score}
                                    </span>
                                  </div>
                                  <div className="h-1 bg-white/[0.04] rounded-full overflow-hidden">
                                    <div
                                      className="h-full rounded-full transition-all duration-700 ease-out"
                                      style={{
                                        width: `${score}%`,
                                        backgroundColor: scoreColor,
                                      }}
                                    />
                                  </div>
                                  {analysis.explanations?.[card.key] && isHovered && (
                                    <motion.p
                                      initial={{ opacity: 0, height: 0 }}
                                      animate={{ opacity: 1, height: "auto" }}
                                      className="text-xs text-white/50 mt-2.5 leading-relaxed"
                                    >
                                      {analysis.explanations[card.key]}
                                    </motion.p>
                                  )}
                                </div>
                              );
                            })}
                          </div>
                        </div>

                        {analysis.fixes && analysis.fixes.length > 0 && (
                          <div className="rounded-2xl border border-white/[0.06] bg-[#0f0e14] p-6 space-y-4">
                            <div>
                              <h3 className="text-sm font-semibold text-white">How to Improve</h3>
                              <p className="text-xs text-white/40 mt-1">
                                Apply these to boost your CTR score
                              </p>
                            </div>

                            <div className="space-y-2.5">
                              {analysis.fixes.map((fix, idx) => (
                                <div
                                  key={idx}
                                  className="flex items-start gap-3 p-3.5 rounded-xl bg-white/[0.02] border border-white/[0.04]"
                                >
                                  <div className="shrink-0 w-5 h-5 rounded-md bg-pink-500/15 border border-pink-500/25 flex items-center justify-center text-[10px] font-bold text-pink-400">
                                    {idx + 1}
                                  </div>
                                  <p className="text-xs text-white/70 leading-relaxed pt-px">
                                    {fix}
                                  </p>
                                </div>
                              ))}
                            </div>

                            <div className="flex flex-col sm:flex-row gap-2.5 pt-2">
                              <button
                                onClick={handleFixIt}
                                className="flex-1 h-11 rounded-xl font-semibold text-xs bg-pink-500 text-white hover:bg-pink-600 active:scale-[0.99] shadow-lg shadow-pink-500/20 transition-all flex items-center justify-center gap-2 cursor-pointer"
                              >
                                <Wand2 className="w-3.5 h-3.5" />
                                Fix It With AI
                              </button>
                              <button
                                onClick={resetAll}
                                className="sm:w-auto h-11 px-5 rounded-xl text-xs font-medium text-white/60 hover:text-white bg-white/[0.04] hover:bg-white/[0.08] border border-white/[0.06] transition-all flex items-center justify-center gap-2 cursor-pointer"
                              >
                                <RefreshCw className="w-3.5 h-3.5" />
                                New Scan
                              </button>
                            </div>
                          </div>
                        )}
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              </div>
            </div>
          </div>
        </div>
      </Sidebar>
      <InsufficientCreditsMessage isOpen={showCreditMessage} onClose={() => setShowCreditMessage(false)} />
      <SubscriptionExpiredMessage isOpen={showSubscriptionMessage} onClose={() => setShowSubscriptionMessage(false)} />
    </div>
  );
}