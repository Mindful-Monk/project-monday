'use client'

import React, { useRef, useState, useEffect } from 'react'
import Link from 'next/link'
import Image from 'next/image'
import { motion, useScroll, useTransform, useInView } from 'framer-motion'
import {
  ArrowRight,
  Sparkles,
  Search,
  TrendingUp,
  Zap,
  BarChart3,
  Target,
  Copy,
  CheckCircle2,
  Star,
  ChevronDown,
  Tag,
  Globe,
  Layers,
  Radio,
  BrainCircuit,
  Flame,
  Video,
  Clock,
  Crown,
  Lightbulb,
  Check,
  X,
  Quote,
  Users,
  Hash,
} from 'lucide-react'

// Youtube removed from lucide-react v1 — inline SVG
const Youtube = ({ className }: { className?: string }) => (
  <svg viewBox="0 0 24 24" fill="currentColor" className={className}>
    <path d="M22.54 6.42a2.78 2.78 0 0 0-1.95-1.96C18.88 4 12 4 12 4s-6.88 0-8.59.46a2.78 2.78 0 0 0-1.95 1.96A29 29 0 0 0 1 12a29 29 0 0 0 .46 5.58A2.78 2.78 0 0 0 3.41 19.6C5.12 20 12 20 12 20s6.88 0 8.59-.46a2.78 2.78 0 0 0 1.95-1.95A29 29 0 0 0 23 12a29 29 0 0 0-.46-5.58z" />
    <polygon points="9.75 15.02 15.5 12 9.75 8.98 9.75 15.02" fill="white" />
  </svg>
)
import Header from '@/components/Header'
import Footer from '@/components/Footer'

// ═══════════════════════════════════════════
// Data
// ═══════════════════════════════════════════

const steps = [
  {
    step: '01',
    title: 'Enter Your Video Topic',
    description: 'Type your YouTube video title or niche. Our AI instantly connects to real-time YouTube data.',
    icon: Search,
    color: 'from-purple-500 to-violet-600',
  },
  {
    step: '02',
    title: 'AI Scans Real-Time Trends',
    description: 'Our AI crawls live YouTube search trends, autocomplete data, and top-ranking competitor tags — right now, not cached data.',
    icon: BarChart3,
    color: 'from-blue-500 to-cyan-500',
  },
  {
    step: '03',
    title: 'Get Viral Keywords + Unique Metrics',
    description: 'Receive a ranked list with exclusive data: Opportunity Score, Estimated CTR and Trends.',
    icon: TrendingUp,
    color: 'from-emerald-500 to-green-500',
  },
  {
    step: '04',
    title: 'Copy & Go Viral',
    description: 'One-click copy into your YouTube tags. Watch your views explode.',
    icon: Copy,
    color: 'from-orange-500 to-amber-500',
  },
]

const benefits = [
  {
    icon: Zap,
    title: 'Instant Results',
    description: 'Generate keyword lists in under 3 seconds. Real-time analysis, zero setup.',
  },
  {
    icon: Target,
    title: 'Built for YouTube',
    description: 'Not generic web SEO — every keyword is optimized for YouTube\'s search and discovery algorithm.',
  },
  {
    icon: TrendingUp,
    title: 'Trending Right Now',
    description: 'Our AI detects what\'s trending on YouTube right now so you can ride the wave before anyone else.',
  },
  {
    icon: Layers,
    title: 'Long-Tail Keywords',
    description: 'Find niche, high-intent phrases with low competition — the secret to ranking fast on YouTube.',
  },
  {
    icon: Globe,
    title: 'Multi-Language',
    description: 'Generate keywords in 10+ languages. Tap into global YouTube audiences effortlessly.',
  },
  {
    icon: Tag,
    title: 'Smart Tag Suggestions',
    description: 'AI-curated tags that maximize reach across YouTube search, suggested videos, and browse.',
  },
]

const uniqueFeatures = [
  {
    icon: Flame,
    title: 'Viral Potential Score',
    description: 'Know exactly which keywords have the highest chance of going viral before you create content.',
    color: 'from-orange-500 to-amber-500',
  },
  {
    icon: Video,
    title: 'YouTube Intent Score',
    description: 'See how strongly searchers prefer VIDEO results vs. text — ensuring your content format matches demand.',
    color: 'from-blue-500 to-cyan-500',
  },
  {
    icon: Clock,
    title: 'Best Video Length',
    description: 'Get AI-recommended video durations for each keyword, based on what performs best.',
    color: 'from-emerald-500 to-green-500',
  },
  {
    icon: Lightbulb,
    title: 'AI-Suggested Titles',
    description: 'Receive a ready-to-use, click-worthy YouTube title for every keyword — no brainstorming needed.',
    color: 'from-purple-500 to-violet-600',
  },
  {
    icon: Hash,
    title: 'Related Tags',
    description: 'Get 3-5 related tags per keyword, pre-optimized for YouTube\'s tag system.',
    color: 'from-pink-500 to-rose-500',
  },
  {
    icon: Crown,
    title: 'AI Strategy Insights',
    description: 'Personalized recommendations based on YOUR results — not generic tips everyone else gives.',
    color: 'from-amber-500 to-yellow-500',
  },
]

const comparisonFeatures = [
  { feature: 'YouTube-Specific Keywords', neamx: true, tubebuddy: true, vidiq: true, keywordsEverywhere: false },
  { feature: 'Real-Time YouTube Data', neamx: true, tubebuddy: false, vidiq: true, keywordsEverywhere: false },
  // { feature: 'Viral Potential Score', neamx: true, tubebuddy: false, vidiq: false, keywordsEverywhere: false },
  // { feature: 'YouTube Intent Score', neamx: true, tubebuddy: false, vidiq: false, keywordsEverywhere: false },
  // { feature: 'AI-Suggested Video Titles', neamx: true, tubebuddy: false, vidiq: false, keywordsEverywhere: false },
  // { feature: 'Best Video Length Suggestion', neamx: true, tubebuddy: false, vidiq: false, keywordsEverywhere: false },
  // { feature: 'Related Tags per Keyword', neamx: true, tubebuddy: true, vidiq: true, keywordsEverywhere: false },
  // { feature: 'AI Strategy Recommendations', neamx: true, tubebuddy: false, vidiq: true, keywordsEverywhere: false },
  // { feature: 'Content Type Suggestions', neamx: true, tubebuddy: false, vidiq: false, keywordsEverywhere: false },
  { feature: 'Search Volume Estimates', neamx: true, tubebuddy: true, vidiq: true, keywordsEverywhere: true },
  { feature: 'Competition Analysis', neamx: true, tubebuddy: true, vidiq: true, keywordsEverywhere: true },
  { feature: 'Trend Indicator', neamx: true, tubebuddy: true, vidiq: true, keywordsEverywhere: false },
  { feature: 'CSV Export', neamx: true, tubebuddy: true, vidiq: true, keywordsEverywhere: false },
  { feature: 'Free Tier Available', neamx: true, tubebuddy: true, vidiq: true, keywordsEverywhere: false },
  { feature: 'No Browser Extension Required', neamx: true, tubebuddy: false, vidiq: false, keywordsEverywhere: false },
]

const testimonials = [
  {
    name: 'Alex Rivera',
    channel: 'TechPulse',
    niche: 'Tech Reviews',
    quote: 'The Opportunity Score is a game-changer. I went from 500 views to 50K by targeting keywords NeamX scored above 80. No other tool makes it this easy to spot winners.',
    avatar: '/testimonials/avatar1.webp',
    rating: 5,
  },
  {
    name: 'Priya Sharma',
    channel: 'CookWithPriya',
    niche: 'Cooking',
    quote: 'I love filtering by low competition keywords — it instantly shows me what I can actually rank for. My channel grew 300% in 3 months just by being smarter with keyword choices.',
    avatar: '/testimonials/avatar2.webp',
    rating: 5,
  },
  {
    name: 'Marcus Johnson',
    channel: 'FitLife Marcus',
    niche: 'Fitness',
    quote: 'The difficulty and competition metrics helped me understand why some of my videos weren\'t ranking. Now I balance volume with difficulty and every video performs better.',
    avatar: '/testimonials/avatar3.webp',
    rating: 5,
  },
  {
    name: 'Sophie Chen',
    channel: 'LearnWithSophie',
    niche: 'Education',
    quote: 'Best keyword tool I\'ve used. The AI insights for each keyword are personalized and actually useful — it tells you exactly why a keyword is worth targeting.',
    avatar: '/testimonials/avatar4.webp',
    rating: 5,
  },
  {
    name: 'Jordan Clarke',
    channel: 'GameVault',
    niche: 'Gaming',
    quote: 'Spotting rising trend keywords before they peak has been my secret weapon. NeamX flags them early so I can publish first. My last video hit 200K views.',
    avatar: '/testimonials/avatar5.webp',
    rating: 5,
  },
  {
    name: 'Emily Torres',
    channel: 'TravelEmily',
    niche: 'Travel Vlog',
    quote: 'The CSV export saves me so much time — I generate 30 keywords, export, and plan my whole month in one sitting. Plus the search volume data is surprisingly accurate.',
    avatar: '/testimonials/avatar6.webp',
    rating: 5,
  },
]

const useCases = [
  {
    niche: 'Gaming Creators',
    description: 'Find trending game titles, discover untapped gameplay niches, and catch viral gaming moments before they peak.',
    keywords: ['minecraft survival tips', 'fortnite season review', 'indie game hidden gems'],
    color: 'from-purple-500 to-violet-600',
    emoji: '🎮',
  },
  {
    niche: 'Education Channels',
    description: 'Target high-intent educational queries where viewers actively want video explanations instead of text.',
    keywords: ['how to solve quadratic equations', 'python for beginners', 'study tips for exams'],
    color: 'from-blue-500 to-cyan-500',
    emoji: '📚',
  },
  {
    niche: 'Vloggers & Lifestyle',
    description: 'Discover trending lifestyle topics, seasonal content ideas, and viral challenge keywords.',
    keywords: ['morning routine productive', 'budget travel hacks', 'minimalist home tour'],
    color: 'from-emerald-500 to-green-500',
    emoji: '📷',
  },
  {
    niche: 'Tech Reviewers',
    description: 'Stay ahead of product launches, compare trending devices, and find review keywords with buying intent.',
    keywords: ['iphone vs samsung comparison', 'best budget laptop 2026', 'honest gadget review'],
    color: 'from-orange-500 to-amber-500',
    emoji: '💻',
  },
]

const faqs = [
  {
    q: 'What is an AI Keyword Generator?',
    a: 'An AI Keyword Generator uses artificial intelligence to analyze search trends, competition, and relevance to suggest the best keywords for your YouTube videos. It helps creators find high-volume, low-competition keywords that boost discoverability and views.',
  },
  {
    q: "Is NeamX's keyword generator free?",
    a: "Yes! NeamX offers a free AI Keyword Generator that lets you discover trending YouTube keywords without any payment required.",
  },
  {
    q: 'How does the AI Keyword Generator work?',
    a: "Simply enter your video title or topic, and our AI analyzes YouTube search trends, autocomplete suggestions, and competitor data to generate optimized keyword lists ranked by Opportunity Score, search volume, and difficulty.",
  },
  {
    q: 'Can I use this for YouTube SEO?',
    a: "Absolutely. The keywords generated are specifically optimized for YouTube's search algorithm. Using them in your title, description, and tags helps your videos rank higher in YouTube search results and suggested videos.",
  },
  {
    q: 'How many keywords can I generate?',
    a: 'You can generate either 10 or 30 keywords per search. Free users can generate keywords multiple times, and premium plans offer unlimited access with full metrics.',
  },
  {
    q: 'What makes NeamX different from other keyword tools?',
    a: 'NeamX is built specifically for YouTube creators — not generic SEO. Our AI provides metrics like Opportunity Score, trend indicators, keyword difficulty, competition level, and per-keyword AI insights that help you understand exactly why a keyword is worth targeting. Plus, you can filter by high opportunity, rising trends, or low competition instantly.',
  },
  // New SEO-targeted FAQs
  {
    q: 'How do I find trending keywords on YouTube?',
    a: 'The best way to find trending YouTube keywords is to use a real-time keyword tool like NeamX. Our AI scans live YouTube search trends and autocomplete data to surface keywords that are gaining momentum right now. Look for keywords marked as "Rising" or "Explosive" in the trend indicator — these are actively growing in search volume and give you a first-mover advantage.',
  },
  {
    q: 'What are the best free YouTube keyword tools?',
    a: "The top free YouTube keyword tools include NeamX (AI-powered with Opportunity Score and trend detection), YouTube's built-in Search Autocomplete, and Google Trends. NeamX stands out because it provides YouTube-specific data including search volume, competition analysis, difficulty scores, trend indicators, and per-keyword AI insights — all for free.",
  },
  {
    q: 'How many tags should I use on YouTube?',
    a: 'YouTube allows up to 500 characters for tags. Best practice is to use 5-8 highly relevant tags rather than stuffing dozens of loosely related ones. Start with your primary keyword as the first tag, then add long-tail variations and related terms. NeamX helps you identify the best keywords to use as tags by showing you which ones have the highest opportunity scores.',
  },
  {
    q: 'What is YouTube keyword difficulty?',
    a: 'YouTube keyword difficulty (KD) measures how hard it is to rank for a specific search term. It ranges from 0-100, where higher numbers mean more competition. Factors include the number of existing videos, their engagement levels, and channel authority. For new channels, target keywords with difficulty below 40 for the best ranking chances.',
  },
  {
    q: 'How to use keywords to get more YouTube views?',
    a: 'To maximize views with keywords: (1) Use your primary keyword in the first 60 characters of your title, (2) Include it naturally in the first 2 sentences of your description, (3) Add it as your first tag, (4) Say the keyword in the first 30 seconds of your video for automatic captions, and (5) Use related keywords throughout your description. NeamX helps you find the best keywords by ranking them with an Opportunity Score that balances volume, difficulty, and competition.',
  },
  {
    q: 'What are long-tail keywords for YouTube?',
    a: 'Long-tail keywords are specific, multi-word search phrases like "how to edit videos on iPhone for beginners" instead of just "video editing." They have lower search volume but much less competition and higher viewer intent. Long-tail keywords are especially powerful for smaller channels because they\'re easier to rank for and attract viewers who are specifically looking for your type of content.',
  },
]

// ═══════════════════════════════════════════
// Components
// ═══════════════════════════════════════════

function FaqItem({ q, a }: { q: string; a: string }) {
  const [open, setOpen] = useState(false)
  return (
    <div className="border border-white/10 rounded-2xl overflow-hidden hover:border-purple-500/30 transition-colors">
      <button
        onClick={() => setOpen(!open)}
        className="w-full flex items-center justify-between p-6 text-left cursor-pointer"
      >
        <h3 className="text-lg font-semibold text-white pr-4">{q}</h3>
        <ChevronDown
          className={`w-5 h-5 text-gray-400 shrink-0 transition-transform duration-300 ${open ? 'rotate-180' : ''}`}
        />
      </button>
      <div
        className={`overflow-hidden transition-all duration-300 ${open ? 'max-h-[500px] pb-6' : 'max-h-0'}`}
      >
        <p className="text-gray-400 leading-relaxed px-6">{a}</p>
      </div>
    </div>
  )
}

// Animated Counter
function AnimatedCounter({ target, suffix = '', prefix = '' }: { target: number; suffix?: string; prefix?: string }) {
  const [count, setCount] = useState(0)
  const ref = useRef(null)
  const isInView = useInView(ref, { once: true })

  useEffect(() => {
    if (!isInView) return
    const duration = 2000
    const steps = 60
    const increment = target / steps
    let current = 0
    const timer = setInterval(() => {
      current += increment
      if (current >= target) {
        setCount(target)
        clearInterval(timer)
      } else {
        setCount(Math.floor(current))
      }
    }, duration / steps)
    return () => clearInterval(timer)
  }, [isInView, target])

  return <span ref={ref}>{prefix}{count.toLocaleString()}{suffix}</span>
}

// ═══════════════════════════════════════════
// Main Component
// ═══════════════════════════════════════════

export default function KeywordGeneratorLanding() {
  const heroRef = useRef(null)
  const { scrollYProgress } = useScroll({
    target: heroRef,
    offset: ['start start', 'end start'],
  })
  const heroOpacity = useTransform(scrollYProgress, [0, 0.5], [1, 0])
  const heroScale = useTransform(scrollYProgress, [0, 0.5], [1, 0.95])

  return (
    <div className="bg-black text-white selection:bg-purple-500/30 font-sans overflow-x-hidden">
      <Header />

      {/* ─── HERO SECTION ─── */}
      <section
        ref={heroRef}
        className="relative flex flex-col items-center justify-center pt-44 md:pt-52 pb-24 overflow-hidden"
      >
        {/* Background */}
        <div className="absolute top-1/3 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[900px] h-[600px] bg-purple-600/15 rounded-full blur-[140px] pointer-events-none" />
        <div className="absolute bottom-0 left-1/2 -translate-x-1/2 w-[600px] h-[400px] bg-blue-600/10 rounded-full blur-[100px] pointer-events-none" />
        <div className="absolute top-0 left-0 w-full h-full bg-[linear-gradient(to_right,#80808012_1px,transparent_1px),linear-gradient(to_bottom,#80808012_1px,transparent_1px)] bg-[size:24px_24px] [mask-image:radial-gradient(ellipse_60%_50%_at_50%_0%,#000_70%,transparent_100%)] pointer-events-none" />

        <motion.div style={{ opacity: heroOpacity, scale: heroScale }} className="container mx-auto px-4 text-center z-10">
          {/* Badge */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-red-500/10 border border-red-500/20 text-sm font-bold text-red-400 mb-8 backdrop-blur-sm"
          >
            <Youtube className="w-4 h-4" />
            <span>The #1 Free YouTube Keyword Tool</span>
          </motion.div>

          {/* H1 */}
          <motion.h1
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2, duration: 0.6 }}
            className="text-5xl sm:text-6xl md:text-8xl font-bold tracking-tighter mb-6 leading-[0.95]"
          >
            YouTube Keyword <br />
            <span className="text-transparent bg-clip-text bg-linear-to-r from-purple-400 via-violet-400 to-blue-500">
              Generator
            </span>
          </motion.h1>

          <motion.p
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.35 }}
            className="text-lg sm:text-xl md:text-2xl text-gray-400 max-w-2xl mx-auto mb-4 leading-relaxed font-light"
          >
            Powered by AI + real-time YouTube data. Find the most trending, high-ranking keywords with exclusive metrics like <strong className="text-purple-300">Trends</strong> and <strong className="text-blue-300">Opportunity Score</strong>.
          </motion.p>

          {/* Pills */}
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.45 }}
            className="flex flex-wrap items-center justify-center gap-3 mb-10"
          >
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-blue-500/10 border border-blue-500/20 text-xs font-semibold text-blue-400">
              <Radio className="w-3 h-3" /> Real-Time Data
            </span>
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-purple-500/10 border border-purple-500/20 text-xs font-semibold text-purple-400">
              <BrainCircuit className="w-3 h-3" /> AI-Powered Research
            </span>
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-orange-500/10 border border-orange-500/20 text-xs font-semibold text-orange-400">
              <Flame className="w-3 h-3" /> Viral Potential Scoring
            </span>
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-500/10 border border-emerald-500/20 text-xs font-semibold text-emerald-400">
              <Lightbulb className="w-3 h-3" /> AI-Suggested Tips
            </span>
          </motion.div>

          {/* CTA */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.55 }}
            className="flex flex-col sm:flex-row items-center justify-center gap-4 mb-16"
          >
            <Link href="/dashboard/keyword-generator">
              <button className="group relative px-8 py-4 bg-white text-black rounded-full font-bold text-lg hover:scale-105 transition-transform duration-200 flex items-center gap-2 shadow-[0_0_40px_-10px_rgba(255,255,255,0.3)] cursor-pointer">
                Find Viral Keywords — Free
                <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
              </button>
            </Link>
            <a href="#how-it-works">
              <button className="px-8 py-4 bg-zinc-900 border border-zinc-800 text-gray-300 rounded-full font-medium text-lg hover:bg-zinc-800 hover:text-white transition-colors cursor-pointer">
                How It Works
              </button>
            </a>
          </motion.div>

          {/* Trust bar */}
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
              <CheckCircle2 className="w-4 h-4 text-green-500" /> No Credit Card Required
            </span>
            <span className="flex items-center gap-1.5">
              <CheckCircle2 className="w-4 h-4 text-green-500" /> Real-Time YouTube Data
            </span>
            <span className="flex items-center gap-1.5">
              <Star className="w-4 h-4 text-yellow-500 fill-yellow-500" /> Trusted by 550K+ creators
            </span>
          </motion.div>
        </motion.div>
      </section>

      {/* ─── VIDEO DEMO ─── */}
      <section className="py-8 md:py-8 relative">
        <div className="container mx-auto px-4 max-w-6xl">
          <motion.div
            initial={{ opacity: 0, y: 40 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="relative group"
          >
            <div className="absolute -inset-1 bg-linear-to-r from-purple-600/20 via-blue-600/20 to-purple-600/20 rounded-3xl blur-xl opacity-50 group-hover:opacity-80 transition-opacity duration-500" />
            <div className="relative overflow-hidden rounded-2xl bg-zinc-900 border border-white/5 p-2">
              <video
                autoPlay
                muted
                loop
                playsInline
                className="w-full rounded-xl"
                aria-label="NeamX AI Keyword Generator demo showing keyword research in action"
              >
                <source src="/demoVdo/keywordgeneratordemo.mp4" type="video/mp4" />
              </video>
            </div>
          </motion.div>
        </div>
      </section>

      {/* ─── SOCIAL PROOF / STATS ─── */}
      <section className="py-20 md:py-24 relative">
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[800px] h-[400px] bg-purple-600/5 rounded-full blur-[120px] pointer-events-none" />
        <div className="container mx-auto px-4 relative z-10">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-6 max-w-4xl mx-auto">
            {[
              { value: 550, suffix: 'K+', label: 'Creators Trust Us', icon: Users },
              { value: 100, suffix: 'K+', label: 'Keywords Generated', icon: Hash },
              { value: 4.8, suffix: '★', label: 'Average Rating', icon: Star },
              { value: 10, suffix: '+', label: 'Languages Supported', icon: Globe },
            ].map((stat, i) => (
              <motion.div
                key={i}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.1 }}
                className="text-center"
              >
                <div className="inline-flex p-3 rounded-2xl bg-zinc-900/50 border border-white/5 mb-3">
                  <stat.icon className="w-6 h-6 text-purple-400" />
                </div>
                <p className="text-3xl md:text-4xl font-bold text-white mb-1">
                  <AnimatedCounter target={stat.value} suffix={stat.suffix} />
                </p>
                <p className="text-sm text-gray-500">{stat.label}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* ─── UNIQUE FEATURES (What Makes NeamX Different) ─── */}
      {/* <section className="py-24 md:py-32 bg-zinc-950 border-y border-white/5">
        <div className="container mx-auto px-4">
          <div className="text-center mb-16">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
            >
              <span className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-amber-500/10 border border-amber-500/20 text-xs font-bold text-amber-400 mb-6 uppercase tracking-widest">
                <Crown className="w-3 h-3" /> Exclusive Features
              </span>
              <h2 className="text-4xl md:text-5xl font-bold tracking-tight mb-4">
                Metrics <span className="text-transparent bg-clip-text bg-linear-to-r from-amber-400 to-orange-500">No Other Tool</span> Provides
              </h2>
              <p className="text-lg text-gray-400 max-w-2xl mx-auto">
                NeamX goes beyond basic keyword data. Our AI analyzes 12+ unique signals to give you actionable metrics that competitors simply don&apos;t offer.
              </p>
            </motion.div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5 max-w-5xl mx-auto">
            {uniqueFeatures.map((f, i) => (
              <motion.div
                key={i}
                initial={{ opacity: 0, y: 25 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: "-30px" }}
                transition={{ delay: i * 0.08, duration: 0.4 }}
                className="relative group"
              >
                <div className={`absolute -inset-px rounded-2xl bg-linear-to-br ${f.color} opacity-0 group-hover:opacity-10 transition-opacity duration-500 blur-sm`} />
                <div className="relative h-full p-6 rounded-2xl bg-zinc-900/70 border border-white/5 group-hover:border-white/15 transition-all duration-300 backdrop-blur-sm overflow-hidden">
                  <div className={`absolute top-0 left-0 right-0 h-px bg-linear-to-r ${f.color} opacity-40 group-hover:opacity-80 transition-opacity duration-300`} />
                  <div className={`w-12 h-12 rounded-xl bg-linear-to-br ${f.color} flex items-center justify-center mb-5 group-hover:scale-110 group-hover:shadow-lg transition-all duration-300`}
                    style={{ background: `linear-gradient(135deg, rgba(139,92,246,0.15), rgba(59,130,246,0.15))` }}
                  >
                    <f.icon className="w-5 h-5 text-purple-400 group-hover:text-white transition-colors duration-300" />
                  </div>
                  <h3 className="text-lg font-bold text-white mb-2 group-hover:text-purple-100 transition-colors">{f.title}</h3>
                  <p className="text-gray-400 text-sm leading-relaxed">{f.description}</p>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </section> */}

      {/* ─── HOW IT WORKS ─── */}
      <section id="how-it-works" className="py-24 md:py-32">
        <div className="container mx-auto px-4">
          <div className="text-center mb-20">
            <h2 className="text-4xl md:text-5xl font-bold tracking-tight mb-4">
              How Our AI Finds <span className="text-transparent bg-clip-text bg-linear-to-r from-purple-400 to-blue-500">Viral Keywords</span>
            </h2>
            <p className="text-lg text-gray-400 max-w-xl mx-auto">
              Real-time YouTube data + powerful AI = the most trending, high-ranking keywords for your videos.
            </p>
          </div>

          {/* Vertical Timeline */}
          <div className="relative max-w-3xl mx-auto">
            <div className="absolute left-6 md:left-1/2 top-0 bottom-0 w-px bg-linear-to-b from-purple-500/40 via-blue-500/30 to-transparent md:-translate-x-px" />

            {steps.map((item, i) => {
              const isEven = i % 2 === 0;
              return (
                <motion.div
                  key={i}
                  initial={{ opacity: 0, x: isEven ? -30 : 30 }}
                  whileInView={{ opacity: 1, x: 0 }}
                  viewport={{ once: true, margin: "-50px" }}
                  transition={{ delay: i * 0.15, duration: 0.5 }}
                  className={`relative flex items-start gap-6 mb-16 last:mb-0 md:gap-0 ${isEven ? 'md:flex-row' : 'md:flex-row-reverse'
                    }`}
                >
                  <div className="absolute left-6 md:left-1/2 -translate-x-1/2 z-10">
                    <div className={`w-12 h-12 rounded-full bg-linear-to-br ${item.color} flex items-center justify-center shadow-lg shadow-purple-900/30 ring-4 ring-black`}>
                      <item.icon className="w-5 h-5 text-white" />
                    </div>
                  </div>

                  <div className={`ml-16 md:ml-0 md:w-[calc(50%-40px)] ${isEven ? 'md:pr-0 md:text-right' : 'md:pl-0 md:text-left'}`}>
                    <div className="relative p-6 rounded-2xl bg-zinc-900/70 border border-white/5 hover:border-purple-500/20 transition-all duration-300 group backdrop-blur-sm">
                      <div className={`hidden md:block absolute top-4 w-3 h-3 bg-zinc-900/70 border border-white/5 rotate-45 ${isEven
                        ? 'right-[-7px] border-l-0 border-b-0'
                        : 'left-[-7px] border-r-0 border-t-0'
                        }`} />
                      <span className={`inline-block text-5xl font-black text-transparent bg-clip-text bg-linear-to-br ${item.color} opacity-30 mb-2 leading-none`}>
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

      {/* ─── COMPARISON TABLE ─── */}
      <section className="py-24 md:py-32 bg-zinc-950 border-y border-white/5">
        <div className="container mx-auto px-4">
          <div className="text-center mb-16">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
            >
              <span className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-purple-500/10 border border-purple-500/20 text-xs font-bold text-purple-400 mb-6 uppercase tracking-widest">
                <BarChart3 className="w-3 h-3" /> Honest Comparison
              </span>
              <h2 className="text-4xl md:text-5xl font-bold tracking-tight mb-4">
                NeamX vs. <span className="text-transparent bg-clip-text bg-linear-to-r from-purple-400 to-blue-500">The Competition</span>
              </h2>
              <p className="text-lg text-gray-400 max-w-2xl mx-auto">
                See why creators are switching to NeamX. We offer more unique metrics for free than competitors charge for.
              </p>
            </motion.div>
          </div>

          <motion.div
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="max-w-5xl mx-auto overflow-x-auto"
          >
            <table className="w-full border-collapse">
              <thead>
                <tr>
                  <th className="text-left px-6 py-4 text-sm font-bold text-zinc-400">Feature</th>
                  <th className="px-6 py-4 text-center">
                    <div className="flex flex-col items-center gap-1">
                      <span className="text-sm font-bold text-transparent bg-clip-text bg-linear-to-r from-purple-400 to-blue-500">NeamX</span>
                      <span className="text-[10px] font-bold text-emerald-400 bg-emerald-500/10 px-2 py-0.5 rounded-full border border-emerald-500/20">FREE</span>
                    </div>
                  </th>
                  <th className="px-6 py-4 text-center text-sm font-bold text-zinc-400">TubeBuddy</th>
                  <th className="px-6 py-4 text-center text-sm font-bold text-zinc-400">VidIQ</th>
                  <th className="px-6 py-4 text-center text-sm font-bold text-zinc-400 hidden sm:table-cell">Keywords Everywhere</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/5">
                {comparisonFeatures.map((row, i) => (
                  <tr key={i} className="hover:bg-white/[0.02] transition-colors">
                    <td className="px-6 py-3.5 text-sm text-zinc-300 font-medium">{row.feature}</td>
                    <td className="px-6 py-3.5 text-center">
                      {row.neamx ? (
                        <div className="inline-flex p-1 rounded-full bg-emerald-500/10">
                          <Check className="w-4 h-4 text-emerald-400" />
                        </div>
                      ) : (
                        <div className="inline-flex p-1 rounded-full bg-zinc-800">
                          <X className="w-4 h-4 text-zinc-600" />
                        </div>
                      )}
                    </td>
                    <td className="px-6 py-3.5 text-center">
                      {row.tubebuddy ? <Check className="w-4 h-4 text-zinc-500 mx-auto" /> : <X className="w-4 h-4 text-zinc-700 mx-auto" />}
                    </td>
                    <td className="px-6 py-3.5 text-center">
                      {row.vidiq ? <Check className="w-4 h-4 text-zinc-500 mx-auto" /> : <X className="w-4 h-4 text-zinc-700 mx-auto" />}
                    </td>
                    <td className="px-6 py-3.5 text-center hidden sm:table-cell">
                      {row.keywordsEverywhere ? <Check className="w-4 h-4 text-zinc-500 mx-auto" /> : <X className="w-4 h-4 text-zinc-700 mx-auto" />}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-center mt-10"
          >
            <Link href="/dashboard/keyword-generator">
              <button className="group px-8 py-4 bg-white text-black rounded-full font-bold text-base hover:scale-105 transition-transform flex items-center gap-2 mx-auto cursor-pointer">
                Try NeamX Free
                <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
              </button>
            </Link>
          </motion.div>
        </div>
      </section>

      {/* ─── BENEFITS ─── */}
      <section className="py-24 md:py-32 relative overflow-hidden">
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[700px] h-[500px] bg-purple-600/5 rounded-full blur-[120px] pointer-events-none" />

        <div className="container mx-auto px-4 relative z-10">
          <div className="text-center mb-16">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
            >
              <span className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-purple-500/10 border border-purple-500/20 text-xs font-bold text-purple-400 mb-6 uppercase tracking-widest">
                <Sparkles className="w-3 h-3" /> Why NeamX
              </span>
              <h2 className="text-4xl md:text-5xl font-bold tracking-tight mb-4">
                The Best YouTube Keyword <br className="hidden md:block" />
                <span className="text-transparent bg-clip-text bg-linear-to-r from-purple-400 to-blue-500">Research Tool</span>
              </h2>
              <p className="text-lg text-gray-400 max-w-2xl mx-auto">
                Real-time AI that understands YouTube&apos;s search algorithm. Over 550,000 creators trust NeamX to find trending, high-ranking keywords that make their content go viral.
              </p>
            </motion.div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5 max-w-5xl mx-auto">
            {benefits.map((b, i) => {
              const gradients = [
                'from-purple-500 to-violet-600',
                'from-blue-500 to-cyan-500',
                'from-emerald-500 to-green-500',
                'from-orange-500 to-amber-500',
                'from-pink-500 to-rose-500',
                'from-indigo-500 to-blue-500',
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
                  <div className={`absolute -inset-px rounded-2xl bg-linear-to-br ${grad} opacity-0 group-hover:opacity-10 transition-opacity duration-500 blur-sm`} />
                  <div className="relative h-full p-6 rounded-2xl bg-zinc-900/70 border border-white/5 group-hover:border-white/15 transition-all duration-300 backdrop-blur-sm overflow-hidden">
                    <div className={`absolute top-0 left-0 right-0 h-px bg-linear-to-r ${grad} opacity-40 group-hover:opacity-80 transition-opacity duration-300`} />
                    <div className={`w-12 h-12 rounded-xl bg-linear-to-br ${grad} bg-opacity-10 flex items-center justify-center mb-5 group-hover:scale-110 group-hover:shadow-lg transition-all duration-300`}
                      style={{ background: `linear-gradient(135deg, rgba(139,92,246,0.15), rgba(59,130,246,0.15))` }}
                    >
                      <b.icon className="w-5 h-5 text-purple-400 group-hover:text-white transition-colors duration-300" />
                    </div>
                    <h3 className="text-lg font-bold text-white mb-2 group-hover:text-purple-100 transition-colors">{b.title}</h3>
                    <p className="text-gray-400 text-sm leading-relaxed">{b.description}</p>
                  </div>
                </motion.article>
              );
            })}
          </div>
        </div>
      </section>

      {/* ─── USE CASES ─── */}
      <section className="py-24 md:py-32 bg-zinc-950 border-y border-white/5">
        <div className="container mx-auto px-4">
          <div className="text-center mb-16">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
            >
              <span className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-blue-500/10 border border-blue-500/20 text-xs font-bold text-blue-400 mb-6 uppercase tracking-widest">
                <Target className="w-3 h-3" /> For Every Niche
              </span>
              <h2 className="text-4xl md:text-5xl font-bold tracking-tight mb-4">
                Built for <span className="text-transparent bg-clip-text bg-linear-to-r from-blue-400 to-cyan-500">Every Creator</span>
              </h2>
              <p className="text-lg text-gray-400 max-w-2xl mx-auto">
                Whether you&apos;re a gaming streamer, educator, tech reviewer, or vlogger — find the perfect keywords for your niche.
              </p>
            </motion.div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-5 max-w-4xl mx-auto">
            {useCases.map((uc, i) => (
              <motion.div
                key={i}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.1 }}
                className="relative group"
              >
                <div className={`absolute -inset-px rounded-2xl bg-linear-to-br ${uc.color} opacity-0 group-hover:opacity-10 transition-opacity duration-500 blur-sm`} />
                <div className="relative p-6 rounded-2xl bg-zinc-900/70 border border-white/5 group-hover:border-white/15 transition-all duration-300">
                  <div className="flex items-center gap-3 mb-3">
                    <span className="text-2xl">{uc.emoji}</span>
                    <h3 className="text-lg font-bold text-white">{uc.niche}</h3>
                  </div>
                  <p className="text-sm text-gray-400 leading-relaxed mb-4">{uc.description}</p>
                  <div className="flex flex-wrap gap-2">
                    {uc.keywords.map((kw, ki) => (
                      <span key={ki} className="px-3 py-1 text-xs font-medium bg-white/5 text-zinc-300 rounded-lg border border-white/5">
                        {kw}
                      </span>
                    ))}
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* ─── TESTIMONIALS ─── */}
      <section className="py-24 md:py-32 relative overflow-hidden">
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[800px] h-[500px] bg-purple-600/5 rounded-full blur-[120px] pointer-events-none" />
        <div className="container mx-auto px-4 relative z-10">
          <div className="text-center mb-16">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
            >
              <span className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-500/10 border border-emerald-500/20 text-xs font-bold text-emerald-400 mb-6 uppercase tracking-widest">
                <Star className="w-3 h-3" /> Creator Reviews
              </span>
              <h2 className="text-4xl md:text-5xl font-bold tracking-tight mb-4">
                Loved by <span className="text-transparent bg-clip-text bg-linear-to-r from-emerald-400 to-green-500">550K+ Creators</span>
              </h2>
              <p className="text-lg text-gray-400 max-w-2xl mx-auto">
                See how creators across every niche use NeamX to grow their channels faster.
              </p>
            </motion.div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5 max-w-6xl mx-auto">
            {testimonials.map((t, i) => (
              <motion.div
                key={i}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.08 }}
                className="p-6 rounded-2xl bg-zinc-900/70 border border-white/5 hover:border-white/10 transition-all"
              >
                {/* Stars */}
                <div className="flex gap-1 mb-4">
                  {Array.from({ length: t.rating }).map((_, si) => (
                    <Star key={si} className="w-4 h-4 text-amber-400 fill-amber-400" />
                  ))}
                </div>

                {/* Quote */}
                <p className="text-sm text-gray-300 leading-relaxed mb-5">
                  &quot;{t.quote}&quot;
                </p>

                {/* Author */}
                <div className="flex items-center gap-3">
                  <Image
                    src={t.avatar}
                    alt={t.name}
                    width={40}
                    height={40}
                    className="w-10 h-10 rounded-full object-cover"
                  />
                  <div>
                    <p className="text-sm font-semibold text-white">{t.name}</p>
                    <p className="text-xs text-zinc-500">{t.channel} • {t.niche}</p>
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* ─── SEO CONTENT SECTION ─── */}
      <section className="py-24 bg-zinc-950 border-y border-white/5">
        <div className="container mx-auto px-4 max-w-4xl">
          <article className="prose prose-invert prose-lg max-w-none">
            <h2 className="text-3xl md:text-4xl font-bold tracking-tight mb-6 text-white">
              The Ultimate YouTube Keyword Research Tool
            </h2>
            <p className="text-gray-400 leading-relaxed mb-6">
              Finding the right keywords is the difference between a video that gets 100 views and one that gets 100,000.
              NeamX&apos;s <strong className="text-white">AI Keyword Generator</strong> takes the guesswork out of YouTube SEO
              by analyzing real-time search data, trending topics, and competitor strategies to deliver the most effective
              keywords for your content.
            </p>
            <p className="text-gray-400 leading-relaxed mb-6">
              Unlike generic SEO tools that focus on Google search, our <strong className="text-white">YouTube keyword generator</strong> is
              purpose-built for video content. We analyze YouTube&apos;s unique algorithm signals — watch time correlation,
              engagement patterns, and suggested video placement — to surface keywords that actually drive views on the platform.
            </p>

            <h3 className="text-2xl font-bold text-white mt-10 mb-4">
              How to Find YouTube Keywords in 2026
            </h3>
            <p className="text-gray-400 leading-relaxed mb-4">
              YouTube keyword research has evolved dramatically. In 2026, the most effective strategy combines AI-powered tools
              with real-time trend analysis. Here&apos;s how modern creators find winning keywords:
            </p>
            <ul className="space-y-3 mb-8">
              {[
                'Start with a broad topic and let AI generate specific, rankable long-tail variations',
                'Look for keywords with high YouTube Intent Score (70%+) to ensure viewers want VIDEO content',
                'Prioritize keywords marked as "Rising" or "Explosive" to catch trends before they peak',
                'Check the Viral Potential Score to identify keywords with maximum shareability',
                'Use AI-suggested titles to optimize your video packaging for higher CTR',
                'Balance search volume with keyword difficulty — the sweet spot is high volume, low difficulty',
              ].map((item, i) => (
                <li key={i} className="flex items-start gap-3 text-gray-400">
                  <CheckCircle2 className="w-5 h-5 text-purple-400 mt-0.5 shrink-0" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>

            <h3 className="text-2xl font-bold text-white mt-10 mb-4">
              YouTube Keyword Research: Complete Beginner&apos;s Guide
            </h3>
            <p className="text-gray-400 leading-relaxed mb-6">
              <strong className="text-white">Keyword research</strong> is the foundation of YouTube SEO. It&apos;s the process of discovering what
              your target audience is searching for, then creating content that matches those queries. Without proper keyword research,
              even the best content gets buried under millions of competing videos.
            </p>
            <p className="text-gray-400 leading-relaxed mb-6">
              YouTube is the world&apos;s second-largest search engine. Every minute, over 500 hours of video are uploaded.
              Standing out requires more than great content — it requires strategic keyword optimization. Here&apos;s how
              the right keywords transform your channel:
            </p>
            <ul className="space-y-3 mb-8">
              {[
                'Higher search rankings — appear in YouTube search results for terms people actually search',
                'More suggested video placements — YouTube surfaces your content alongside popular videos',
                'Better click-through rates — keyword-optimized titles attract more clicks from search results',
                'Faster channel growth — compound effect of ranking for multiple keywords over time',
                'International reach — discover trending keywords in different languages and markets',
              ].map((item, i) => (
                <li key={i} className="flex items-start gap-3 text-gray-400">
                  <CheckCircle2 className="w-5 h-5 text-purple-400 mt-0.5 shrink-0" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>

            <h3 className="text-2xl font-bold text-white mt-10 mb-4">
              Long-Tail vs. Short-Tail YouTube Keywords
            </h3>
            <p className="text-gray-400 leading-relaxed mb-6">
              Understanding the difference between long-tail and short-tail keywords is crucial for YouTube success.
              <strong className="text-white"> Short-tail keywords</strong> like &quot;gaming&quot; or &quot;cooking&quot; have massive search volume
              but extreme competition — making them nearly impossible for new channels to rank for.
            </p>
            <p className="text-gray-400 leading-relaxed mb-6">
              <strong className="text-white">Long-tail keywords</strong> like &quot;easy one-pot pasta recipes for college students&quot; have
              lower search volume but dramatically less competition, higher viewer intent, and better conversion rates.
              NeamX&apos;s AI Keyword Generator automatically identifies the best long-tail opportunities in your niche,
              providing you with high-value keywords that smaller channels can actually rank for.
            </p>

            <h3 className="text-2xl font-bold text-white mt-10 mb-4">
              Free vs. Premium Keyword Generation
            </h3>
            <p className="text-gray-400 leading-relaxed mb-6">
              Our free tier gives you limited daily free keyword generations — perfect for new creators. Premium plans add
              unlimited generations, advanced analytics, and priority access to new features. Pair it with NeamX&apos;s{' '}
              <Link href="/ai-thumbnail-generator" className="text-purple-400 hover:text-purple-300 underline underline-offset-2">
                AI Thumbnail Generator
              </Link>{' '}
              and{' '}
              <Link href="/ai-youtube-title-generator" className="text-purple-400 hover:text-purple-300 underline underline-offset-2">
                AI Title Generator
              </Link>{' '}
              for the complete YouTube growth stack.
            </p>
          </article>
        </div>
      </section>

      {/* ─── CTA BANNER ─── */}
      <section className="py-24 md:py-32 relative overflow-hidden">
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[400px] bg-purple-600/15 rounded-full blur-[120px] pointer-events-none" />

        <div className="container mx-auto px-4 text-center relative z-10">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
          >
            <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-purple-500/10 border border-purple-500/20 text-sm font-bold text-purple-400 mb-8">
              <Youtube className="w-4 h-4" />
              <span>Trusted by 500,000+ YouTube Creators</span>
            </div>
            <h2 className="text-4xl md:text-6xl font-bold tracking-tight mb-6">
              Stop Guessing Keywords.<br />
              <span className="text-transparent bg-clip-text bg-linear-to-r from-purple-400 to-blue-500">
                Start Ranking.
              </span>
            </h2>
            <p className="text-xl text-gray-400 max-w-xl mx-auto mb-10">
              Join half a million creators who use NeamX to find viral keywords and grow faster.
            </p>
            <Link href="/dashboard/keyword-generator">
              <button className="group px-10 py-5 bg-white text-black rounded-full font-bold text-lg hover:scale-105 transition-transform flex items-center gap-3 mx-auto shadow-[0_0_50px_-10px_rgba(255,255,255,0.4)] cursor-pointer">
                Generate Keywords — It&apos;s Free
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
              Everything you need to know about NeamX&apos;s AI Keyword Generator.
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
  )
}
