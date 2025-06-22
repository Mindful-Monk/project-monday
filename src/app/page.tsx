'use client'
import CreatorsScroll from "@/components/CreatorsScroll";
import DarkModeBtn from "@/components/DarkModeBtn";
import Faq from "@/components/Faq";
import Footer from "@/components/Footer";
import Header from "@/components/Header";
import TestimonialCarousel from "@/components/TestimonialCarousel";
import ThumbnailScrollLeft from "@/components/ThumbnailScrollLeft";
import ThumbnailScrollRight from "@/components/ThumbnailScrollRight";
import { Button } from "@/components/ui/button";
import { ArrowRight, Layers, Sparkles, Star } from "lucide-react";
import Image from "next/image";
import Link from "next/link";

export default function Home() {
  const images = [
    "/media/1.png",
    "/media/2.png",
    "/media/3.png",
    "/media/4.png",
    "/media/5.png",
    "/media/6.png",
    "/media/7.jpeg",
  ];
  return (
    <div className="relative">

      <div className="w-screen hidden dark:block absolute -z-50 top-0 opacity-40" >
        <img content="fill" className="w-screen" src="/bg1.png" alt="" />
      </div>

      {/* Sticky Header for persistent CTA */}
      <Header />

      <div className="pt-20">

        {/* Hero Section: Clear, benefit-oriented, and with a strong CTA */}
        {/* <HeroSection /> */}
        <div className="flex flex-col items-center md:mt-12 mt-10" >

          {/* Social Proof right in the hero section */}
          <div className="flex items-center space-x-2">
            <div className="flex -space-x-4">
              <Image className="w-10 h-10 rounded-full border-2 border-white" src='/testimonialAvatar.png' width={40} height={40} alt="Creator Avatar" />
              <Image className="w-10 h-10 rounded-full border-2 border-white" src='/testimonialAvatar1.png' width={40} height={40} alt="Creator Avatar" />
              <Image className="w-10 h-10 rounded-full border-2 border-white" src='/testimonialAvatar2.png' width={40} height={40} alt="Creator Avatar" />
            </div>
            <div className="flex flex-col items-start">
              <div className="flex items-center">
                {[...Array(5)].map((_, i) => <Star key={i} className="w-4 h-4 text-yellow-400 fill-current" />)}
              </div>
              <p className="dark:text-zinc-300 text-zinc-600 text-sm">Trusted by over 400K+ creators</p>
            </div>
          </div>

          <h1 className="md:text-6xl leading-tight text-4xl font-bold md:mt-8 mt-12 text-center" > Create Viral Thumbnails <br /> in Seconds
          </h1>
          {/* <h2 className="md:text-xl text-lg dark:text-zinc-300 text-zinc-700 md:mt-5 mt-3 text-center max-w-2xl">The Most popular AI thumbnail maker</h2> */}
          <h2 className="md:text-xl text-lg dark:text-zinc-300 text-zinc-700 md:mt-5 mt-3 text-center max-w-2xl">Turn video titles into thumbnails that get clicks.</h2>

          {/* Action-oriented, first-person CTA */}
          <Link href='/dashboard' >
            <button className='bg-blue-600 hover:bg-blue-700 text-white font-bold py-3 px-8 mt-8 rounded-full text-lg transition-transform transform hover:scale-105'>
              Create Now <ArrowRight className="inline-block ml-2" />
            </button>
          </Link>


          <div className="relative md:my-16 my-12 text-center w-screen" >
            {/* <p className="text-center md:text-lg text-base font-semibold my-6 text-zinc-500" >Inspired by top creators</p> */}
            <ThumbnailScrollLeft />
            <ThumbnailScrollRight />
          </div>



          <div className="flex flex-col items-center md:mt-16" >
            {/* Clear Action Plan */}
            <div className="text-center mb-16">
              <h3 className="md:text-4xl text-2xl font-bold">Get Your Perfect Thumbnail in 3 Simple Steps</h3>
              <div className="flex flex-col md:flex-row gap-8 md:gap-12 mt-10 max-w-4xl mx-auto">
                <div className="flex-1">
                  <div className="flex items-center justify-center bg-blue-100 rounded-full w-16 h-16 mx-auto mb-4">
                    <span className="text-2xl font-bold text-blue-600">1</span>
                  </div>
                  <h4 className="text-xl font-semibold">Enter Your Title</h4>
                  <p className="text-zinc-600 dark:text-zinc-400 mt-2">Just type or paste your video title.</p>
                </div>
                <div className="flex-1">
                  <div className="flex items-center justify-center bg-blue-100 rounded-full w-16 h-16 mx-auto mb-4">
                    <span className="text-2xl font-bold text-blue-600">2</span>
                  </div>
                  <h4 className="text-xl font-semibold">Customize with AI</h4>
                  <p className="text-zinc-600 dark:text-zinc-400 mt-2">Add your face, tweak the design, and let our AI work its magic.</p>
                </div>
                <div className="flex-1">
                  <div className="flex items-center justify-center bg-blue-100 rounded-full w-16 h-16 mx-auto mb-4">
                    <span className="text-2xl font-bold text-blue-600">3</span>
                  </div>
                  <h4 className="text-xl font-semibold">Download & Go Viral</h4>
                  <p className="text-zinc-600 dark:text-zinc-400 mt-2">Get a high-resolution thumbnail ready to upload.</p>
                </div>
              </div>
            </div>

            {/* "Happy After State" Visuals */}
            <div className="relative md:my-16 my-12 text-center w-screen" >
              <p className="text-center md:text-lg text-base font-semibold my-6 text-zinc-500" >Inspired by top creators</p>
              <CreatorsScroll />
            </div>
          </div>

          {/* Benefit-Oriented Features */}
          <div className="text-center w-5/6 my-10 md:mt-16">
            <h3 className="md:text-4xl text-2xl font-bold">The AI Magic You've Been Waiting For</h3>
            <p className="md:text-lg text-base dark:text-zinc-300 text-zinc-700 mt-3">Go from idea to viral thumbnail in a flash.</p>
            <div className="flex flex-col md:flex-row md:m-16 mt-10 justify-between items-center">
              <div className="text-left md:w-5/12 space-y-5">
                <Sparkles className="w-10 h-10 text-blue-500" />
                <h4 className="md:text-3xl text-2xl font-bold">Instant High-Impact Thumbnails</h4>
                <p className="text-base md:text-lg">No design skills? No problem. Our AI generates eye-catching thumbnails that stand out and get clicks.</p>
                <Link href='/dashboard'>
                  <Button variant="link" className="text-blue-500 text-lg p-0">Start Creating <ArrowRight className="ml-2" /></Button>
                </Link>
              </div>
              <Image src='/media/feature1.png' className="rounded-2xl md:w-6/12 mt-6 md:mt-0" alt="Feature 1" width={540} height={288} />
            </div>

            <div className="flex flex-col-reverse md:flex-row md:m-16 mt-16 justify-between items-center">
              <Image src='/media/feature2.png' className="rounded-2xl md:w-6/12 mt-6 md:mt-0" alt="Feature 2" width={540} height={288} />
              <div className="text-left md:w-5/12 space-y-5">
                <Layers className="w-10 h-10 text-blue-500" />
                <h4 className="md:text-3xl text-2xl font-bold">Add Your Face, Perfectly</h4>
                <p className="text-base md:text-lg">Personalize your thumbnails by adding your own face with a single image. Our AI handles the rest.</p>
                <Link href='/dashboard'>
                  <Button variant="link" className="text-blue-500 text-lg p-0">Try it Now <ArrowRight className="ml-2" /></Button>
                </Link>
              </div>
            </div>
          </div>

          {/* More Social Proof */}
          <div className="items-center flex flex-col w-screen my-14 bg-gray-50 dark:bg-gray-800 py-16">
            <h3 className="md:text-4xl text-2xl font-bold">Creators 💙 Neamx</h3>
            <p className="md:text-lg text-base text-zinc-600 dark:text-zinc-300 mt-3">and we love them too</p>
            <TestimonialCarousel />
          </div>

          {/* FAQ Section to Address Objections */}
          <div className="items-center flex flex-col w-full md:my-16 my-12">
            <h3 className="md:text-4xl text-2xl font-bold">Your Questions, Answered</h3>
            <p className="md:text-lg text-base dark:text-zinc-300 text-zinc-700 mt-3 mx-10 text-center">Find quick and clear answers to common questions about Neamx.</p>
            <Faq />
          </div>


          <div className="w-screen">
            <Footer />
          </div>
        </div>
      </div>
    </div>
  );
}