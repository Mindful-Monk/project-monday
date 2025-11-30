'use client'

import React, { useRef } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { motion, useScroll, useTransform } from 'framer-motion';
import { ArrowRight, Sparkles, Wand2, Zap, Search, Repeat, PlayCircle, Layers } from 'lucide-react';

// Components
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import Faq from "@/components/Faq";
import TestimonialCarousel from "@/components/TestimonialCarousel";
import CreatorsScroll from "@/components/CreatorsScroll";
import ThumbnailScrollLeft from '@/components/ThumbnailScrollLeft';
import ThumbnailScrollRight from '@/components/ThumbnailScrollRight';
import EditThumbnailScrollLeft from '@/components/EditThumbnailScrollLeft';
import EnhanceThumbnailScrollRight from '@/components/EnhanceThumbnailScrollRight';

export default function Home() {
  const router = useRouter();

  // Parallax Scroll Hooks
  const targetRef = useRef(null);
  const { scrollYProgress } = useScroll({
    target: targetRef,
    offset: ["start start", "end start"],
  });
  const opacity = useTransform(scrollYProgress, [0, 0.5], [1, 0]);
  const scale = useTransform(scrollYProgress, [0, 0.5], [1, 0.9]);

  const youtubeCategories = [
    'Gaming', 'Vlogs', 'Fitness', 'Education', 'Sports', 'News', 'Tech', 'Business', 'Finance'
  ];

  return (
    <div className="bg-black text-white selection:bg-purple-500/30 font-sans overflow-x-hidden">
      <Header />

      {/* --------------------------------------------------------------------------------
         1. HERO SECTION (Matches Pricing Aesthetic)
      -------------------------------------------------------------------------------- */}
      <section ref={targetRef} className="relative  flex flex-col items-center justify-center pt-40 pb-20 overflow-hidden">

        {/* Background Ambience (The "Purple/Blue" Glow) */}
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[800px] h-[600px] bg-purple-600/20 rounded-full blur-[120px] pointer-events-none" />
        <div className="absolute top-0 left-0 w-full h-full bg-[linear-gradient(to_right,#80808012_1px,transparent_1px),linear-gradient(to_bottom,#80808012_1px,transparent_1px)] bg-[size:24px_24px] [mask-image:radial-gradient(ellipse_60%_50%_at_50%_0%,#000_70%,transparent_100%)] pointer-events-none" />

        <motion.div style={{ opacity, scale }} className="container mx-auto px-4 text-center z-10">

          {/* Badge */}
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-blue-500/10 border border-blue-500/20 text-sm font-bold text-blue-400 mb-8 backdrop-blur-sm shadow-[0_0_20px_-5px_rgba(59,130,246,0.3)]">
            <Sparkles className="w-4 h-4" />
            <span>AI 2.0 IS LIVE</span>
          </div>

          {/* Headline - Matches "One Price. Infinite Possibilities" Style */}
          <h1 className="text-6xl md:text-8xl font-bold tracking-tighter mb-6">
            Viral Thumbnails. <br />
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-purple-400 via-violet-400 to-blue-500">
              In Seconds.
            </span>
          </h1>

          <p className="text-xl md:text-2xl text-gray-400 max-w-2xl mx-auto mb-10 leading-relaxed font-light">
            Stop guessing. Start growing. The only AI tool built to hijack attention.
          </p>

          {/* CTA Buttons */}
          <div className="flex flex-col md:flex-row items-center justify-center gap-4 mb-16">
            <Link href="/dashboard/thumbnail-generate">
              <button className="group relative px-8 py-4 bg-white text-black rounded-full font-bold text-lg hover:scale-105 transition-transform duration-200 flex items-center gap-2 shadow-[0_0_40px_-10px_rgba(255,255,255,0.3)]">
                Start Creating Free
                <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
              </button>
            </Link>
            <Link href="#tools">
              <button className="px-8 py-4 bg-zinc-900 border border-zinc-800 text-gray-300 rounded-full font-medium text-lg hover:bg-zinc-800 hover:text-white transition-colors">
                Explore Tools
              </button>
            </Link>
          </div>

          <p className="text-xs font-bold text-gray-600 uppercase tracking-[0.2em]">Trusted by 500,000+ Creators</p>

        </motion.div>
      </section>

      {/* GENERATE SCROLL */}
      <section className="py-24 bg-black overflow-hidden">
        <div className="text-center mb-12">
          {/* <h3 className="text-3xl md:text-4xl font-bold mb-4">Generate Thumbnails</h3> */}
          <div className="flex flex-wrap justify-center gap-2 px-4">
            {youtubeCategories.map((cat, i) => (
              <span key={i} className="px-3 py-1 rounded-full border border-zinc-800 text-sm text-gray-400 uppercase tracking-wide hover:border-purple-500 hover:text-white cursor-pointer transition-colors">
                {cat}
              </span>
            ))}
          </div>
        </div>
        <div className="w-full">
          <ThumbnailScrollLeft />
          <div className="mt-4"><ThumbnailScrollRight /></div>
        </div>
      </section>


      {/* --------------------------------------------------------------------------------
         3. PRODUCT SHOWCASES (The Scrolls)
         Wrapped in nice containers now
      -------------------------------------------------------------------------------- */}



      {/* EDIT SCROLL */}
      <section className="py-24 bg-zinc-950 border-y border-white/5 overflow-hidden">
        <div className="container mx-auto px-4 mb-12 flex flex-col md:flex-row items-end justify-between gap-6">
          <div>
            <h3 className="text-3xl md:text-5xl font-bold mb-4">Edit with Words.</h3>
            <p className="text-gray-400 max-w-md">"Make him smile", "Change background to space". Just type it.</p>
          </div>
          <Link href="/dashboard/thumbnail-edit">
            <button className="px-6 py-3 rounded-full border border-white/10 hover:bg-white/5 transition-colors">Try Editor</button>
          </Link>
        </div>
        <EditThumbnailScrollLeft />
      </section>

      {/* ENHANCE SCROLL */}
      <section className="py-24 bg-black overflow-hidden">
        <div className="container mx-auto px-4 mb-12 flex flex-col md:flex-row items-end justify-between gap-6">
          <div>
            <h3 className="text-3xl md:text-5xl font-bold mb-4">Magic Enhance.</h3>
            <p className="text-gray-400 max-w-md">Fix blurry faces and bad lighting in one click.</p>
          </div>
          <Link href="/dashboard/thumbnail-enhance">
            <button className="px-6 py-3 rounded-full border border-white/10 hover:bg-white/5 transition-colors">Try Enhancer</button>
          </Link>
        </div>
        <EnhanceThumbnailScrollRight />
      </section>

      {/* Social Proof Bar */}
      <div className="border-y border-white/5 bg-zinc-950/50 backdrop-blur-sm">
        <CreatorsScroll />
      </div>


      {/* --------------------------------------------------------------------------------
         2. BENTO GRID (The "Tools" Section)
         Matches the Glass Card style of Pricing
      -------------------------------------------------------------------------------- */}
      <section id="tools" className="py-32 relative">
        <div className="container mx-auto px-4">
          <div className="text-center mb-20">
            <h2 className="text-4xl md:text-5xl font-bold mb-6">
              One Suite. <span className="text-purple-400">Total Control.</span>
            </h2>
            <p className="text-gray-400 text-lg max-w-2xl mx-auto">
              Why pay for 5 apps when NeamX does it all?
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 max-w-7xl mx-auto">

            {/* CARD 1: GENERATE (Large) */}
            <div className="md:col-span-2 group relative overflow-hidden rounded-[32px] bg-zinc-900/50 border border-white/10 hover:border-purple-500/30 transition-all duration-500 min-h-[420px]">
              <div className="absolute inset-0 bg-gradient-to-br from-purple-500/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />
              <div className="p-10 relative z-10 flex flex-col h-full justify-between">
                <div>
                  <div className="w-14 h-14 rounded-2xl bg-purple-500/10 flex items-center justify-center mb-6 border border-purple-500/20">
                    <Sparkles className="w-7 h-7 text-purple-400" />
                  </div>
                  <h3 className="text-3xl font-bold mb-3">AI Generator</h3>
                  <p className="text-gray-400 text-lg max-w-md">Turn a simple title like "I Survived 100 Days" into a fully composed, high-CTR thumbnail in seconds.</p>
                </div>
                <Link href="/dashboard/thumbnail-generate">
                  <button className="mt-8 px-6 py-3 bg-white/10 hover:bg-white/20 rounded-full text-white font-medium transition-colors flex items-center gap-2">
                    Try Generator <ArrowRight className="w-4 h-4" />
                  </button>
                </Link>
              </div>
              {/* Visual Abstract */}
              <div className="absolute right-0 bottom-0 w-[60%] h-full bg-gradient-to-l from-purple-900/10 to-transparent pointer-events-none" />
            </div>

            {/* CARD 2: EDITOR (Tall) */}
            <div className="md:row-span-2 group relative overflow-hidden rounded-[32px] bg-zinc-900/50 border border-white/10 hover:border-blue-500/30 transition-all duration-500">
              <div className="absolute inset-0 bg-gradient-to-b from-blue-500/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />
              <div className="p-10 h-full flex flex-col">
                <div className="w-14 h-14 rounded-2xl bg-blue-500/10 flex items-center justify-center mb-6 border border-blue-500/20">
                  <Wand2 className="w-7 h-7 text-blue-400" />
                </div>
                <h3 className="text-2xl font-bold mb-3">Magic Editor</h3>
                <p className="text-gray-400 mb-8">Swap faces, change text, or remove backgrounds instantly.</p>

                {/* Fake UI Element */}
                <div className="flex-grow bg-black/40 rounded-2xl border border-white/5 relative overflow-hidden">
                  <div className="absolute inset-0 flex items-center justify-center">
                    <span className="text-xs font-mono text-gray-600 uppercase">Interactive Canvas</span>
                  </div>
                </div>

                <Link href="/dashboard/thumbnail-edit" className="mt-6 block w-full text-center py-3 rounded-full border border-white/10 hover:bg-white/5 transition-colors">
                  Open Editor
                </Link>
              </div>
            </div>

            {/* CARD 3: ENHANCE */}
            <div className="group relative overflow-hidden rounded-[32px] bg-zinc-900/50 border border-white/10 hover:border-green-500/30 transition-all duration-500 min-h-[320px]">
              <div className="p-10 relative z-10">
                <div className="w-12 h-12 rounded-2xl bg-green-500/10 flex items-center justify-center mb-6 border border-green-500/20">
                  <Zap className="w-6 h-6 text-green-400" />
                </div>
                <h3 className="text-2xl font-bold mb-2">Enhancer</h3>
                <p className="text-gray-400">Upscale to 4K & fix lighting.</p>
              </div>
              <Link href="/dashboard/thumbnail-enhance" className="absolute bottom-8 right-8 p-3 bg-zinc-800 rounded-full hover:bg-zinc-700 transition-colors">
                <ArrowRight className="w-5 h-5" />
              </Link>
            </div>

            {/* CARD 4: KEYWORDS */}
            <div className="group relative overflow-hidden rounded-[32px] bg-zinc-900/50 border border-white/10 hover:border-orange-500/30 transition-all duration-500 min-h-[320px]">
              <div className="p-10 relative z-10">
                <div className="w-12 h-12 rounded-2xl bg-orange-500/10 flex items-center justify-center mb-6 border border-orange-500/20">
                  <Search className="w-6 h-6 text-orange-400" />
                </div>
                <h3 className="text-2xl font-bold mb-2">SEO Keywords</h3>
                <p className="text-gray-400">Find ranking tags instantly.</p>
              </div>
              <Link href="/dashboard/keyword-generator" className="absolute bottom-8 right-8 p-3 bg-zinc-800 rounded-full hover:bg-zinc-700 transition-colors">
                <ArrowRight className="w-5 h-5" />
              </Link>
            </div>

          </div>
        </div>
      </section>



      {/* --------------------------------------------------------------------------------
         4. RECREATE (Feature Highlight)
      -------------------------------------------------------------------------------- */}
      <section className="py-32 relative overflow-hidden">
        <div className="container mx-auto px-4 relative z-10 text-center">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-gradient-to-r from-pink-600 to-purple-600 text-xs font-bold text-white mb-8 shadow-lg shadow-purple-500/20">
            <Repeat className="w-3 h-3" />
            <span>NEW FEATURE</span>
          </div>
          <h2 className="text-5xl md:text-7xl font-bold tracking-tight mb-6">Steal the Look.</h2>
          <p className="text-xl text-gray-400 max-w-2xl mx-auto mb-12">
            Upload a thumbnail you love. NeamX recreates the style, lighting, and composition instantly.
          </p>

          <Link href="/dashboard/recreate">
            <button className="px-10 py-5 bg-white text-black rounded-full font-bold text-lg hover:scale-105 transition-transform flex items-center gap-3 mx-auto shadow-[0_0_50px_-10px_rgba(255,255,255,0.4)]">
              Recreate Style <ArrowRight className="w-5 h-5" />
            </button>
          </Link>

          {/* Simple Visual Grid */}
          <div className="mt-20 grid grid-cols-2 md:grid-cols-4 gap-4 max-w-5xl mx-auto opacity-50 hover:opacity-100 transition-opacity duration-500">
            {['3DFigurine', 'viralHug', 'retroRedBoy', 'moodyMirror'].map((style, i) => (
              <div key={i} className="aspect-[3/4] bg-zinc-900 rounded-xl border border-white/5 overflow-hidden">
                {/* Placeholder for Style Images */}
                <div className="w-full h-full bg-gradient-to-br from-zinc-800 to-black" />
              </div>
            ))}
          </div>
        </div>
      </section>

      <TestimonialCarousel />
      <div className="bg-zinc-950">
        <Faq />
      </div>
      <Footer />
    </div>
  );
}