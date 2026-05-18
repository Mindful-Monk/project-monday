import React from 'react';
import { Metadata } from "next";
import {
  Zap, TrendingUp, Globe,
  ArrowRight, Mail, CheckCircle2,
  Heart, Target, Users
} from 'lucide-react';
import Footer from '@/components/Footer';
import Header from '@/components/Header';
import Link from 'next/link';

export const metadata: Metadata = {
  title: "About NeamX — AI Thumbnail Generator for YouTube",
  description: "NeamX is an AI thumbnail generator built specifically for YouTube creators. Generate click-worthy thumbnails in 60 seconds. No design skills needed.",
  keywords: [
    "ai thumbnail maker",
    "youtube thumbnail generator",
    "ai thumbnail generator",
    "youtube thumbnail maker",
    "thumbnail generator for youtube",
  ],
};

const structuredData = {
  '@context': 'https://schema.org',
  '@type': 'SoftwareApplication',
  name: 'NeamX',
  applicationCategory: 'DesignApplication',
  operatingSystem: 'Web',
  offers: {
    '@type': 'Offer',
    price: '9',
    priceCurrency: 'USD',
  },
  description: 'AI thumbnail generator built specifically for YouTube creators.',
};

const stats = [
  {
    label: 'Creator Signups',
    value: '550K+',
    icon: Users,
    accent: true,
  },
  {
    label: 'Thumbnails Generated',
    value: '40K+',
    icon: Zap,
    accent: false,
  },
  {
    label: 'Countries',
    value: '20+',
    icon: Globe,
    accent: false,
  },
  {
    label: 'Generation Time',
    value: '60s',
    icon: TrendingUp,
    accent: true,
  },
];

const values = [
  {
    title: "YouTube-first, always",
    desc: "Every feature is built for one platform. Not general image generation. Not social media suites. YouTube thumbnails — done right.",
    icon: Target,
  },
  {
    title: "Speed over complexity",
    desc: "Type a title, get a thumbnail in 60 seconds. No tutorials, no design software, no wasted hours before you publish.",
    icon: Zap,
  },
  {
    title: "Creators over aesthetics",
    desc: "We optimize for CTR and real human attention — not generic AI outputs that look the same as every other channel.",
    icon: Heart,
  },
  {
    title: "Honest and improving",
    desc: "We're not the biggest tool. We're the most focused one. Every update makes thumbnails more click-worthy for YouTube specifically.",
    icon: CheckCircle2,
  },
];

const timeline = [
  {
    period: "2024 · The Problem",
    title: "Great content, bad thumbnails.",
    body: "Creators were spending hours on videos, then losing clicks because the thumbnail didn't land. Canva was too slow. ChatGPT didn't understand YouTube formatting. Nothing was built for this specific job.",
    accent: true,
  },
  {
    period: "2025 · The Launch",
    title: "NeamX V1 goes live.",
    body: "The first version launched — a focused AI thumbnail generator trained on high-performing YouTube thumbnails. Type a title, get a thumbnail in under 60 seconds. Creators in gaming, finance, and vlogs started using it immediately.",
    accent: false,
  },
  {
    period: "2026 · Today",
    title: "V4 — faster, smarter, more consistent.",
    body: "550K+ creators have signed up. V4 brings faster generation, better face integration, smarter style matching, and a generate page built around the creator's workflow — not a form with a submit button.",
    accent: true,
  },
];

const AboutPage = () => {
  return (
    <div className="min-h-screen bg-[#080808] text-white font-sans selection:bg-[#FF2D87]/20 overflow-x-hidden">

      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(structuredData) }}
      />

      <Header />

      {/* Background atmosphere */}
      <div className="fixed inset-0 pointer-events-none z-0">
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[900px] h-[500px] bg-[#FF2D87]/[0.04] rounded-full blur-[130px]" />
        <div className="absolute bottom-0 right-0 w-[600px] h-[400px] bg-[#FF2D87]/[0.02] rounded-full blur-[100px]" />
      </div>

      <main className="relative z-10">

        {/* ─── Hero ─────────────────────────────────────────────── */}
        <section className="pt-36 pb-24 px-6 text-center">
          <div className="max-w-4xl mx-auto">

            <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-[#FF2D87]/10 border border-[#FF2D87]/20 text-[#FF2D87] text-xs font-semibold uppercase tracking-wider mb-10">
              Built for YouTube creators
            </div>

            <h1 className="text-5xl md:text-7xl font-bold tracking-tighter leading-[1.05] mb-8">
              Your content is good.{' '}
              <br className="hidden md:block" />
              <span className="text-[#FF2D87]">
                Your thumbnail should prove it.
              </span>
            </h1>

            <p className="text-xl text-gray-400 max-w-2xl mx-auto leading-relaxed">
              NeamX is an AI thumbnail generator built specifically for YouTube.
              Type your video title and get a click-worthy thumbnail in 60 seconds —
              no design skills, no Canva, no guesswork.
            </p>

          </div>
        </section>

        {/* ─── Stats ────────────────────────────────────────────── */}
        <section className="pb-28 px-4 sm:px-6">
          <div className="max-w-5xl mx-auto grid grid-cols-2 md:grid-cols-4 gap-4">
            {stats.map((stat, i) => (
              <div
                key={i}
                className={`
                  rounded-2xl p-6 border transition-all duration-300
                  ${stat.accent
                    ? 'bg-[#FF2D87]/[0.06] border-[#FF2D87]/20 hover:bg-[#FF2D87]/[0.09]'
                    : 'bg-[#111] border-white/[0.06] hover:bg-[#141414]'
                  }
                `}
              >
                <div className={`
                  w-10 h-10 rounded-xl flex items-center justify-center mb-4
                  ${stat.accent
                    ? 'bg-[#FF2D87]/15 border border-[#FF2D87]/25'
                    : 'bg-white/[0.05] border border-white/[0.08]'
                  }
                `}>
                  <stat.icon className={`w-5 h-5 ${stat.accent ? 'text-[#FF2D87]' : 'text-gray-400'}`} />
                </div>
                <div className="text-3xl md:text-4xl font-bold text-white mb-1 tracking-tight">
                  {stat.value}
                </div>
                <div className="text-xs text-gray-500 font-medium uppercase tracking-widest">
                  {stat.label}
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* ─── Mission ──────────────────────────────────────────── */}
        <section className="py-24 border-y border-white/[0.04] bg-[#0a0a0a]">
          <div className="max-w-6xl mx-auto px-6 grid md:grid-cols-2 gap-16 items-start">

            {/* Left — mission copy */}
            <div className="space-y-7">
              <div>
                <div className="inline-block px-3 py-1 mb-5 rounded-lg bg-[#FF2D87]/10 border border-[#FF2D87]/20 text-[#FF2D87] text-xs font-semibold uppercase tracking-wider">
                  Why we exist
                </div>
                <h2 className="text-4xl md:text-5xl font-bold leading-tight mb-5">
                  Great content dies every day.
                </h2>
                <div className="h-0.5 w-14 bg-[#FF2D87] rounded-full" />
              </div>

              <div className="space-y-5 text-[17px] text-gray-400 leading-relaxed">
                <p>
                  You spend hours filming and editing. Then the thumbnail doesn't
                  land and the video gets ignored. The content wasn't the problem —
                  the packaging was.
                </p>
                <p>
                  Existing tools weren't solving this.{' '}
                  <span className="text-white font-medium">Canva</span> requires design
                  skills and 40 minutes per thumbnail.{' '}
                  <span className="text-white font-medium">ChatGPT</span> generates
                  images but knows nothing about YouTube CTR, text placement, or
                  what makes people actually click.
                </p>
                <p>
                  NeamX is built for one job:{' '}
                  <span className="text-white font-medium">
                    YouTube thumbnails that get clicked.
                  </span>
                </p>
              </div>
            </div>

            {/* Right — values */}
            <div className="grid gap-3">
              {values.map((val, i) => (
                <div
                  key={i}
                  className="flex items-start gap-4 p-5 rounded-2xl bg-[#111] border border-white/[0.06] hover:border-[#FF2D87]/20 hover:bg-[#141414] transition-all duration-300 group"
                >
                  <div className="p-2.5 bg-[#FF2D87]/10 border border-[#FF2D87]/20 rounded-xl text-[#FF2D87] flex-shrink-0 group-hover:scale-110 transition-transform duration-200 mt-0.5">
                    <val.icon className="w-4 h-4" />
                  </div>
                  <div>
                    <h3 className="text-white font-semibold text-sm mb-1">
                      {val.title}
                    </h3>
                    <p className="text-gray-500 text-sm leading-relaxed">
                      {val.desc}
                    </p>
                  </div>
                </div>
              ))}
            </div>

          </div>
        </section>

        {/* ─── Timeline ─────────────────────────────────────────── */}
        <section className="py-32 px-6">
          <div className="max-w-2xl mx-auto">

            <div className="text-center mb-20">
              <h2 className="text-4xl md:text-5xl font-bold mb-4">
                How we got here
              </h2>
              <p className="text-gray-500">
                From a gap nobody was filling to 550K+ creators.
              </p>
            </div>

            <div className="relative border-l border-white/[0.07] ml-3 space-y-16 pl-10">
              {timeline.map((node, i) => (
                <div key={i} className="relative group">
                  {/* Node dot */}
                  <div className={`
                    absolute -left-[41px] top-1.5 w-3.5 h-3.5 rounded-full
                    bg-[#080808] border-2 transition-transform duration-200
                    group-hover:scale-125
                    ${node.accent
                      ? 'border-[#FF2D87] shadow-[0_0_12px_rgba(255,45,135,0.4)]'
                      : 'border-white/30 shadow-[0_0_8px_rgba(255,255,255,0.1)]'
                    }
                  `} />

                  <span className={`
                    text-xs font-semibold mb-2 block tracking-widest uppercase
                    ${node.accent ? 'text-[#FF2D87]' : 'text-gray-500'}
                  `}>
                    {node.period}
                  </span>
                  <h3 className="text-xl font-bold text-white mb-3">
                    {node.title}
                  </h3>
                  <p className="text-gray-400 leading-relaxed text-sm">
                    {node.body}
                  </p>
                </div>
              ))}
            </div>

          </div>
        </section>

        {/* ─── CTA ──────────────────────────────────────────────── */}
        <section className="py-24 px-6 border-t border-white/[0.04]">
          <div className="max-w-4xl mx-auto">
            <div className="relative overflow-hidden rounded-3xl bg-[#0f0f0f] border border-white/[0.07] p-12 text-center">

              {/* Subtle glow behind CTA */}
              <div className="absolute inset-0 bg-[#FF2D87]/[0.03] rounded-3xl pointer-events-none" />
              <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[400px] h-[200px] bg-[#FF2D87]/[0.05] blur-[80px] rounded-full pointer-events-none" />

              <div className="relative z-10">
                <h2 className="text-4xl md:text-5xl font-bold mb-5 tracking-tight">
                  Ready to get more clicks?
                </h2>
                <p className="text-lg text-gray-400 mb-10 max-w-md mx-auto leading-relaxed">
                  Type a title. Get a thumbnail in 60 seconds.
                  No design skills needed.
                </p>

                <div className="flex flex-col sm:flex-row justify-center gap-4">
                  <Link href="/thumbnail">
                    <button className="inline-flex items-center justify-center gap-2 px-8 py-4 bg-[#FF2D87] text-white rounded-full font-semibold text-base hover:bg-[#FF4D9E] transition-colors shadow-[0_0_30px_rgba(255,45,135,0.25)]">
                      Generate Your First Thumbnail
                      <ArrowRight className="w-4 h-4" />
                    </button>
                  </Link>
                  <a href="mailto:support@neamx.com">
                    <button className="inline-flex items-center justify-center gap-2 px-8 py-4 bg-transparent border border-white/10 rounded-full font-semibold text-white hover:bg-white/[0.04] transition-colors">
                      <Mail className="w-4 h-4" />
                      Get in touch
                    </button>
                  </a>
                </div>
              </div>

            </div>
          </div>
        </section>

      </main>

      <Footer />
    </div>
  );
};

export default AboutPage;