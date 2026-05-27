"use client";

import React, { useRef } from "react";
import Link from "next/link";
import { motion, useScroll, useTransform } from "framer-motion";
import {
  ArrowRight,
  Download,
  Image as ImageIcon,
  Link2,
  Monitor,
  Smartphone,
  Zap,
  CheckCircle2,
  Star,
  ChevronDown,
  Shield,
  Layers,
  Rocket,
  Clock,
} from "lucide-react";
import Header from "@/components/Header";
import Footer from "@/components/Footer";

// ─── Data ────────────────────────────────────────────────────────────────────────

const steps = [
  {
    step: "01",
    title: "Paste the YouTube URL",
    description:
      "Copy any YouTube video link — regular videos, Shorts, or embedded URLs. Paste it into the input field.",
    icon: Link2,
    color: "from-pink-500 to-rose-600",
  },
  {
    step: "02",
    title: "Choose Your Size",
    description:
      "Instantly see all available thumbnail sizes from 120×90 to full HD 1280×720. Pick the resolution you need.",
    icon: Layers,
    color: "from-blue-500 to-cyan-500",
  },
  {
    step: "03",
    title: "Download in One Click",
    description:
      "Click Download and the thumbnail saves directly to your device. No watermarks, no signup, no limits.",
    icon: Download,
    color: "from-emerald-500 to-green-500",
  },
];

const benefits = [
  {
    icon: Zap,
    title: "Instant Download",
    description:
      "Get thumbnails in milliseconds. No loading screens, no waiting — paste and download.",
  },
  {
    icon: Monitor,
    title: "5 HD Sizes",
    description:
      "Download in Max Resolution (1280×720), Standard, High Quality, Medium, and Default sizes.",
  },
  {
    icon: Shield,
    title: "100% Free Forever",
    description:
      "No signup, no credit card, no limits. Download as many thumbnails as you need completely free.",
  },
  {
    icon: Smartphone,
    title: "Works on Mobile",
    description:
      "Fully responsive — download thumbnails from your phone, tablet, or desktop. Any device, anywhere.",
  },
  {
    icon: Rocket,
    title: "Supports All Formats",
    description:
      "Works with regular videos, Shorts, embeds, and youtu.be links. Any YouTube URL format is supported.",
  },
  {
    icon: Clock,
    title: "No Watermarks",
    description:
      "Download the exact thumbnail YouTube stores — original quality, no modifications, no watermarks added.",
  },
];

const faqs = [
  {
    q: "How do I download a YouTube thumbnail?",
    a: "Simply paste the YouTube video URL into our tool and click 'Get Thumbnails'. You'll see all available sizes — click Download on your preferred size.",
  },
  {
    q: "What thumbnail sizes are available?",
    a: "YouTube stores thumbnails in 5 sizes: Max Resolution (1280×720), Standard (640×480), High Quality (480×360), Medium Quality (320×180), and Default (120×90).",
  },
  {
    q: "Is this really free? No hidden costs?",
    a: "Yes! The NeamX Thumbnail Downloader is and will always be 100% free. No signup, no limits, no watermarks. Download as many thumbnails as you need.",
  },
  {
    q: "Can I download thumbnails from YouTube Shorts?",
    a: "Absolutely. Our tool supports all YouTube URL formats including regular videos, Shorts, embedded videos, and youtu.be short links.",
  },
  {
    q: "What is the best thumbnail size for YouTube?",
    a: "YouTube recommends 1280×720 pixels (16:9 aspect ratio). This is the 'Max Resolution' option. Always use the highest quality available for research and reference.",
  },
  {
    q: "Why would I download YouTube thumbnails?",
    a: "Creators download thumbnails for competitive analysis, design inspiration, A/B testing research, creating reaction videos, and studying what makes top thumbnails get clicks.",
  },
  {
    q: "Does it work with private videos?",
    a: "Our tool works with public and unlisted videos. Private videos are restricted by YouTube and cannot be accessed by any external tool.",
  },
  {
    q: "Can I create my own thumbnails with NeamX?",
    a: "Yes! After researching competitor thumbnails, use our AI Thumbnail Generator to create stunning, original thumbnails with just a video title. Powered by advanced AI.",
  },
];

const sizes = [
  { label: "Max Resolution", size: "1280×720", tag: "HD" },
  { label: "Standard", size: "640×480", tag: "SD" },
  { label: "High Quality", size: "480×360", tag: "" },
  { label: "Medium Quality", size: "320×180", tag: "" },
  { label: "Default", size: "120×90", tag: "" },
];

// ─── FAQ ─────────────────────────────────────────────────────────────────────────

function FaqItem({ q, a }: { q: string; a: string }) {
  const [open, setOpen] = React.useState(false);
  return (
    <div className="border border-white/10 rounded-2xl overflow-hidden hover:border-pink-500/30 transition-colors">
      <button
        onClick={() => setOpen(!open)}
        className="w-full flex items-center justify-between p-6 text-left cursor-pointer"
      >
        <h3 className="text-lg font-semibold text-white pr-4">{q}</h3>
        <ChevronDown
          className={`w-5 h-5 text-gray-400 shrink-0 transition-transform duration-300 ${
            open ? "rotate-180" : ""
          }`}
        />
      </button>
      <div
        className={`overflow-hidden transition-all duration-300 ${
          open ? "max-h-96 pb-6" : "max-h-0"
        }`}
      >
        <p className="text-gray-400 leading-relaxed px-6">{a}</p>
      </div>
    </div>
  );
}

// ─── Component ───────────────────────────────────────────────────────────────────

export default function ThumbnailDownloaderLanding() {
  const heroRef = useRef(null);
  const { scrollYProgress } = useScroll({
    target: heroRef,
    offset: ["start start", "end start"],
  });
  const heroOpacity = useTransform(scrollYProgress, [0, 0.5], [1, 0]);
  const heroScale = useTransform(scrollYProgress, [0, 0.5], [1, 0.95]);

  return (
    <div className="bg-black text-white selection:bg-pink-500/30 font-sans overflow-x-hidden">
      <Header />

      {/* ─── HERO ─── */}
      <section
        ref={heroRef}
        className="relative flex flex-col items-center justify-center pt-44 md:pt-52 pb-24 overflow-hidden"
      >
        <div className="absolute top-1/3 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[900px] h-[600px] bg-pink-600/15 rounded-full blur-[140px] pointer-events-none" />
        <div className="absolute bottom-0 left-1/2 -translate-x-1/2 w-[600px] h-[400px] bg-rose-600/10 rounded-full blur-[100px] pointer-events-none" />
        <div className="absolute top-0 left-0 w-full h-full bg-[linear-gradient(to_right,#80808012_1px,transparent_1px),linear-gradient(to_bottom,#80808012_1px,transparent_1px)] bg-[size:24px_24px] [mask-image:radial-gradient(ellipse_60%_50%_at_50%_0%,#000_70%,transparent_100%)] pointer-events-none" />

        <motion.div
          style={{ opacity: heroOpacity, scale: heroScale }}
          className="container mx-auto px-4 text-center z-10"
        >
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-pink-500/10 border border-pink-500/30 text-sm font-bold text-pink-400 mb-8 backdrop-blur-sm shadow-[0_0_20px_-5px_rgba(236,72,153,0.3)]"
          >
            <Download className="w-4 h-4 text-pink-300" />
            <span>Free YouTube Thumbnail Downloader</span>
          </motion.div>

          <motion.h1
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2, duration: 0.6 }}
            className="text-5xl sm:text-6xl md:text-8xl font-bold tracking-tighter mb-6 leading-[0.95]"
          >
            Download Any <br />
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-pink-400 via-rose-400 to-red-500">
              YouTube Thumbnail
            </span>
          </motion.h1>

          <motion.p
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.35 }}
            className="text-lg sm:text-xl md:text-2xl text-gray-400 max-w-2xl mx-auto mb-4 leading-relaxed font-light"
          >
            Get any video&apos;s thumbnail in full HD quality. 5 sizes available
            — completely free, no signup needed.
          </motion.p>

          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.45 }}
            className="flex flex-wrap items-center justify-center gap-3 mb-10"
          >
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-500/10 border border-emerald-500/20 text-xs font-semibold text-emerald-400">
              <Zap className="w-3 h-3" /> Instant
            </span>
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-pink-500/10 border border-pink-500/20 text-xs font-semibold text-pink-400">
              <ImageIcon className="w-3 h-3" /> HD Quality
            </span>
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-blue-500/10 border border-blue-500/20 text-xs font-semibold text-blue-400">
              <Shield className="w-3 h-3" /> No Signup
            </span>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.55 }}
            className="flex flex-col sm:flex-row items-center justify-center gap-4 mb-16"
          >
            <Link href="/thumbnail-downloader">
              <button className="group relative px-8 py-4 bg-white text-black rounded-full font-bold text-lg hover:scale-105 transition-transform duration-200 flex items-center gap-2 shadow-[0_0_40px_-10px_rgba(255,255,255,0.3)] cursor-pointer">
                Download Thumbnails — Free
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
              <CheckCircle2 className="w-4 h-4 text-green-500" /> 100% Free
            </span>
            <span className="flex items-center gap-1.5">
              <CheckCircle2 className="w-4 h-4 text-green-500" /> No
              Watermarks
            </span>
            <span className="flex items-center gap-1.5">
              <CheckCircle2 className="w-4 h-4 text-green-500" /> 5 HD Sizes
            </span>
            <span className="flex items-center gap-1.5">
              <Star className="w-4 h-4 text-yellow-500 fill-yellow-500" />{" "}
              Trusted by 550K+ creators
            </span>
          </motion.div>
        </motion.div>
      </section>

      {/* ─── AVAILABLE SIZES ─── */}
      <section className="py-16 bg-zinc-950 border-y border-white/5">
        <div className="container mx-auto px-4">
          <div className="text-center mb-10">
            <h2 className="text-3xl md:text-4xl font-bold tracking-tight mb-3">
              Download in{" "}
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-pink-400 to-rose-500">
                5 Sizes
              </span>
            </h2>
            <p className="text-gray-400 max-w-xl mx-auto">
              Every YouTube video stores thumbnails in multiple resolutions. Get
              exactly the size you need.
            </p>
          </div>
          <div className="flex flex-wrap justify-center gap-3 max-w-2xl mx-auto">
            {sizes.map((s) => (
              <div
                key={s.label}
                className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-zinc-900/70 border border-white/5 hover:border-pink-500/20 transition-colors"
              >
                <ImageIcon className="w-4 h-4 text-pink-400" />
                <span className="text-sm font-medium text-white">
                  {s.label}
                </span>
                <span className="text-xs text-gray-500">{s.size}</span>
                {s.tag && (
                  <span className="text-[9px] font-bold uppercase tracking-wider px-1.5 py-0.5 rounded bg-pink-500/10 text-pink-400 border border-pink-500/20">
                    {s.tag}
                  </span>
                )}
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ─── HOW IT WORKS ─── */}
      <section
        id="how-it-works"
        className="py-24 md:py-32 bg-black"
      >
        <div className="container mx-auto px-4">
          <div className="text-center mb-20">
            <h2 className="text-4xl md:text-5xl font-bold tracking-tight mb-4">
              How to{" "}
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-pink-400 to-rose-500">
                Download Thumbnails
              </span>
            </h2>
            <p className="text-lg text-gray-400 max-w-xl mx-auto">
              Three simple steps. Takes less than 10 seconds.
            </p>
          </div>

          <div className="relative max-w-3xl mx-auto">
            <div className="absolute left-6 md:left-1/2 top-0 bottom-0 w-px bg-gradient-to-b from-pink-500/40 via-rose-500/30 to-transparent md:-translate-x-px" />

            {steps.map((item, i) => {
              const isEven = i % 2 === 0;
              return (
                <motion.div
                  key={i}
                  initial={{ opacity: 0, x: isEven ? -30 : 30 }}
                  whileInView={{ opacity: 1, x: 0 }}
                  viewport={{ once: true, margin: "-50px" }}
                  transition={{ delay: i * 0.15, duration: 0.5 }}
                  className={`relative flex items-start gap-6 mb-16 last:mb-0 md:gap-0 ${
                    isEven ? "md:flex-row" : "md:flex-row-reverse"
                  }`}
                >
                  <div className="absolute left-6 md:left-1/2 -translate-x-1/2 z-10">
                    <div
                      className={`w-12 h-12 rounded-full bg-gradient-to-br ${item.color} flex items-center justify-center shadow-lg shadow-pink-900/30 ring-4 ring-black`}
                    >
                      <item.icon className="w-5 h-5 text-white" />
                    </div>
                  </div>

                  <div
                    className={`ml-16 md:ml-0 md:w-[calc(50%-40px)] ${
                      isEven
                        ? "md:pr-0 md:text-right"
                        : "md:pl-0 md:text-left"
                    }`}
                  >
                    <div className="relative p-6 rounded-2xl bg-zinc-900/70 border border-white/5 hover:border-pink-500/20 transition-all duration-300 group backdrop-blur-sm">
                      <div
                        className={`hidden md:block absolute top-4 w-3 h-3 bg-zinc-900/70 border border-white/5 rotate-45 ${
                          isEven
                            ? "right-[-7px] border-l-0 border-b-0"
                            : "left-[-7px] border-r-0 border-t-0"
                        }`}
                      />
                      <span
                        className={`inline-block text-5xl font-black text-transparent bg-clip-text bg-gradient-to-br ${item.color} opacity-30 mb-2 leading-none`}
                      >
                        {item.step}
                      </span>
                      <h3 className="text-xl font-bold text-white mb-2">
                        {item.title}
                      </h3>
                      <p className="text-gray-400 text-sm leading-relaxed">
                        {item.description}
                      </p>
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
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[700px] h-[500px] bg-pink-600/5 rounded-full blur-[120px] pointer-events-none" />

        <div className="container mx-auto px-4 relative z-10">
          <div className="text-center mb-16">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
            >
              <span className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-pink-500/10 border border-pink-500/20 text-xs font-bold text-pink-400 mb-6 uppercase tracking-widest">
                <Download className="w-3 h-3" /> Why NeamX
              </span>
              <h2 className="text-4xl md:text-5xl font-bold tracking-tight mb-4">
                The Easiest Thumbnail <br className="hidden md:block" />
                <span className="text-transparent bg-clip-text bg-gradient-to-r from-pink-400 to-rose-500">
                  Downloader
                </span>
              </h2>
              <p className="text-lg text-gray-400 max-w-2xl mx-auto">
                No ads, no popups, no BS. Just paste a URL and download your
                thumbnail in HD.
              </p>
            </motion.div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5 max-w-5xl mx-auto">
            {benefits.map((b, i) => {
              const gradients = [
                "from-pink-500 to-rose-600",
                "from-blue-500 to-cyan-500",
                "from-emerald-500 to-green-500",
                "from-orange-500 to-amber-500",
                "from-purple-500 to-violet-500",
                "from-indigo-500 to-blue-500",
              ];
              const grad = gradients[i % gradients.length];

              return (
                <motion.article
                  key={i}
                  initial={{ opacity: 0, y: 25 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, margin: "-30px" }}
                  transition={{ delay: i * 0.1, duration: 0.4 }}
                  className="relative group"
                >
                  <div
                    className={`absolute -inset-px rounded-2xl bg-gradient-to-br ${grad} opacity-0 group-hover:opacity-10 transition-opacity duration-500 blur-sm`}
                  />
                  <div className="relative h-full p-6 rounded-2xl bg-zinc-900/70 border border-white/5 group-hover:border-white/15 transition-all duration-300 backdrop-blur-sm overflow-hidden">
                    <div
                      className={`absolute top-0 left-0 right-0 h-px bg-gradient-to-r ${grad} opacity-40 group-hover:opacity-80 transition-opacity duration-300`}
                    />
                    <div
                      className="w-12 h-12 rounded-xl flex items-center justify-center mb-5 group-hover:scale-110 group-hover:shadow-lg transition-all duration-300"
                      style={{
                        background:
                          "linear-gradient(135deg, rgba(236,72,153,0.15), rgba(244,63,94,0.15))",
                      }}
                    >
                      <b.icon className="w-5 h-5 text-pink-400 group-hover:text-white transition-colors duration-300" />
                    </div>
                    <h3 className="text-lg font-bold text-white mb-2 group-hover:text-pink-100 transition-colors">
                      {b.title}
                    </h3>
                    <p className="text-gray-400 text-sm leading-relaxed">
                      {b.description}
                    </p>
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
              Why You Need a YouTube Thumbnail Downloader
            </h2>
            <p className="text-gray-400 leading-relaxed mb-6">
              Your YouTube thumbnail is the single most important factor in
              whether someone clicks on your video. Before you design your next
              thumbnail, you should study what&apos;s already working in your
              niche. A{" "}
              <strong className="text-white">
                YouTube thumbnail downloader
              </strong>{" "}
              lets you save competitor thumbnails for research, inspiration, and
              A/B testing ideas.
            </p>
            <p className="text-gray-400 leading-relaxed mb-6">
              Top creators like MrBeast, MKBHD, and Ali Abdaal spend hours
              perfecting their thumbnails. By downloading and studying their
              work, you can reverse-engineer the exact patterns that generate
              millions of clicks: color schemes, text placement, facial
              expressions, and composition techniques.
            </p>

            <h3 className="text-2xl font-bold text-white mt-10 mb-4">
              How to Use Downloaded Thumbnails Effectively
            </h3>
            <ul className="space-y-3 mb-8">
              {[
                "Create a swipe file — save the top 50 thumbnails in your niche for design inspiration",
                "Analyze patterns — note common colors, text sizes, and facial expressions that get clicks",
                "A/B test ideas — use competitor layouts as starting points for your own designs",
                "Study CTR optimization — compare titles with their thumbnails to understand packaging",
                "Use our AI Thumbnail Generator to create improved versions inspired by your research",
              ].map((item, i) => (
                <li
                  key={i}
                  className="flex items-start gap-3 text-gray-400"
                >
                  <CheckCircle2 className="w-5 h-5 text-pink-400 mt-0.5 shrink-0" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>

            <h3 className="text-2xl font-bold text-white mt-10 mb-4">
              From Research to Creation
            </h3>
            <p className="text-gray-400 leading-relaxed mb-6">
              Downloading thumbnails is just the first step. Once you&apos;ve
              studied what works, use NeamX&apos;s{" "}
              <Link
                href="/thumbnail"
                className="text-pink-400 hover:text-pink-300 underline underline-offset-2"
              >
                AI Thumbnail Generator
              </Link>{" "}
              to create your own stunning, click-worthy thumbnails in seconds.
              Or analyze any thumbnail with our{" "}
              <Link
                href="/thumbnail-virality"
                className="text-pink-400 hover:text-pink-300 underline underline-offset-2"
              >
                Virality Score tool
              </Link>{" "}
              to see exactly what makes it work.
            </p>
          </article>
        </div>
      </section>

      {/* ─── CTA ─── */}
      <section className="py-24 md:py-32 relative overflow-hidden">
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[400px] bg-pink-600/15 rounded-full blur-[120px] pointer-events-none" />
        <div className="container mx-auto px-4 text-center relative z-10">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
          >
            <h2 className="text-4xl md:text-6xl font-bold tracking-tight mb-6">
              Stop Screenshotting.
              <br />
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-pink-400 to-rose-500">
                Start Downloading in HD.
              </span>
            </h2>
            <p className="text-xl text-gray-400 max-w-xl mx-auto mb-10">
              Join creators who research smarter. Download YouTube thumbnails
              instantly — free forever.
            </p>
            <Link href="/thumbnail-downloader">
              <button className="group px-10 py-5 bg-white text-black rounded-full font-bold text-lg hover:scale-105 transition-transform flex items-center gap-3 mx-auto shadow-[0_0_50px_-10px_rgba(255,255,255,0.4)] cursor-pointer">
                Download Thumbnails — Free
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
              Everything about downloading YouTube thumbnails.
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
