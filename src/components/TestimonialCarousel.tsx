'use client'

import React from 'react';
import { Star, CheckCircle, TrendingUp, Twitter } from 'lucide-react';
import Image from 'next/image';

const testimonials = [
  {
    content: "NeamX literally saved me hours every week. I now create scroll-stopping thumbnails in minutes that get 300% more clicks!",
    name: "Jordan Kim",
    role: "Tech Reviewer",
    metric: "300% more clicks",
    image: "/testimonials/testimonial5.jpg"
  },
  {
    content: "My client content looks 10x more polished now. This AI thumbnail maker is a game-changer.",
    name: "Lena Ortiz",
    role: "Instagram Coach",
    metric: "10x ROI",
    image: "/testimonials/testimonial4.jpg"
  },
  {
    content: "Thumbnails that pop, titles that hook, and I didn't have to touch Photoshop. NeamX is all I need.",
    name: "Chris Dawson",
    role: "Gaming Streamer",
    metric: "Zero Photoshop",
    image: "/testimonials/testimonial6.jpg"
  },
  {
    content: "I launched my channel using NeamX. First 5 videos hit over 10K views — results speak for themselves.",
    name: "Riya Mehta",
    role: "Finance Creator",
    metric: "10K+ Views",
    image: "/testimonials/testimonial2.jpg"
  },
  {
    content: "I've tried all the AI tools. NeamX stands out with speed and accuracy that drives real engagement.",
    name: "Daniel Okoye",
    role: "AI Influencer",
    metric: "Best Accuracy",
    image: "/testimonials/testimonial1.jpg"
  },
  {
    content: "NeamX gave my music content the professional edge it needed to go viral.",
    name: "Ethan Brooks",
    role: "Musician",
    metric: "Viral Growth",
    image: "/testimonials/testimonial3.jpg"
  }
];

const Testimonials = () => {
  return (
    <section className="py-24 relative overflow-hidden bg-black text-white">

      {/* Background Gradients */}
      <div className="absolute top-0 left-0 w-full h-full bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-purple-900/20 via-black to-black pointer-events-none" />

      <div className="container mx-auto px-4 relative z-10">

        {/* Header */}
        <div className="text-center mb-16">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-blue-500/10 text-blue-400 text-xs font-bold uppercase tracking-wider mb-4 border border-blue-500/20">
            <Star className="w-3 h-3 fill-blue-400" />
            <span>Wall of Love</span>
          </div>
          <h2 className="text-4xl md:text-5xl font-bold mb-6">Loved by Creators. <br /><span className="text-gray-500">Built for Growth.</span></h2>
          <p className="text-gray-400 text-lg max-w-2xl mx-auto">
            Join 450,000+ creators who trust NeamX to drive their click-through rates.
          </p>
        </div>

        {/* Grid Layout (Better than Carousel) */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {testimonials.map((t, i) => (
            <TestimonialCard key={i} data={t} index={i} />
          ))}
        </div>

      </div>
    </section>
  );
};

const TestimonialCard = ({ data, index }: { data: any, index: number }) => (
  <div
    className="group relative p-6 rounded-2xl bg-zinc-900/50 border border-white/10 hover:border-purple-500/30 transition-all duration-300 hover:-translate-y-1"
  >
    {/* Glow on Hover */}
    <div className="absolute inset-0 bg-gradient-to-br from-purple-500/5 to-blue-500/5 opacity-0 group-hover:opacity-100 transition-opacity rounded-2xl" />

    {/* Header: User Info */}
    <div className="flex items-center gap-4 mb-4 relative z-10">
      <div className="relative w-12 h-12 rounded-full overflow-hidden border border-white/10">
        <Image src={data.image} alt={data.name} fill className="object-cover" />
      </div>
      <div>
        <div className="flex items-center gap-1">
          <h4 className="font-bold text-white text-sm">{data.name}</h4>
          <CheckCircle className="w-3 h-3 text-blue-500 fill-blue-500/20" />
        </div>
        <p className="text-xs text-gray-500">{data.role}</p>
      </div>

      {/* Platform Icon (Optional) */}
      <Twitter className="w-4 h-4 text-gray-600 ml-auto" />
    </div>

    {/* Content */}
    <p className="text-gray-300 text-sm leading-relaxed mb-6 relative z-10">
      "{data.content}"
    </p>

    {/* Metric Badge */}
    <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-lg bg-green-500/10 border border-green-500/20 relative z-10">
      <TrendingUp className="w-3 h-3 text-green-400" />
      <span className="text-xs font-bold text-green-400">{data.metric}</span>
    </div>

  </div>
);

export default Testimonials;