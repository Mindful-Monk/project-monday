"use client";

import React, { useRef } from "react";
import Link from "next/link";
import { motion, useScroll, useTransform } from "framer-motion";
import {
  ArrowRight,
  Brain,
  Eye,
  Type,
  Heart,
  MousePointerClick,
  Layers,
  Lightbulb,
  Sparkles,
  CheckCircle2,
  Star,
  ChevronDown,
  Wand2,
  Target,
  TrendingUp,
  Zap,
  BarChart3,
} from "lucide-react";
import Header from "@/components/Header";
import Footer from "@/components/Footer";

// ─── Data ────────────────────────────────────────────────────────────────────────

const scoreDimensions = [
  {
    icon: Eye,
    label: "Visual Impact",
    brainLabel: "Visual Cortex",
    description: "Colors, contrast, saturation, and overall composition quality. Does your thumbnail pop in a sea of content?",
    color: "from-orange-500 to-amber-500",
  },
  {
    icon: Type,
    label: "Text Pull",
    brainLabel: "Language Network",
    description: "How clear, readable, and curiosity-inducing is your text at small sizes? Can viewers read it on mobile?",
    color: "from-blue-500 to-cyan-500",
  },
  {
    icon: Heart,
    label: "Emotion Score",
    brainLabel: "Amygdala",
    description: "Facial expression intensity and emotional resonance. Does the human element connect with the viewer?",
    color: "from-purple-500 to-violet-500",
  },
  {
    icon: MousePointerClick,
    label: "Click Impulse",
    brainLabel: "Prefrontal Cortex",
    description: "The overall 'I NEED to click this' factor. This is the composite CTR prediction score.",
    color: "from-emerald-500 to-green-500",
  },
  {
    icon: Layers,
    label: "Distraction Risk",
    brainLabel: "Parietal Lobe",
    description: "How cluttered or busy is your thumbnail? Too many elements compete for attention and reduce clicks.",
    color: "from-yellow-500 to-amber-500",
  },
  {
    icon: Lightbulb,
    label: "Curiosity Gap",
    brainLabel: "Reward Center",
    description: "Does your thumbnail tease without revealing? Does it create FOMO? This is the 'I must know' factor.",
    color: "from-pink-500 to-rose-500",
  },
];

const steps = [
  {
    step: "01",
    title: "Upload Your Thumbnail",
    description: "Upload any thumbnail image or paste a YouTube video URL. Our AI accepts JPG, PNG, and WEBP formats up to 10MB.",
    icon: Brain,
    color: "from-purple-500 to-violet-600",
  },
  {
    step: "02",
    title: "AI Scores 6 Dimensions",
    description: "Advanced AI analyzes your thumbnail across Visual Impact, Text Pull, Emotion, Click Impulse, Distraction Risk, and Curiosity Gap.",
    icon: BarChart3,
    color: "from-blue-500 to-cyan-500",
  },
  {
    step: "03",
    title: "Get Fixes & Generate Better",
    description: "View your 3D brain heatmap, read specific fix suggestions, and click 'Fix It' to auto-generate an improved thumbnail with AI.",
    icon: Wand2,
    color: "from-pink-500 to-rose-500",
  },
];

const benefits = [
  {
    icon: Brain,
    title: "3D Brain Heatmap",
    description: "See your scores mapped to a real-time, interactive 3D brain. Drag, zoom, and explore which cognitive regions your thumbnail activates.",
  },
  {
    icon: BarChart3,
    title: "6 Scientific Scores",
    description: "Go beyond a single number. Get detailed scores across Visual Impact, Text Pull, Emotion, Click Impulse, Distraction, and Curiosity.",
  },
  {
    icon: Target,
    title: "Actionable Fixes",
    description: "Don't just know what's wrong — know exactly how to fix it. Get 5 specific, actionable improvements for every thumbnail.",
  },
  {
    icon: Wand2,
    title: "One-Click Fix It",
    description: "Click 'Fix It' and our AI Thumbnail Generator automatically creates an improved version applying all the suggested changes.",
  },
  {
    icon: TrendingUp,
    title: "CTR Prediction",
    description: "Our Click Impulse score directly predicts how likely viewers are to click. Test thumbnails before you upload.",
  },
  {
    icon: Sparkles,
    title: "Advanced AI Vision",
    description: "Powered by the same AI that top agencies use. Trained on patterns from millions of high-performing YouTube thumbnails.",
  },
];

const faqs = [
  {
    q: "What is a Thumbnail CTR Predictor?",
    a: "It's an AI tool that analyzes your YouTube thumbnail and predicts how likely viewers are to click on it. NeamX scores your thumbnail across 6 key dimensions and provides actionable improvement suggestions.",
  },
  {
    q: "How does the 3D brain heatmap work?",
    a: "The brain heatmap is an interactive 3D visualization that maps your 6 scores to different brain regions. Each region glows based on how strongly your thumbnail activates that cognitive response — visual processing, emotion, language, etc. You can rotate, zoom, and click regions.",
  },
  {
    q: "What do the 6 scores mean?",
    a: "Visual Impact (colors/contrast), Text Pull (headline clarity), Emotion Score (facial expressions), Click Impulse (overall CTR), Distraction Risk (clutter), and Curiosity Gap (teasing without revealing). Each is scored 0-100.",
  },
  {
    q: "Can it automatically fix my thumbnail?",
    a: "Yes! After analysis, click 'Fix It' to be taken to our AI Thumbnail Generator with the improvements pre-loaded. The AI creates a new thumbnail applying all the specific fixes identified.",
  },
  {
    q: "How many free analyses do I get?",
    a: "NeamX offers free daily analyses. After the daily limit, you can use credits from a paid plan or wait for the reset. This ensures everyone can try the tool for free.",
  },
  {
    q: "Is this better than guessing?",
    a: "Absolutely. Studies show creators who test and iterate on thumbnails see 30-50% higher CTR. Our AI identifies specific weak points that human eyes often miss — like text readability at mobile size or subtle clutter issues.",
  },
];

// ─── FAQ ─────────────────────────────────────────────────────────────────────────

function FaqItem({ q, a }: { q: string; a: string }) {
  const [open, setOpen] = React.useState(false);
  return (
    <div className="border border-white/10 rounded-2xl overflow-hidden hover:border-purple-500/30 transition-colors">
      <button
        onClick={() => setOpen(!open)}
        className="w-full flex items-center justify-between p-6 text-left cursor-pointer"
      >
        <h3 className="text-lg font-semibold text-white pr-4">{q}</h3>
        <ChevronDown
          className={`w-5 h-5 text-gray-400 shrink-0 transition-transform duration-300 ${open ? "rotate-180" : ""}`}
        />
      </button>
      <div className={`overflow-hidden transition-all duration-300 ${open ? "max-h-96 pb-6" : "max-h-0"}`}>
        <p className="text-gray-400 leading-relaxed px-6">{a}</p>
      </div>
    </div>
  );
}

// ─── Component ───────────────────────────────────────────────────────────────────

export default function ThumbnailCtrLanding() {
  const heroRef = useRef(null);
  const { scrollYProgress } = useScroll({
    target: heroRef,
    offset: ["start start", "end start"],
  });
  const heroOpacity = useTransform(scrollYProgress, [0, 0.5], [1, 0]);
  const heroScale = useTransform(scrollYProgress, [0, 0.5], [1, 0.95]);

  return (
    <div className="bg-black text-white selection:bg-purple-500/30 font-sans overflow-x-hidden">
      <Header />

      {/* ─── HERO ─── */}
      <section
        ref={heroRef}
        className="relative flex flex-col items-center justify-center pt-44 md:pt-52 pb-24 overflow-hidden"
      >
        <div className="absolute top-1/3 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[900px] h-[600px] bg-purple-600/15 rounded-full blur-[140px] pointer-events-none" />
        <div className="absolute bottom-0 left-1/2 -translate-x-1/2 w-[600px] h-[400px] bg-indigo-600/10 rounded-full blur-[100px] pointer-events-none" />
        <div className="absolute top-0 left-0 w-full h-full bg-[linear-gradient(to_right,#80808012_1px,transparent_1px),linear-gradient(to_bottom,#80808012_1px,transparent_1px)] bg-[size:24px_24px] [mask-image:radial-gradient(ellipse_60%_50%_at_50%_0%,#000_70%,transparent_100%)] pointer-events-none" />

        <motion.div style={{ opacity: heroOpacity, scale: heroScale }} className="container mx-auto px-4 text-center z-10">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-purple-500/10 border border-purple-500/30 text-sm font-bold text-purple-400 mb-8 backdrop-blur-sm shadow-[0_0_20px_-5px_rgba(168,85,247,0.3)]"
          >
            <Brain className="w-4 h-4 text-purple-300" />
            <span>AI Thumbnail CTR Predictor</span>
          </motion.div>

          <motion.h1
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2, duration: 0.6 }}
            className="text-5xl sm:text-6xl md:text-8xl font-bold tracking-tighter mb-6 leading-[0.95]"
          >
            Predict Your <br />
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-purple-400 via-violet-400 to-pink-500">
              Thumbnail&apos;s CTR
            </span>
          </motion.h1>

          <motion.p
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.35 }}
            className="text-lg sm:text-xl md:text-2xl text-gray-400 max-w-2xl mx-auto mb-4 leading-relaxed font-light"
          >
            Know if your thumbnail will get clicks before you upload. AI
            analyzes 6 virality dimensions and shows you exactly what to fix.
          </motion.p>

          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.45 }}
            className="flex flex-wrap items-center justify-center gap-3 mb-10"
          >
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-purple-500/10 border border-purple-500/20 text-xs font-semibold text-purple-400">
              <Brain className="w-3 h-3" /> 3D Brain Heatmap
            </span>
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-pink-500/10 border border-pink-500/20 text-xs font-semibold text-pink-400">
              <BarChart3 className="w-3 h-3" /> 6 Scores
            </span>
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-500/10 border border-emerald-500/20 text-xs font-semibold text-emerald-400">
              <Wand2 className="w-3 h-3" /> Auto-Fix
            </span>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.55 }}
            className="flex flex-col sm:flex-row items-center justify-center gap-4 mb-16"
          >
            <Link href="/thumbnail-virality">
              <button className="group relative px-8 py-4 bg-white text-black rounded-full font-bold text-lg hover:scale-105 transition-transform duration-200 flex items-center gap-2 shadow-[0_0_40px_-10px_rgba(255,255,255,0.3)] cursor-pointer">
                Analyze Your Thumbnail
                <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
              </button>
            </Link>
            <a href="#how-it-works">
              <button className="px-8 py-4 bg-zinc-900 border border-zinc-800 text-gray-300 rounded-full font-medium text-lg hover:bg-zinc-800 hover:text-white transition-colors cursor-pointer">
                How It Works
              </button>
            </a>
          </motion.div>

          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.7 }}
            className="flex flex-wrap items-center justify-center gap-6 text-sm text-gray-500"
          >
            <span className="flex items-center gap-1.5">
              <CheckCircle2 className="w-4 h-4 text-green-500" /> Free Daily Uses
            </span>
            <span className="flex items-center gap-1.5">
              <CheckCircle2 className="w-4 h-4 text-green-500" /> No Signup Required
            </span>
            <span className="flex items-center gap-1.5">
              <CheckCircle2 className="w-4 h-4 text-green-500" /> Instant Results
            </span>
            <span className="flex items-center gap-1.5">
              <Star className="w-4 h-4 text-yellow-500 fill-yellow-500" /> Trusted by 550K+ creators
            </span>
          </motion.div>
        </motion.div>
      </section>

      {/* ─── SCORE DIMENSIONS ─── */}
      <section className="py-24 md:py-32 bg-zinc-950 border-y border-white/5">
        <div className="container mx-auto px-4">
          <div className="text-center mb-16">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
            >
              <span className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-purple-500/10 border border-purple-500/20 text-xs font-bold text-purple-400 mb-6 uppercase tracking-widest">
                <Brain className="w-3 h-3" /> 6 Dimensions
              </span>
              <h2 className="text-4xl md:text-5xl font-bold tracking-tight mb-4">
                What Your Brain Sees When{" "}
                <span className="text-transparent bg-clip-text bg-gradient-to-r from-purple-400 to-pink-500">
                  Deciding to Click
                </span>
              </h2>
              <p className="text-lg text-gray-400 max-w-2xl mx-auto">
                We map your thumbnail to the cognitive regions that drive click
                decisions. Each dimension reveals a different weakness — or strength.
              </p>
            </motion.div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5 max-w-5xl mx-auto">
            {scoreDimensions.map((d, i) => (
              <motion.div
                key={d.label}
                initial={{ opacity: 0, y: 25 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: "-30px" }}
                transition={{ delay: i * 0.1 }}
                className="relative group"
              >
                <div className={`absolute -inset-px rounded-2xl bg-gradient-to-br ${d.color} opacity-0 group-hover:opacity-10 transition-opacity duration-500 blur-sm`} />
                <div className="relative h-full p-6 rounded-2xl bg-zinc-900/70 border border-white/5 group-hover:border-white/15 transition-all duration-300 backdrop-blur-sm overflow-hidden">
                  <div className={`absolute top-0 left-0 right-0 h-px bg-gradient-to-r ${d.color} opacity-40 group-hover:opacity-80 transition-opacity duration-300`} />
                  <div className="flex items-center gap-3 mb-3">
                    <div
                      className={`w-10 h-10 rounded-xl bg-gradient-to-br ${d.color} bg-opacity-10 flex items-center justify-center`}
                      style={{ background: "linear-gradient(135deg, rgba(139,92,246,0.15), rgba(236,72,153,0.15))" }}
                    >
                      <d.icon className="w-5 h-5 text-purple-400 group-hover:text-white transition-colors" />
                    </div>
                    <div>
                      <h3 className="text-base font-bold text-white">{d.label}</h3>
                      <p className="text-[10px] text-gray-500 uppercase tracking-wider">{d.brainLabel}</p>
                    </div>
                  </div>
                  <p className="text-gray-400 text-sm leading-relaxed">{d.description}</p>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* ─── HOW IT WORKS ─── */}
      <section id="how-it-works" className="py-24 md:py-32 bg-black">
        <div className="container mx-auto px-4">
          <div className="text-center mb-20">
            <h2 className="text-4xl md:text-5xl font-bold tracking-tight mb-4">
              How{" "}
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-purple-400 to-pink-500">
                CTR Prediction
              </span>{" "}
              Works
            </h2>
            <p className="text-lg text-gray-400 max-w-xl mx-auto">
              Three steps to a higher Click-Through Rate.
            </p>
          </div>

          <div className="relative max-w-3xl mx-auto">
            <div className="absolute left-6 md:left-1/2 top-0 bottom-0 w-px bg-gradient-to-b from-purple-500/40 via-pink-500/30 to-transparent md:-translate-x-px" />

            {steps.map((item, i) => {
              const isEven = i % 2 === 0;
              return (
                <motion.div
                  key={i}
                  initial={{ opacity: 0, x: isEven ? -30 : 30 }}
                  whileInView={{ opacity: 1, x: 0 }}
                  viewport={{ once: true, margin: "-50px" }}
                  transition={{ delay: i * 0.15, duration: 0.5 }}
                  className={`relative flex items-start gap-6 mb-16 last:mb-0 md:gap-0 ${isEven ? "md:flex-row" : "md:flex-row-reverse"}`}
                >
                  <div className="absolute left-6 md:left-1/2 -translate-x-1/2 z-10">
                    <div className={`w-12 h-12 rounded-full bg-gradient-to-br ${item.color} flex items-center justify-center shadow-lg shadow-purple-900/30 ring-4 ring-black`}>
                      <item.icon className="w-5 h-5 text-white" />
                    </div>
                  </div>

                  <div className={`ml-16 md:ml-0 md:w-[calc(50%-40px)] ${isEven ? "md:pr-0 md:text-right" : "md:pl-0 md:text-left"}`}>
                    <div className="relative p-6 rounded-2xl bg-zinc-900/70 border border-white/5 hover:border-purple-500/20 transition-all duration-300 backdrop-blur-sm">
                      <div className={`hidden md:block absolute top-4 w-3 h-3 bg-zinc-900/70 border border-white/5 rotate-45 ${isEven ? "right-[-7px] border-l-0 border-b-0" : "left-[-7px] border-r-0 border-t-0"}`} />
                      <span className={`inline-block text-5xl font-black text-transparent bg-clip-text bg-gradient-to-br ${item.color} opacity-30 mb-2 leading-none`}>
                        {item.step}
                      </span>
                      <h3 className="text-xl font-bold text-white mb-2">{item.title}</h3>
                      <p className="text-gray-400 text-sm leading-relaxed">{item.description}</p>
                    </div>
                  </div>

                  <div className="hidden md:block md:w-[calc(50%-40px)]" />
                </motion.div>
              );
            })}
          </div>
        </div>
      </section>

      {/* ─── BENEFITS ─── */}
      <section className="py-24 md:py-32 relative overflow-hidden bg-zinc-950 border-y border-white/5">
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[700px] h-[500px] bg-purple-600/5 rounded-full blur-[120px] pointer-events-none" />

        <div className="container mx-auto px-4 relative z-10">
          <div className="text-center mb-16">
            <h2 className="text-4xl md:text-5xl font-bold tracking-tight mb-4">
              Why Creators Choose{" "}
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-purple-400 to-pink-500">
                NeamX
              </span>
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5 max-w-5xl mx-auto">
            {benefits.map((b, i) => {
              const gradients = [
                "from-purple-500 to-violet-600",
                "from-blue-500 to-cyan-500",
                "from-amber-500 to-orange-500",
                "from-pink-500 to-rose-500",
                "from-emerald-500 to-green-500",
                "from-indigo-500 to-blue-500",
              ];
              const grad = gradients[i % gradients.length];

              return (
                <motion.article
                  key={i}
                  initial={{ opacity: 0, y: 25 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, margin: "-30px" }}
                  transition={{ delay: i * 0.1 }}
                  className="relative group"
                >
                  <div className={`absolute -inset-px rounded-2xl bg-gradient-to-br ${grad} opacity-0 group-hover:opacity-10 transition-opacity duration-500 blur-sm`} />
                  <div className="relative h-full p-6 rounded-2xl bg-zinc-900/70 border border-white/5 group-hover:border-white/15 transition-all duration-300 backdrop-blur-sm overflow-hidden">
                    <div className={`absolute top-0 left-0 right-0 h-px bg-gradient-to-r ${grad} opacity-40 group-hover:opacity-80 transition-opacity`} />
                    <div
                      className="w-12 h-12 rounded-xl flex items-center justify-center mb-5 group-hover:scale-110 transition-all"
                      style={{ background: "linear-gradient(135deg, rgba(139,92,246,0.15), rgba(236,72,153,0.15))" }}
                    >
                      <b.icon className="w-5 h-5 text-purple-400 group-hover:text-white transition-colors" />
                    </div>
                    <h3 className="text-lg font-bold text-white mb-2">{b.title}</h3>
                    <p className="text-gray-400 text-sm leading-relaxed">{b.description}</p>
                  </div>
                </motion.article>
              );
            })}
          </div>
        </div>
      </section>

      {/* ─── SEO CONTENT ─── */}
      <section className="py-24 bg-black border-b border-white/5">
        <div className="container mx-auto px-4 max-w-4xl">
          <article className="prose prose-invert prose-lg max-w-none">
            <h2 className="text-3xl md:text-4xl font-bold tracking-tight mb-6 text-white">
              Why You Need a Thumbnail CTR Predictor
            </h2>
            <p className="text-gray-400 leading-relaxed mb-6">
              You&apos;ve spent hours creating a video. You design what you think is the perfect thumbnail.
              You upload it. And then... crickets. Low CTR. The algorithm doesn&apos;t push your video.
              Sound familiar? The problem isn&apos;t your content — it&apos;s your{" "}
              <strong className="text-white">thumbnail packaging</strong>.
            </p>
            <p className="text-gray-400 leading-relaxed mb-6">
              A <strong className="text-white">thumbnail CTR predictor</strong> eliminates the guesswork.
              Instead of hoping your thumbnail works, you <em>know</em> — before you upload. Our AI
              has analyzed patterns from millions of high-performing thumbnails to identify exactly
              what makes viewers click.
            </p>

            <h3 className="text-2xl font-bold text-white mt-10 mb-4">
              The Science Behind Click Decisions
            </h3>
            <p className="text-gray-400 leading-relaxed mb-4">
              When a viewer scrolls through YouTube, their brain makes a click/skip decision in under
              200 milliseconds. That decision is driven by six cognitive systems:
            </p>
            <ul className="space-y-3 mb-8">
              {[
                "Visual cortex — processes colors, contrast, and composition in milliseconds",
                "Language processing — reads and evaluates text for curiosity and relevance",
                "Amygdala — responds to emotional faces and expressions",
                "Prefrontal cortex — makes the final click/skip impulse decision",
                "Attention system — filters out cluttered or confusing thumbnails",
                "Reward center — evaluates whether the content promises something valuable",
              ].map((item, i) => (
                <li key={i} className="flex items-start gap-3 text-gray-400">
                  <CheckCircle2 className="w-5 h-5 text-purple-400 mt-0.5 shrink-0" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>

            <h3 className="text-2xl font-bold text-white mt-10 mb-4">
              From Score to Success
            </h3>
            <p className="text-gray-400 leading-relaxed mb-6">
              Our tool doesn&apos;t just score your thumbnail — it tells you how to improve. The
              &quot;Fix It&quot; button takes your analysis and automatically generates an improved
              thumbnail using NeamX&apos;s{" "}
              <Link href="/thumbnail" className="text-purple-400 hover:text-purple-300 underline underline-offset-2">
                AI Thumbnail Generator
              </Link>
              . It&apos;s the complete workflow: analyze → understand → fix → succeed.
            </p>
          </article>
        </div>
      </section>

      {/* ─── CTA ─── */}
      <section className="py-24 md:py-32 relative overflow-hidden">
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[400px] bg-purple-600/15 rounded-full blur-[120px] pointer-events-none" />
        <div className="container mx-auto px-4 text-center relative z-10">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
          >
            <h2 className="text-4xl md:text-6xl font-bold tracking-tight mb-6">
              Stop Guessing.<br />
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-purple-400 to-pink-500">
                Start Predicting.
              </span>
            </h2>
            <p className="text-xl text-gray-400 max-w-xl mx-auto mb-10">
              Join creators who test their thumbnails before uploading. Know your CTR score — free.
            </p>
            <Link href="/thumbnail-virality">
              <button className="group px-10 py-5 bg-white text-black rounded-full font-bold text-lg hover:scale-105 transition-transform flex items-center gap-3 mx-auto shadow-[0_0_50px_-10px_rgba(255,255,255,0.4)] cursor-pointer">
                Predict My CTR — Free
                <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
              </button>
            </Link>
          </motion.div>
        </div>
      </section>

      {/* ─── FAQ ─── */}
      <section className="py-24 bg-zinc-950 border-t border-white/5">
        <div className="container mx-auto px-4 max-w-3xl">
          <div className="text-center mb-12">
            <h2 className="text-3xl md:text-4xl font-bold tracking-tight mb-4">
              Frequently Asked Questions
            </h2>
            <p className="text-gray-400">
              Everything about predicting your thumbnail&apos;s CTR.
            </p>
          </div>
          <div className="space-y-3">
            {faqs.map((faq, i) => (
              <FaqItem key={i} q={faq.q} a={faq.a} />
            ))}
          </div>
        </div>
      </section>

      <Footer />
    </div>
  );
}
