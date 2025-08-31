import React, { useState, useEffect } from 'react';
import { ArrowRight, Star, Play, Sparkles, CheckCircle, Users, TrendingUp } from 'lucide-react';
import Image from 'next/image';
import Demo from './Demo';
import { Roboto } from "next/font/google";

const roboto = Roboto({
  weight: "600",
  subsets: ["latin"],
});

const NeamXHeroSection = () => {
  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {
    setIsVisible(true);
  }, []);

  // Clean avatar placeholders
  const avatars = [
    { src: "/media/testimonialAvatar2.webp", gradient: "from-purple-500 to-blue-500" },
    { src: "/media/testimonialAvatar4.webp", gradient: "from-cyan-500 to-purple-500" },
    { src: "/media/testimonialAvatar3.webp", gradient: "from-blue-500 to-cyan-500" },
  ];

  return (
    <section className="relative max-w-screen flex items-center justify-center px-4 md:pt-20 py-5 ">
      {/* Animated Background Elements */}
      <div className="absolute top-0 left-1/4  hidden md:block w-96 h-96 bg-gradient-to-r from-purple-400/20 to-blue-400/20 rounded-full blur-3xl animate-pulse" />
      <div className="absolute hidden md:block bottom-0 right-1/4 w-80 h-80 bg-gradient-to-r from-pink-400/20 to-purple-400/20 rounded-full blur-3xl animate-pulse delay-1000" />


      <div className="relative z-10 text-center">

        {/* Social Proof */}
        <div className={`flex items-center justify-center mb-8 transform transition-all duration-700 ${isVisible ? 'translate-y-0 opacity-100' : 'translate-y-4 opacity-0'}`}>
          <div className="flex items-center space-x-4 px-6 py-3 rounded-full bg-white/70 dark:bg-gray-800/70 backdrop-blur-sm border border-gray-200/50 dark:border-gray-700/50 shadow-lg">

            {/* Avatar Stack */}
            <div className="flex -space-x-2">
              {avatars.map((avatar, index) => (
                <div
                  key={index}
                  className={`w-10 h-10 rounded-full bg-gradient-to-r ${avatar.gradient} border-2 border-white dark:border-gray-700 flex items-center justify-center text-white text-xs font-semibold shadow-sm`}
                >
                  <Image className="w-fit h-fit rounded-full border-2 border-white" src={avatar.src} width={40} height={40} alt="Creator Avatar" />

                </div>
              ))}
              {/* <div className="w-10 h-10 rounded-full bg-gray-100 dark:bg-gray-700 border-2 border-white dark:border-gray-700 flex items-center justify-center text-gray-600 dark:text-gray-300 text-xs font-semibold">
                +7K
              </div> */}
            </div>

            {/* Rating and Trust */}
            <div className="flex flex-col items-start">
              <div className="flex items-center space-x-1">
                {[...Array(5)].map((_, i) => (
                  <Star key={i} className="w-4 h-4 text-yellow-400 fill-current" />
                ))}
              </div>
              <p className="md:text-sm text-xs text-gray-600 dark:text-gray-300 font-medium">
                Trusted by over 400K+ creators
              </p>
            </div>
          </div>
        </div>

        {/* Main Headline */}
        <div className={`mb-6 transform transition-all duration-700 delay-200 ${isVisible ? 'translate-y-0 opacity-100' : 'translate-y-4 opacity-0'}`}>
          {/* <h1 className="text-5xl md:text-7xl font-extrabold leading-tight text-gray-900 dark:text-white mb-4">
            Create Viral Thumbnails
            <br />
            <span className="bg-gradient-to-r from-purple-600 to-blue-600 dark:from-purple-400 dark:to-blue-400 bg-clip-text text-transparent">
              in Seconds
            </span>
          </h1> */}
          <h1 className={`${roboto.className}  text-5xl font-rob md:text-8xl font-extrabold leading-tight text-gray-900 dark:text-white mb-4`}>
            
            <span className="bg-gradient-to-r from-purple-600 to-blue-600 dark:from-purple-400 dark:to-blue-400 bg-clip-text text-transparent">
            Most Popular <br />
            </span>
            Thumbnail Maker
          </h1>
        </div>

        {/* Subtitle */}
        <div className={`mb-8 transform transition-all duration-700 delay-300 ${isVisible ? 'translate-y-0 opacity-100' : 'translate-y-4 opacity-0'}`}>
        <p className="text-xl md:text-2xl text-gray-400 mb-8">
  Turn video titles into thumbnails that get clicks.
</p>

        </div>

        {/* CTA Button */}
        <div className={`mb-12 transform transition-all duration-700 delay-400 ${isVisible ? 'translate-y-0 opacity-100' : 'translate-y-4 opacity-0'}`}>
          <a href="/dashboard">
            <button className="group bg-gradient-to-r from-purple-600 to-blue-600 hover:from-purple-700 hover:to-blue-700 text-white font-bold py-4 px-8 rounded-full text-lg transition-all duration-300 transform hover:scale-105 shadow-lg hover:shadow-xl">
              <span className="flex items-center justify-center gap-2">
                Create Now
                <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
              </span>
            </button>
          </a>

          {/* Trust indicators */}
          <div className="flex items-center justify-center gap-6 mt-6 md:text-sm text-xs text-gray-500 dark:text-gray-400">
            <div className="flex items-center gap-1">
              <CheckCircle className="w-4 h-4 text-green-500" />
              <span>Affordable Pricing</span>
            </div>
            <div className="flex items-center gap-1">
              <CheckCircle className="w-4 h-4 text-green-500" />
              <span>Trusted Quality</span>
            </div>
          </div>
        </div>

        {/* Demo Preview */}
        {/* <div className={`max-w-6xl mx-auto transform transition-all mt-24 duration-700 delay-500 ${isVisible ? 'translate-y-0 opacity-100' : 'translate-y-4 opacity-0'}`}> */}
          {/* <div className="relative rounded-2xl bg-white/60 dark:bg-gray-800/60 backdrop-blur-sm border border-gray-200/50 dark:border-gray-700/50 shadow-2xl overflow-hidden"> */}

            {/* Demo Video Placeholder */}
            {/* <div className="relative aspect-video bg-gradient-to-br from-gray-50 to-gray-100 dark:from-gray-800 dark:to-gray-700 flex items-center justify-center">
              <div className="text-center">
                <div className="w-20 h-20 rounded-full bg-white/90 dark:bg-gray-800/90 backdrop-blur-sm flex items-center justify-center shadow-lg mb-4 mx-auto hover:scale-110 transition-transform cursor-pointer">
                  <Play className="w-8 h-8 text-purple-600 ml-1" />
                </div>
                <p className="text-lg font-semibold text-gray-800 dark:text-gray-200 mb-2">
                  See AI Create Thumbnails
                </p>
                <p className="text-sm text-gray-600 dark:text-gray-400">
                  Watch how we turn titles into viral thumbnails
                </p>
              </div>
            </div> */}

            {/* Demo UI Bar */}
            {/* <div className="px-6 py-4 bg-white/80 dark:bg-gray-800/80 backdrop-blur-sm border-t border-gray-200/50 dark:border-gray-700/50">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="flex gap-2">
                    <div className="w-3 h-3 rounded-full bg-red-400"></div>
                    <div className="w-3 h-3 rounded-full bg-yellow-400"></div>
                    <div className="w-3 h-3 rounded-full bg-green-400"></div>
                  </div>
                  <span className="text-sm text-gray-600 dark:text-gray-400">
                    AI Thumbnail Generator
                  </span>
                </div>
                <div className="flex items-center gap-2">
                  <Sparkles className="w-4 h-4 text-purple-600" />
                  <span className="text-sm font-medium text-purple-600 dark:text-purple-400">
                    AI Powered
                  </span>
                </div>
              </div>
            </div> */}
            {/* <Demo /> */}
          {/* </div> */}

          {/* Floating Stats */}
          {/* <div className="flex flex-wrap justify-center gap-4 mt-8">
            <div className="md:flex items-center gap-2 px-4 py-2 rounded-full bg-white/70 dark:bg-gray-800/70 backdrop-blur-sm border border-gray-200/50 dark:border-gray-700/50 shadow-md"> */}
              {/* <Users className="w-4 h-4 text-blue-600" /> */}
              {/* <span className="text-sm font-bold text-gray-700 dark:text-gray-300">Turn your own video title into a thumbnail</span>
              <a className='mx-2' href="/dashboard">
                <button className="group bg-gradient-to-r from-purple-600 to-blue-600 hover:from-purple-700 hover:to-blue-700 text-white font-bold py-2 px-5 rounded-full transition-all duration-300 transform hover:scale-105 shadow-lg hover:shadow-xl">
                  <span className="flex text-sm items-center justify-center gap-2">
                    Log in */}
                    {/* <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" /> */}
                  {/* </span>
                </button>
              </a>
            </div> */}
            {/* <div className="flex items-center gap-2 px-4 py-2 rounded-full bg-white/70 dark:bg-gray-800/70 backdrop-blur-sm border border-gray-200/50 dark:border-gray-700/50 shadow-md">
              <TrendingUp className="w-4 h-4 text-green-600" />
              <span className="text-sm font-medium text-gray-700 dark:text-gray-300">700K+ Generated</span>
            </div>
            <div className="flex items-center gap-2 px-4 py-2 rounded-full bg-white/70 dark:bg-gray-800/70 backdrop-blur-sm border border-gray-200/50 dark:border-gray-700/50 shadow-md">
              <Star className="w-4 h-4 text-yellow-500" />
              <span className="text-sm font-medium text-gray-700 dark:text-gray-300">4.9/5 Rating</span>
            </div> */}
          {/* </div> */}
        {/* </div> */}
      </div>
    </section>
  );
};

export default NeamXHeroSection;