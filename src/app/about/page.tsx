import React from 'react';
import { Metadata } from "next";
import {
  Users, Target, Zap, Shield, Mail,
  TrendingUp, Globe, Sparkles, Heart,
  Lightbulb, CheckCircle2, ArrowRight,
  Video, Play,
  ArrowLeftIcon
} from 'lucide-react';

// Brand icons — removed from lucide-react v1
const Youtube = ({ className }: { className?: string }) => (
  <svg viewBox="0 0 24 24" fill="currentColor" className={className}>
    <path d="M22.54 6.42a2.78 2.78 0 0 0-1.95-1.96C18.88 4 12 4 12 4s-6.88 0-8.59.46a2.78 2.78 0 0 0-1.95 1.96A29 29 0 0 0 1 12a29 29 0 0 0 .46 5.58A2.78 2.78 0 0 0 3.41 19.6C5.12 20 12 20 12 20s6.88 0 8.59-.46a2.78 2.78 0 0 0 1.95-1.95A29 29 0 0 0 23 12a29 29 0 0 0-.46-5.58z" />
    <polygon points="9.75 15.02 15.5 12 9.75 8.98 9.75 15.02" fill="white" />
  </svg>
)
const Instagram = ({ className }: { className?: string }) => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}>
    <rect x="2" y="2" width="20" height="20" rx="5" ry="5" />
    <circle cx="12" cy="12" r="4" />
    <circle cx="17.5" cy="6.5" r="1" fill="currentColor" stroke="none" />
  </svg>
)
import Footer from '@/components/Footer';
import Header from '@/components/Header';
import Link from 'next/link';
import FeaturebaseSupport from '@/components/FeaturebaseSupport';

export const metadata: Metadata = {
  title: "NeamX | Best AI Thumbnail Maker & YouTube Growth Tool",
  description: "Create viral thumbnails in seconds with NeamX. The #1 free AI thumbnail maker for YouTube, Instagram, and TikTok. Boost your CTR today.",
  keywords: ["ai thumbnail maker", "free thumbnail maker", "youtube thumbnail generator", "viral thumbnails", "ctr booster", "content creator tools"],
};

const structuredData = {
  '@context': 'https://schema.org',
  '@type': 'SoftwareApplication',
  name: 'NeamX',
  applicationCategory: 'DesignApplication',
  operatingSystem: 'Web',
  offers: {
    '@type': 'Offer',
    price: '0',
    priceCurrency: 'USD'
  },
  description: 'Free AI thumbnail maker for YouTube and social media.',
};

const AboutPage = () => {
  return (
    <div className="min-h-screen bg-black text-white font-sans selection:bg-purple-500/30 overflow-x-hidden">

      <FeaturebaseSupport />

      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(structuredData),
        }}
      />

      <Header />

      {/* --- SHARED BACKGROUND SYSTEM (Matches Contact Page) --- */}
      <div className="fixed top-0 left-1/2 -translate-x-1/2 w-[1000px] h-[600px] bg-purple-900/20 rounded-full blur-[120px] pointer-events-none z-0" />
      <div className="fixed bottom-0 right-0 w-[800px] h-[600px] bg-blue-900/10 rounded-full blur-[120px] pointer-events-none z-0" />

      {/* The Grid Overlay */}
      <div className="fixed inset-0 bg-[linear-gradient(to_right,#80808012_1px,transparent_1px),linear-gradient(to_bottom,#80808012_1px,transparent_1px)] bg-[size:24px_24px] [mask-image:radial-gradient(ellipse_60%_50%_at_50%_0%,#000_70%,transparent_100%)] pointer-events-none z-0" />

      <main className="relative z-10">

        {/* --- 1. HERO SECTION --- */}
        <section className="pt-32 pb-20 px-6 text-center">
          <div className="max-w-5xl mx-auto">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/5 border border-white/10 text-sm font-medium text-purple-300 mb-8 backdrop-blur-md">
              <Sparkles className="w-4 h-4" />
              <span>The #1 AI Thumbnail Maker</span>
            </div>

            <h1 className="text-5xl md:text-7xl font-bold tracking-tighter mb-8 leading-tight">
              We Engineer the <br />
              <span className="text-transparent bg-clip-text bg-linear-to-r from-purple-400 via-pink-400 to-blue-500">
                Perfect Click.
              </span>
            </h1>

            <p className="text-xl text-gray-400 max-w-3xl mx-auto leading-relaxed mb-12">
              NeamX is the advanced <strong>AI thumbnail maker</strong> built to hack the attention economy.
              Whether you need a <strong>free thumbnail maker</strong> for YouTube or viral visuals for TikTok, we help you stop the scroll.
            </p>

            <div className="flex justify-center gap-8 opacity-60 grayscale hover:grayscale-0 transition-all duration-500">
              <div className="flex items-center gap-2"><Youtube className="w-6 h-6" /> <span className="text-sm font-bold hidden sm:block">YouTube</span></div>
              <div className="flex items-center gap-2"><Instagram className="w-6 h-6" /> <span className="text-sm font-bold hidden sm:block">Instagram</span></div>
              <div className="flex items-center gap-2"><Video className="w-6 h-6" /> <span className="text-sm font-bold hidden sm:block">TikTok</span></div>
            </div>
          </div>
        </section>

        {/* --- 2. STATS BENTO GRID (Glass Monolith Style) --- */}
        <section className="px-4 sm:px-6 lg:px-8 pb-32">
          <div className="max-w-6xl mx-auto grid grid-cols-2 md:grid-cols-4 gap-6">
            {[
              { label: 'Creators', value: '500K+', icon: Users, color: 'text-blue-400', bg: 'bg-blue-500/10' },
              { label: 'Thumbnails Made', value: '40K+', icon: Zap, color: 'text-yellow-400', bg: 'bg-yellow-500/10' },
              { label: 'CTR Increase', value: '60%', icon: TrendingUp, color: 'text-green-400', bg: 'bg-green-500/10' },
              { label: 'Countries', value: '50+', icon: Globe, color: 'text-purple-400', bg: 'bg-purple-500/10' },
            ].map((stat, idx) => (
              <div key={idx} className="group relative overflow-hidden bg-zinc-900/50 border border-white/10 rounded-3xl p-6 hover:border-purple-500/30 transition-all duration-500 hover:bg-zinc-900/80">
                <div className="absolute inset-0 bg-linear-to-br from-white/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />
                <div className={`w-12 h-12 rounded-2xl ${stat.bg} flex items-center justify-center mb-4 border border-white/5`}>
                  <stat.icon className={`w-6 h-6 ${stat.color}`} />
                </div>
                <div className="text-3xl md:text-4xl font-bold text-white mb-1 tracking-tight">{stat.value}</div>
                <div className="text-xs text-gray-500 font-bold uppercase tracking-widest">{stat.label}</div>
              </div>
            ))}
          </div>
        </section>

        {/* --- 3. THE MISSION (Split Layout) --- */}
        <section className="py-20 border-y border-white/5 bg-black/40 backdrop-blur-sm">
          <div className="max-w-6xl mx-auto px-6 grid md:grid-cols-2 gap-16 items-center">
            <div className="space-y-8">
              <div>
                <div className="inline-block px-3 py-1 mb-4 rounded-lg bg-purple-500/10 border border-purple-500/20 text-purple-300 text-xs font-bold uppercase tracking-wider">
                  Our Mission
                </div>
                <h2 className="text-3xl md:text-5xl font-bold mb-4">Winning the <br />Attention War.</h2>
                <div className="h-1 w-24 bg-linear-to-r from-purple-500 to-blue-500 rounded-full" />
              </div>
              <div className="space-y-6 text-lg text-gray-400 leading-relaxed">
                <p>
                  Great content dies every day because of bad packaging. You spend hours filming and editing, only to get ignored because your thumbnail didn't "pop."
                </p>
                <p>
                  We built NeamX to solve the <span className="text-white font-semibold">"Creative Bottleneck."</span>
                </p>
                <p>
                  Unlike a standard photo editor, our <strong>AI thumbnail generator</strong> understands psychology. It knows what makes a human click, transforming hours of work into seconds of strategic creativity.
                </p>
              </div>
            </div>

            {/* Values Grid */}
            <div className="grid gap-4">
              {[
                { title: "Cross-Platform Ready", desc: "Instantly resize for Shorts, Reels, and Posts.", icon: Target },
                { title: "Creator First", desc: "Start with our free thumbnail maker tools.", icon: Heart },
                { title: "4K Quality", desc: "Professional resolution that looks crisp on any screen.", icon: CheckCircle2 },
              ].map((val, i) => (
                <div key={i} className="flex items-start gap-5 p-6 rounded-3xl bg-zinc-900/40 border border-white/5 hover:border-purple-500/30 hover:bg-zinc-900/60 transition-all duration-300 group">
                  <div className="p-3 bg-zinc-800 rounded-2xl text-purple-400 group-hover:scale-110 transition-transform">
                    <val.icon className="w-6 h-6" />
                  </div>
                  <div>
                    <h3 className="text-white font-bold text-lg mb-1 group-hover:text-purple-200 transition-colors">{val.title}</h3>
                    <p className="text-gray-500 text-sm leading-relaxed">{val.desc}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* --- 4. THE ORIGIN STORY (Timeline) --- */}
        <section className="py-32 px-6">
          <div className="max-w-3xl mx-auto">
            <div className="text-center mb-20">
              <h2 className="text-3xl md:text-5xl font-bold mb-4">The Origin Story</h2>
              <p className="text-gray-400">From a simple script to a global platform.</p>
            </div>

            <div className="relative border-l-2 border-zinc-800 ml-4 md:ml-0 space-y-16">
              {/* Node 1 */}
              <div className="relative pl-10 md:pl-16 group">
                <div className="absolute -left-[9px] top-1 w-4 h-4 rounded-full bg-black border-2 border-purple-500 shadow-[0_0_15px_rgba(168,85,247,0.5)] group-hover:scale-125 transition-transform" />
                <span className="text-xs font-bold text-purple-400 mb-2 block tracking-widest">2024 • THE INSIGHT</span>
                <h3 className="text-2xl font-bold text-white mb-3">The CTR Crisis</h3>
                <p className="text-gray-400 leading-relaxed">
                  We realized that 90% of a video's success depends on the click. Yet, existing tools were just "editors," not "generators." We needed an automated solution.
                </p>
              </div>

              {/* Node 2 */}
              <div className="relative pl-10 md:pl-16 group">
                <div className="absolute -left-[9px] top-1 w-4 h-4 rounded-full bg-black border-2 border-blue-500 shadow-[0_0_15px_rgba(59,130,246,0.5)] group-hover:scale-125 transition-transform" />
                <span className="text-xs font-bold text-blue-400 mb-2 block tracking-widest">2025 • THE LAUNCH</span>
                <h3 className="text-2xl font-bold text-white mb-3">NeamX V1 Goes Live</h3>
                <p className="text-gray-400 leading-relaxed">
                  We launched the first version of our <strong>YouTube thumbnail generator</strong>. It exploded. 400,000 creators joined to automate their channel growth.
                </p>
              </div>

              {/* Node 3 */}
              <div className="relative pl-10 md:pl-16 group">
                <div className="absolute -left-[9px] top-1 w-4 h-4 rounded-full bg-black border-2 border-white shadow-[0_0_15px_rgba(255,255,255,0.3)] group-hover:scale-125 transition-transform" />
                <span className="text-xs font-bold text-white mb-2 block tracking-widest">TODAY • THE ECOSYSTEM</span>
                <h3 className="text-2xl font-bold text-white mb-3">Multi-Platform Domination</h3>
                <p className="text-gray-400 leading-relaxed">
                  We expanded beyond YouTube. NeamX now powers visuals for Instagram Reels, TikToks, and LinkedIn posts, serving creators in 50+ countries.
                </p>
              </div>
            </div>

          </div>
        </section>

        {/* --- 5. FOOTER CTA --- */}
        <section className="py-24 px-6 border-t border-white/5">
          <div className="max-w-5xl mx-auto bg-linear-to-b from-zinc-900 to-black rounded-[40px] border border-white/10 p-12 text-center relative overflow-hidden group">
            {/* Glow Effect */}
            <div className="absolute top-0 left-1/2 -translate-x-1/2 w-full h-full bg-purple-500/5 blur-3xl pointer-events-none group-hover:bg-purple-500/10 transition-colors duration-700" />

            <div className="relative z-10">
              <h2 className="text-3xl md:text-5xl font-bold mb-6 tracking-tight">Ready to go viral?</h2>
              <p className="text-xl text-gray-400 mb-10 max-w-lg mx-auto">
                Join the creators who are growing 60% faster with the best <strong>AI thumbnail maker</strong> on the market.
              </p>

              <div className="flex flex-col sm:flex-row justify-center gap-4">
                <Link href="/dashboard">
                  <button className="flex items-center justify-center gap-2 px-8 py-4 bg-white text-black rounded-full font-bold text-lg hover:scale-105 transition-transform shadow-[0_0_30px_-5px_rgba(255,255,255,0.3)]">
                    <ArrowRight className="w-5 h-5 fill-current" /> Create Now
                  </button>
                </Link>
                <a href="mailto:support@neamx.com">
                  <button className="flex items-center justify-center gap-2 px-8 py-4 bg-zinc-900 border border-white/10 rounded-full font-bold text-white hover:bg-zinc-800 transition-colors">
                    <Mail className="w-5 h-5" /> Contact Sales
                  </button>
                </a>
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