// app/about/page.tsx

import Footer from "@/components/Footer";
import Header from "@/components/Header";
import { Metadata } from "next";
import React from "react";

export const metadata: Metadata = {
  title: "About - NeamX",
  description:
    "Discover the story behind NeamX – the AI-powered tool helping content creators craft scroll-stopping thumbnails. Learn about our mission, vision, and values.",
};

const AboutPage = () => {
  return (
    <div className="px-6 md:px-20 lg:px-32 flex flex-col items-center pb-16 pt-5 space-y-16">
      <Header/>

      <section className="text-center mx-auto space-y-4">
        <h1 className="text-4xl md:text-5xl font-bold">
          Empowering Creators with AI
        </h1>
        <p className="text-gray-400 text-lg">
          NeamX is built to help creators stand out. Our AI lets you generate
          high-performing thumbnails, titles, and scripts — faster than ever.
        </p>
      </section>

      <section className=" max-w-6xl mx-auto">
        <div className="space-y-4">
          <h2 className="text-2xl font-semibold">Our Mission</h2>
          <p className="text-gray-400">
            We started NeamX to eliminate the creative block that comes with
            making thumbnails. Whether you're a YouTuber, marketer, or meme
            lord — we believe design should never slow down your content.
          </p>
        </div>

        <div className="mt-10">
          <h2 className="text-2xl mb-3 font-semibold">What We Offer</h2>
          <ul className="text-gray-400 list-disc list-inside space-y-2">
            <li>AI-generated thumbnails optimized for engagement</li>
            <li>Automatic title generation to boost clicks</li>
            <li>Multilingual support and beginner-friendly tools</li>
            <li>Commercial use options and flexible pricing</li>
          </ul>
        </div>
      </section>

      <section className="max-w-5xl mx-auto space-y-6">
        <div className="space-y-4">
          <h2 className="text-2xl font-semibold">Why NeamX?</h2>
          <p className="text-gray-400">
            Unlike generic tools, NeamX is trained on high-conversion
            thumbnails. We blend simplicity with power — giving you results in
            minutes, not hours. It's like having a creative team in your
            browser.
          </p>
        </div>

        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6 text-center">
          <div className="p-6 bg-[#161616] rounded-2xl">
            <p className="text-xl font-semibold">10K+</p>
            <p className="text-gray-500 text-sm">Creators onboard</p>
          </div>
          <div className="p-6 bg-[#161616] rounded-2xl">
            <p className="text-xl font-semibold">15K+</p>
            <p className="text-gray-500 text-sm">Thumbnails Generated</p>
          </div>
          <div className="p-6 bg-[#161616] rounded-2xl">
            <p className="text-xl font-semibold">60%</p>
            <p className="text-gray-500 text-sm">Avg. CTR Boost</p>
          </div>
          <div className="p-6 bg-[#161616] rounded-2xl">
            <p className="text-xl font-semibold">24/7</p>
            <p className="text-gray-500 text-sm">Support Available</p>
          </div>
        </div>
      </section>

      <section className="text-center text-gray-400">
        <p>
          Have questions or feedback? Reach out at{" "}
          <a
            href="mailto:support@neamx.com"
            className="text-blue-500 underline"
          >
            support@neamx.com
          </a>
        </p>
      </section>

      
      <Footer/>
    </div>
  );
};

export default AboutPage;
