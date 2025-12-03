'use client'

import React, { useRef } from 'react';
import Link from 'next/link';
import { redirect, useRouter } from 'next/navigation';
import { motion, useScroll, useTransform } from 'framer-motion';
import { ArrowRight, Sparkles, Wand2, Zap, Search, Repeat, Eye, } from 'lucide-react';

import Header from "@/components/Header";
import Footer from "@/components/Footer";
import Faq from "@/components/Faq";
import TestimonialCarousel from "@/components/TestimonialCarousel";
import CreatorsScroll from "@/components/CreatorsScroll";
import ThumbnailScrollLeft from '@/components/ThumbnailScrollLeft';
import ThumbnailScrollRight from '@/components/ThumbnailScrollRight';
import EditThumbnailScrollLeft from '@/components/EditThumbnailScrollLeft';
import EnhanceThumbnailScrollRight from '@/components/EnhanceThumbnailScrollRight';
import FeaturesSection from '@/components/homepage/FeaturesSection';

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
      <section ref={targetRef} className="relative  flex flex-col items-center justify-center pt-40 pb-20 overflow-hidden">

        {/* Background Ambience (The "Purple/Blue" Glow) */}
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[800px] h-[600px] bg-purple-600/20 rounded-full blur-[120px] pointer-events-none" />
        <div className="absolute top-0 left-0 w-full h-full bg-[linear-gradient(to_right,#80808012_1px,transparent_1px),linear-gradient(to_bottom,#80808012_1px,transparent_1px)] bg-[size:24px_24px] [mask-image:radial-gradient(ellipse_60%_50%_at_50%_0%,#000_70%,transparent_100%)] pointer-events-none" />

        <motion.div style={{ opacity, scale }} className="container mx-auto px-4 text-center z-10">

          {/* Badge */}
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-blue-500/10 border border-blue-500/20 text-sm font-bold text-blue-400 mb-8 backdrop-blur-sm shadow-[0_0_20px_-5px_rgba(59,130,246,0.3)]">
            <Sparkles className="w-4 h-4" />
            <span>Trusted by 500,000+ Creators</span>
          </div>

          {/* Headline - Matches "One Price. Infinite Possibilities" Style */}
          <h1 className="text-6xl md:text-8xl font-bold tracking-tighter mb-6">
            Viral Thumbnails <br />
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-purple-400 via-violet-400 to-blue-500">
              In Seconds
            </span>
          </h1>

          <p className="text-xl md:text-2xl text-gray-400 max-w-2xl mx-auto mb-10 leading-relaxed font-light">
            Built for creators, by creators.
            {/* Stop guessing. Start growing. The only AI tool built to hijack attention. */}
          </p>

          {/* CTA Buttons */}
          <div className="flex flex-col md:flex-row items-center justify-center gap-4 mb-16">
            <Link href="/dashboard/thumbnail-generate">
              <button className="group relative px-8 py-4 bg-white text-black rounded-full font-bold text-lg hover:scale-105 transition-transform duration-200 flex items-center gap-2 shadow-[0_0_40px_-10px_rgba(255,255,255,0.3)]">
                Create Now
                <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
              </button>
            </Link>
            <Link href="/explore/all">
              <button className="px-8 py-4 bg-zinc-900 border border-zinc-800 text-gray-300 rounded-full font-medium text-lg hover:bg-zinc-800 hover:text-white transition-colors">
                Explore
              </button>
            </Link>
          </div>

          {/* <p className="text-xs font-bold text-gray-600 uppercase tracking-[0.2em]">Trusted by 500,000+ Creators</p> */}

        </motion.div>
      </section>

      {/* GENERATE SCROLL */}
      <section className="md:py-24 py-10 bg-black overflow-hidden">
        <div className="text-center mb-12">
          {/* <h3 className="text-3xl text-white/70 md:text-4xl font-bold mb-4">Turn Video Title into Viral Thumbnails</h3> */}
          <div className="flex flex-wrap justify-center gap-2 px-4">
            {youtubeCategories.map((cat, i) => (
              <span onClick={() => { redirect(`/explore/${cat.toLowerCase()}`) }} key={i} className="px-3 py-1 rounded-full border border-zinc-800 text-sm text-gray-400 uppercase tracking-wide hover:border-purple-500 hover:text-white cursor-pointer transition-colors">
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



      {/* Add tool suit from the saved files in the manager */}


      {/* <section className="py-32 relative overflow-hidden">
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
          </Link> */}

          {/* Simple Visual Grid */}
          {/* <div className="mt-20 grid grid-cols-2 md:grid-cols-4 gap-4 max-w-5xl mx-auto opacity-50 hover:opacity-100 transition-opacity duration-500">
            {['3DFigurine', 'viralHug', 'retroRedBoy', 'moodyMirror'].map((style, i) => (
              <div key={i} className="aspect-[3/4] bg-zinc-900 rounded-xl border border-white/5 overflow-hidden"> */}
                {/* Placeholder for Style Images */}
                {/* <div className="w-full h-full bg-gradient-to-br from-zinc-800 to-black" />
              </div>
            ))}
          </div>
        </div>
      </section> */}

            

      <div className="relative mt-20 mb-10 flex flex-col items-center w-screen" >
            <div className={`flex items-center justify-center text-center text-4xl md:text-7xl xl:text-6xl m-5 font-bold`}>
              AI Keywords Generator
            </div>

            <div className="flex m-5 justify-center gap-2 overflow-x-scroll">
              <p
                className="text-sm md:text-xl text-gray-600 dark:text-gray-400 mb-8 leading-relaxed"
                itemProp="description"
              >
                Rank higher and grow your channel with AI-generated trending YouTube keywords.
              </p>
            </div>

            <div className="flex-1 md:w-3/5 w-5/6 relative">
              <div className="relative group">
                {/* Glassmorphism Container */}
                <div className="relative overflow-hidden rounded-3xl bg-white/40 dark:bg-slate-800/40 backdrop-blur-lg border border-white/30 dark:border-slate-700/30 p-4 shadow-2xl group-hover:shadow-3xl transition-all duration-500 transform group-hover:scale-[1.02]">
                  {/* Background Gradient */}
                  <div className="absolute inset-0 bg-gradient-to-br from-purple-500/10 to-blue-500/10 dark:from-purple-400/10 dark:to-blue-400/10 opacity-0 group-hover:opacity-100 transition-opacity duration-300" />

                  {/* Image */}
                  <div className="relative z-10 rounded-2xl overflow-hidden">


                    <video autoPlay muted loop src="/demoVdo/keywordgeneratordemo.mp4"></video>

                    {/* Overlay */}
                    <div className="absolute inset-0 bg-gradient-to-t from-black/20 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
                  </div>

                  {/* Floating Stats */}
                  <div className="absolute top-8 right-8 px-4 py-2 bg-white/90 dark:bg-slate-900/90 backdrop-blur-sm rounded-xl border border-white/50 dark:border-slate-700/50 shadow-lg">
                    <div className="flex items-center gap-2">
                      <Eye className="w-4 h-4 text-purple-600" />
                      <span className="text-sm font-semibold text-gray-900 dark:text-white">Live Demo</span>
                    </div>
                  </div>
                </div>

                {/* Decorative Elements */}
                <div className="absolute -top-4 -left-4 w-24 h-24 bg-gradient-to-br from-purple-400/20 to-blue-400/20 rounded-full blur-xl animate-pulse" />
                <div className="absolute -bottom-4 -right-4 w-32 h-32 bg-gradient-to-br from-blue-400/20 to-purple-400/20 rounded-full blur-xl animate-pulse delay-1000" />
              </div>


            </div>

            <a href="/dashboard/keyword-generator" className="ml-2 mt-10 mb-5">
            <button className="group relative border  hover:from-purple-700 hover:to-blue-700 dark:text-white text-black font-semibold py-3 px-4 rounded-full text-base md:text-lg transition-all duration-500 transform hover:scale-[1.02] shadow-2xl hover:shadow-indigo-500/25 backdrop-blur-sm overflow-hidden">
              {/* Animated background overlay */}
              <div className="absolute inset-0 bg-gradient-to-r from-white/0 via-white/5 to-white/0 translate-x-[-100%] group-hover:translate-x-[100%] transition-transform duration-1000 ease-out"></div>

              {/* Button content */}
              <span className="relative flex items-center justify-center gap-3">
                <span className="tracking-wide ">Generate Keywords</span>
                <div className="w-5 h-5 rounded-full bg-white/20 flex items-center justify-center group-hover:bg-white/30 transition-colors duration-300">
                  <ArrowRight className="w-3 h-3 group-hover:translate-x-0.5 transition-transform duration-300" />
                </div>
              </span>

              {/* Subtle glow effect */}
              <div className="absolute inset-0 rounded-2xl bg-gradient-to-r from-indigo-600/20 via-purple-600/20 to-blue-600/20 blur-xl opacity-0 group-hover:opacity-100 transition-opacity duration-500 -z-10"></div>
            </button>
          </a>

          </div>

          <FeaturesSection />

          





      <TestimonialCarousel />
      <div className="bg-zinc-950">
        <Faq />
      </div>
      <Footer />
    </div>
  );
}