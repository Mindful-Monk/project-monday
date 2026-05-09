'use client'

import React, { useRef } from 'react'
import Link from 'next/link'
import Image from 'next/image'
import { motion, useScroll, useTransform } from 'framer-motion'
import {
  ArrowRight,
  Sparkles,
  Type,
  TrendingUp,
  Zap,
  Target,
  Copy,
  CheckCircle2,
  Star,
  ChevronDown,
  Wand2,
  Rocket,
  Radio,
  BrainCircuit,
  Flame,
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

const steps = [
  {
    step: '01',
    title: 'Enter Your Video Topic',
    description: 'Describe what your video is about. A simple sentence or rough topic idea is all it takes.',
    icon: Type,
    color: 'from-purple-500 to-violet-600',
  },
  {
    step: '02',
    title: 'AI Optimizes Your Titles',
    description: 'Our AI analyzes thousands of viral videos to generate up to 15 compelling, click-worthy titles with CTR predictions.',
    icon: BrainCircuit,
    color: 'from-blue-500 to-cyan-500',
  },
  {
    step: '03',
    title: 'Copy & Skyrocket CTR',
    description: 'Pick the best title, copy it with one click, and watch your Click-Through Rate (CTR) and views explode.',
    icon: Copy,
    color: 'from-emerald-500 to-green-500',
  },
]

const benefits = [
  {
    icon: Zap,
    title: 'Instant Brainstorming',
    description: 'Never stare at a blank screen again. Get up to 15 viral title ideas in seconds.',
  },
  {
    icon: Target,
    title: 'Optimized for CTR',
    description: 'Titles engineered to create curiosity gaps and trigger clicks. Boost your Click-Through Rate instantly.',
  },
  {
    icon: TrendingUp,
    title: 'CTR Predictions',
    description: 'Each title comes with a predicted CTR level and viral score so you can pick the best performer.',
  },
  {
    icon: Sparkles,
    title: 'Advanced AI Engine',
    description: 'Uses advanced reasoning AI that understands context and human psychology better than basic tools.',
  },
  {
    icon: Rocket,
    title: 'Beat the Algorithm',
    description: 'YouTube rewards videos that get clicked. A better title is the #1 way to get the algorithm to push your content.',
  },
  {
    icon: CheckCircle2,
    title: 'Perfect Length',
    description: 'Every generated title is optimized to fit within YouTube\'s character limits without getting cut off on mobile.',
  },
]

const faqs = [
  {
    q: 'What is an AI YouTube Title Generator?',
    a: 'An AI YouTube Title Generator uses advanced language models to brainstorm and craft catchy, clickable titles for your videos. It helps you overcome writer\'s block and generates hooks proven to increase Click-Through Rates (CTR).',
  },
  {
    q: "Is the NeamX title generator free?",
    a: "Yes! You can use our AI Title Generator for free to come up with amazing ideas for your next YouTube upload without needing an account.",
  },
  {
    q: 'Why are titles so important on YouTube?',
    a: "Your title and thumbnail are the only two things a viewer sees before deciding to click. A great video with a boring title won't get views. The algorithm heavily relies on Click-Through Rate (CTR) to recommend your content to millions.",
  },
  {
    q: 'What metrics do I get with each title?',
    a: "Each generated title comes with a predicted CTR level (High, Medium, Low), a viral score out of 100, and a character count check to ensure it fits YouTube's display limits.",
  },
  {
    q: 'Is it better to use clickbait titles?',
    a: 'Clickbait isn\'t bad if your video delivers on the promise! Our "Clickbait" style generates titles with extreme curiosity gaps without lying to the viewer, which is the perfect balance for rapid channel growth.',
  },
  {
    q: 'How does it compare to ChatGPT?',
    a: 'NeamX uses a custom-prompted AI engine specifically tuned for YouTube packaging. It automatically enforces character limits, structural formulas, and tone matching without you needing to write a complex prompt every single time.',
  },
]

function FaqItem({ q, a }: { q: string; a: string }) {
  const [open, setOpen] = React.useState(false)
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
        className={`overflow-hidden transition-all duration-300 ${open ? 'max-h-96 pb-6' : 'max-h-0'}`}
      >
        <p className="text-gray-400 leading-relaxed px-6">{a}</p>
      </div>
    </div>
  )
}

export default function TitleGeneratorLanding() {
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
            className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-purple-500/10 border border-purple-500/30 text-sm font-bold text-purple-400 mb-8 backdrop-blur-sm shadow-[0_0_20px_-5px_rgba(168,85,247,0.3)]"
          >
            <Sparkles className="w-4 h-4 text-purple-300" />
            <span>AI YouTube Title Optimizer</span>
          </motion.div>

          {/* H1 */}
          <motion.h1
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2, duration: 0.6 }}
            className="text-5xl sm:text-6xl md:text-8xl font-bold tracking-tighter mb-6 leading-[0.95]"
          >
            Generate Viral <br />
            <span className="text-transparent bg-clip-text bg-linear-to-r from-purple-400 via-violet-400 to-blue-500">
              YouTube Titles
            </span>
          </motion.h1>

          <motion.p
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.35 }}
            className="text-lg sm:text-xl md:text-2xl text-gray-400 max-w-2xl mx-auto mb-4 leading-relaxed font-light"
          >
            Never stare at a blank screen again. Brainstorm catchy, click-worthy titles in seconds and boost your Click-Through Rate.
          </motion.p>

          {/* AI + Real-time pill strip */}
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.45 }}
            className="flex flex-wrap items-center justify-center gap-3 mb-10"
          >
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-blue-500/10 border border-blue-500/20 text-xs font-semibold text-blue-400">
              <Zap className="w-3 h-3" /> CTR Optimized
            </span>
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-purple-500/10 border border-purple-500/20 text-xs font-semibold text-purple-400">
              <BrainCircuit className="w-3 h-3" /> AI Powered
            </span>
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-500/10 border border-emerald-500/20 text-xs font-semibold text-emerald-400">
              <TrendingUp className="w-3 h-3" /> Maximize CTR
            </span>
          </motion.div>

          {/* CTA */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.55 }}
            className="flex flex-col sm:flex-row items-center justify-center gap-4 mb-16"
          >
            <Link href="/dashboard/youtube-title-generator">
              <button className="group relative px-8 py-4 bg-white text-black rounded-full font-bold text-lg hover:scale-105 transition-transform duration-200 flex items-center gap-2 shadow-[0_0_40px_-10px_rgba(255,255,255,0.3)] cursor-pointer">
                Generate Titles — Free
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
              <CheckCircle2 className="w-4 h-4 text-green-500" /> Instant Results
            </span>
            <span className="flex items-center gap-1.5">
              <Star className="w-4 h-4 text-yellow-500 fill-yellow-500" /> Trusted by 550K+ creators
            </span>
          </motion.div>
        </motion.div>
      </section>

      {/* ─── HOW IT WORKS ─── */}
      <section id="how-it-works" className="py-24 md:py-32 bg-zinc-950 border-y border-white/5">
        <div className="container mx-auto px-4">
          <div className="text-center mb-20">
            <h2 className="text-4xl md:text-5xl font-bold tracking-tight mb-4">
              How Our AI Crafts <span className="text-transparent bg-clip-text bg-linear-to-r from-purple-400 to-blue-500">Viral Titles</span>
            </h2>
            <p className="text-lg text-gray-400 max-w-xl mx-auto">
              From a rough idea to multiple click-worthy hooks in four simple steps.
            </p>
          </div>

          {/* Vertical Timeline */}
          <div className="relative max-w-3xl mx-auto">
            {/* Center line */}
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
                  {/* Dot on timeline */}
                  <div className="absolute left-6 md:left-1/2 -translate-x-1/2 z-10">
                    <div className={`w-12 h-12 rounded-full bg-linear-to-br ${item.color} flex items-center justify-center shadow-lg shadow-purple-900/30 ring-4 ring-zinc-950`}>
                      <item.icon className="w-5 h-5 text-white" />
                    </div>
                  </div>

                  {/* Content card */}
                  <div className={`ml-16 md:ml-0 md:w-[calc(50%-40px)] ${isEven ? 'md:pr-0 md:text-right' : 'md:pl-0 md:text-left'}`}>
                    <div className="relative p-6 rounded-2xl bg-zinc-900/70 border border-white/5 hover:border-purple-500/20 transition-all duration-300 group backdrop-blur-sm">
                      {/* Arrow pointing to timeline */}
                      <div className={`hidden md:block absolute top-4 w-3 h-3 bg-zinc-900/70 border border-white/5 rotate-45 ${isEven
                        ? 'right-[-7px] border-l-0 border-b-0'
                        : 'left-[-7px] border-r-0 border-t-0'
                        }`} />

                      {/* Step number */}
                      <span className={`inline-block text-5xl font-black text-transparent bg-clip-text bg-linear-to-br ${item.color} opacity-30 mb-2 leading-none`}>
                        {item.step}
                      </span>

                      <h3 className="text-xl font-bold text-white mb-2">{item.title}</h3>
                      <p className="text-gray-400 text-sm leading-relaxed">{item.description}</p>
                    </div>
                  </div>

                  {/* Spacer for opposite side */}
                  <div className="hidden md:block md:w-[calc(50%-40px)]" />
                </motion.div>
              );
            })}
          </div>
        </div>
      </section>

      {/* ─── BENEFITS ─── */}
      <section className="py-24 md:py-32 relative overflow-hidden">
        {/* Subtle background glow */}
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
                The Best YouTube Title <br className="hidden md:block" />
                <span className="text-transparent bg-clip-text bg-linear-to-r from-purple-400 to-blue-500">Brainstorming Tool</span>
              </h2>
              <p className="text-lg text-gray-400 max-w-2xl mx-auto">
                Tired of writer's block? Use AI to generate irresistible titles that demand to be clicked. Engineered for high CTR and maximum views.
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
                  {/* Hover glow */}
                  <div className={`absolute -inset-px rounded-2xl bg-linear-to-br ${grad} opacity-0 group-hover:opacity-10 transition-opacity duration-500 blur-sm`} />

                  <div className="relative h-full p-6 rounded-2xl bg-zinc-900/70 border border-white/5 group-hover:border-white/15 transition-all duration-300 backdrop-blur-sm overflow-hidden">
                    {/* Gradient top accent */}
                    <div className={`absolute top-0 left-0 right-0 h-px bg-linear-to-r ${grad} opacity-40 group-hover:opacity-80 transition-opacity duration-300`} />

                    {/* Icon */}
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

          {/* Bottom CTA */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-center mt-14"
          >
            <Link href="/dashboard/video-title-generator">
              <button className="group px-8 py-4 bg-zinc-900 border border-white/10 text-white rounded-full font-semibold text-base hover:bg-zinc-800 hover:border-purple-500/30 transition-all duration-300 flex items-center gap-2 mx-auto cursor-pointer">
                Try It Free — No Signup Needed
                <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
              </button>
            </Link>
          </motion.div>
        </div>
      </section>

      {/* ─── SEO CONTENT SECTION ─── */}
      <section className="py-24 bg-zinc-950 border-y border-white/5">
        <div className="container mx-auto px-4 max-w-4xl">
          <article className="prose prose-invert prose-lg max-w-none">
            <h2 className="text-3xl md:text-4xl font-bold tracking-tight mb-6 text-white">
              Why You Need a YouTube Title Generator
            </h2>
            <p className="text-gray-400 leading-relaxed mb-6">
              You just spent 20 hours filming and editing a masterpiece. Don't let it fail because of a weak title.
              The harsh truth on YouTube is that packaging (Title + Thumbnail) matters just as much as the content itself.
              Our <strong className="text-white">AI Title Generator</strong> is designed to solve the blank page syndrome
              and instantly give you dozens of high-converting hooks.
            </p>
            <p className="text-gray-400 leading-relaxed mb-6">
              Unlike generic AI chatbots that output boring, robotic sentences, our <strong className="text-white">YouTube title creator</strong> is
              prompted specifically to follow the exact formulas used by the top 1% of creators. From extreme curiosity gaps
              to heavy SEO-optimized terms, we tailor the output to maximize your Click-Through Rate.
            </p>

            <h3 className="text-2xl font-bold text-white mt-10 mb-4">
              How Great Titles Hack the Algorithm
            </h3>
            <p className="text-gray-400 leading-relaxed mb-4">
              The YouTube algorithm wants one thing: to keep people clicking and watching. Here is how using an AI Title Generator
              directly impacts your channel growth:
            </p>
            <ul className="space-y-3 mb-8">
              {[
                'The Curiosity Gap — Generate titles that make it impossible NOT to click',
                'A/B Testing — Quickly generate completely different angles to test against each other',
                'Pattern Interruption — Use numbers, brackets, and active voice to stand out in the feed',
                'Emotional Triggers — Connect with the viewer\'s desire, fear, or curiosity instantly',
                'Saved Time — Spend more time creating content and zero time stressing over the upload screen',
              ].map((item, i) => (
                <li key={i} className="flex items-start gap-3 text-gray-400">
                  <CheckCircle2 className="w-5 h-5 text-purple-400 mt-0.5 shrink-0" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>

            <h3 className="text-2xl font-bold text-white mt-10 mb-4">
              Pairing Titles with Stunning Thumbnails
            </h3>
            <p className="text-gray-400 leading-relaxed mb-6">
              A title is only half of the equation. To get the highest CTR possible, your title needs to work flawlessly
              with your thumbnail. A good rule of thumb: do not repeat your exact title text in the thumbnail. Let them complement each other.
              Once you've generated the perfect title, head over to NeamX&apos;s{' '}
              <Link href="/ai-thumbnail-generator" className="text-purple-400 hover:text-purple-300 underline underline-offset-2">
                AI Thumbnail Generator
              </Link>{' '}
              to design the full package.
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
              <span>Free to use • No card required</span>
            </div>
            <h2 className="text-4xl md:text-6xl font-bold tracking-tight mb-6">
              Stop Guessing Titles.<br />
              <span className="text-transparent bg-clip-text bg-linear-to-r from-purple-400 to-blue-500">
                Start Getting Clicks.
              </span>
            </h2>
            <p className="text-xl text-gray-400 max-w-xl mx-auto mb-10">
              Join half a million creators who use NeamX to package their videos effectively.
            </p>
            <Link href="/dashboard/youtube-title-generator">
              <button className="group px-10 py-5 bg-white text-black rounded-full font-bold text-lg hover:scale-105 transition-transform flex items-center gap-3 mx-auto shadow-[0_0_50px_-10px_rgba(255,255,255,0.4)] cursor-pointer">
                Write Viral Titles — Now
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
              Everything you need to know about NeamX&apos;s AI Title Generator.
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
