import type { Metadata } from "next";
import Link from 'next/link';
import { ArrowRight } from 'lucide-react';

import FAQSchema from '@/components/FAQSchema';
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import CreatorsScroll from "@/components/CreatorsScroll";
import HeroSection from '@/components/homepage/HeroSection';
import BeforeAfterSection from '@/components/homepage/BeforeAfterSection';
import HowItWorksSection from '@/components/homepage/HowItWorksSection';
import ThumbnailGallerySection from '@/components/homepage/ThumbnailGallerySection';
import TestimonialsSection from '@/components/homepage/TestimonialsSection';
import BenefitsSection from '@/components/homepage/BenefitsSection';
import PricingSection from '@/components/homepage/PricingSection';
import ComparisonSection from '@/components/homepage/ComparisonSection';
import FaqSection from '@/components/homepage/FaqSection';

export const metadata: Metadata = {
  title: "NeamX — Free AI Thumbnail Maker for YouTube | Viral Thumbnails in 60 Seconds",
  description: "Create click-worthy YouTube thumbnails free with AI. Type your video title — NeamX generates viral-ready thumbnails with your face. Free daily generations. Trusted by 550,000+ creators.",
  alternates: { canonical: "https://neamx.com/" },
};

export default function Home() {

  return (
    <div className="bg-[#0A0A0A] text-white selection:bg-[#FF2D87]/30 font-sans overflow-x-hidden">
      <Header />

      <HeroSection />

      <BeforeAfterSection />

      <HowItWorksSection />

      <BenefitsSection />

      <ComparisonSection />

      <ThumbnailGallerySection />

      <TestimonialsSection />

      {/* <PricingSection /> */}

      <FaqSection />

      <CreatorsScroll />

      {/* FINAL CTA */}
      <section className="py-32 bg-transparent relative overflow-hidden">
        {/* <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[400px] bg-[#FF2D87]/10 rounded-full blur-[120px] pointer-events-none" /> */}
        <div className="container mx-auto px-4 relative z-10 text-center">
          <h2 className="text-4xl md:text-6xl font-bold tracking-tight mb-6">
            Ready to Go <span className="text-transparent bg-clip-text bg-gradient-to-r from-[#FF2D87] to-[#FF4D9E]">Viral?</span>
          </h2>
          <p className="text-xl text-gray-400 max-w-2xl mx-auto mb-10">
            Join 550,000+ creators who use NeamX to get more views, clicks, and subscribers.
          </p>
          <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
            <Link href="/thumbnail">
              <button className="group px-10 py-5 bg-white text-black rounded-full font-bold text-lg hover:scale-105 transition-transform flex items-center gap-3 shadow-[0_0_50px_-10px_rgba(255,255,255,0.4)]">
                Generate Thumbnail
                <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
              </button>
            </Link>
            <Link href="/pricing">
              <button className="px-10 py-5 rounded-full border border-white/10 text-gray-300 hover:bg-white/5 hover:text-white transition-colors text-lg font-medium">
                View Pricing
              </button>
            </Link>
          </div>
        </div>
      </section>


      {/* NEW: See it work demo strip */}
      {/* <SeeItWorkSection /> */}



      {/* EDIT SCROLL */}
      {/* <section className="py-24 bg-zinc-950 border-y border-white/5 overflow-hidden">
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
        <div className="w-full">
          <ThumbnailScrollLeft />
          <div className="mt-4"><ThumbnailScrollRight /></div>
        </div>
      </section> */}

      {/* ENHANCE SCROLL */}
      {/* <section className="py-24 bg-black overflow-hidden">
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
      </section> */}

      {/* KEYWORD GENERATOR SECTION */}
      {/* <section className="py-24 bg-zinc-950 border-y border-white/5 overflow-hidden">
        <div className="container mx-auto px-4 mb-12 flex flex-col md:flex-row items-end justify-between gap-6">
          <div>
            <h3 className="text-3xl md:text-5xl font-bold mb-4">AI Keywords.</h3>
            <p className="text-gray-400 max-w-md">Rank higher and grow your channel with AI-generated trending YouTube keywords.</p>
          </div>
          <Link href="/dashboard/keyword-generator">
            <button className="px-6 py-3 rounded-full border border-white/10 hover:bg-white/5 transition-colors flex items-center gap-2">
              Try Generator <ArrowRight className="w-4 h-4" />
            </button>
          </Link>
        </div>

        <div className="container mx-auto px-4">
          <div className="max-w-5xl mx-auto">
            <div className="relative group">
              <div className="relative overflow-hidden rounded-3xl bg-zinc-900/50 backdrop-blur-lg border border-white/10 p-4 shadow-2xl transition-all duration-500 group-hover:scale-[1.01]">
                <div className="absolute inset-0 bg-gradient-to-br from-[#FF2D87]/5 to-pink-500/5 opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
                <div className="relative z-10 rounded-2xl overflow-hidden">
                  <video autoPlay muted loop playsInline className="w-full" src="/demoVdo/keywordgeneratordemo.mp4"></video>
                </div>
                <div className="absolute top-8 right-8 px-4 py-2 bg-zinc-900/90 backdrop-blur-sm rounded-xl border border-white/10 shadow-lg">
                  <div className="flex items-center gap-2">
                    <Eye className="w-4 h-4 text-[#FF2D87]" />
                    <span className="text-sm font-semibold text-white">Live Demo</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <FeaturesSection />

      <div id="reviews">
        <TestimonialCarousel />
      </div> */}



      <FAQSchema faqs={[
        {
          question: "What is NeamX?",
          answer: "NeamX is a free AI thumbnail maker for YouTube. Type your video title and get a click-optimized 1280x720 thumbnail in 60 seconds. No design skills needed."
        },
        {
          question: "How does the AI generate thumbnails?",
          answer: "NeamX's AI reads your video title, analyzes the topic, mood, and niche, then generates a thumbnail trained on patterns from viral YouTube videos. The whole process takes about 60 seconds."
        },
        {
          question: "Can I use my own face in thumbnails?",
          answer: "Yes. Upload one photo of yourself and NeamX automatically places your face naturally into every thumbnail it generates — with perfect lighting and expression every time."
        },
        {
          question: "How is NeamX different from Canva or ChatGPT?",
          answer: "Canva requires manual design work. ChatGPT is a general AI tool. NeamX is built specifically for YouTube thumbnails — it generates complete, click-optimized thumbnails from just a video title in 60 seconds."
        },
        {
          question: "Is NeamX free?",
          answer: "Yes. NeamX is free with daily thumbnail generations. No credit card required to get started."
        },
        {
          question: "Do credits expire?",
          answer: "No. NeamX credits never expire. Use them whenever you need them."
        },
        {
          question: "Does NeamX work for YouTube Shorts and Instagram Reels?",
          answer: "Yes. NeamX generates thumbnails for YouTube, YouTube Shorts, and Instagram Reels."
        },
        {
          question: "Can I edit a thumbnail after generating?",
          answer: "Yes. Use text prompts to edit — type things like 'make the background space' or 'add fire effects' and the AI updates the thumbnail instantly."
        },
      ]} />

      <Footer />
    </div>
  );
}