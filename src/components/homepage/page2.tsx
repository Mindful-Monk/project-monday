'use client'
import CreatorsScroll from "@/components/CreatorsScroll";
import DarkModeBtn from "@/components/DarkModeBtn";
import Faq from "@/components/Faq";
import Footer from "@/components/Footer";
import Header from "@/components/Header";
import HeroSection from "@/components/homepage/HeroSection";
import TestimonialCarousel from "@/components/TestimonialCarousel";
import { Button } from "@/components/ui/button";
import { ArrowRight, ImageIcon, Layers, Layers2, Sparkle, Sparkles } from "lucide-react";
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

      <div className="w-screen hidden dark:block  absolute -z-50 top-0  opacity-40" >
        <img content="fill" className="w-screen" src="/bg1.png" alt="" />
      </div>

      <Header />

      <div className="pt-20">
        <DarkModeBtn />


        {/* Hero Section */}
        <HeroSection/>
        <div className="flex flex-col items-center md:mt-20 mt-14" >
          <span className="flex items-center relative" >
            <Image className="md:w-10 w-7 md:h-10 h-7 rounded-full border border-black" src='/testimonialAvatar.png' width={70} height={70} alt="" ></Image>
            <Image className="md:w-10 w-7 md:h-10 h-7 rounded-full absolute left-7 border border-black" src='/testimonialAvatar1.png' width={70} height={70} alt="" ></Image>
            <Image className="md:w-10 w-7 md:h-10 h-7 rounded-full absolute left-14 border border-black " src='/testimonialAvatar2.png' width={70} height={70} alt="" ></Image>
            <span className="ml-18 my-auto dark:text-zinc-300 md:text-sm text-xs " >Trusted by over 10K <br /> creators globally</span>
          </span>

          {/* <h1 className="md:text-7xl text-3xl font-bold md:mt-10 mt-16" >AI for Content Creators.</h1> */}
          <h1 className="md:text-7xl text-3xl font-bold md:mt-10 mt-16 text-center" >Make Viral Content <br /> in  Seconds</h1>
          <h2 className="md:text-xl text-sm dark:text-zinc-300 text-zinc-700  md:mt-7 mt-3" >Create viral thumbnails— instantly.</h2>
          {/* <h2 className="md:text-xl text-sm text-zinc-300  md:mt-7 mt-3" >Create videos, thumbnails, scripts & more — instantly.</h2> */}

          <Link href='/dashboard' >
            <button className='bg-gradient-to-br from-[#0444ce] via-[#0444ce] to-[#2463eb] hover:cursor-pointer hover:bg-gradient-to-br transition delay-50 duration-20 hover:from-[#033090] hover:via-[#033090] hover:to-[#033090] text-white py-3 mt-10 rounded-4xl px-5'>
              <span className='md:text-base text-xs flex items-center gap-2'> Get Started <img className="hidden md:block size-5 invert" src="right-arrow.png" alt="" /></span>
            </button>
          </Link>

          <div className="relative md:my-10 mt-10  md:mt-28 text-center w-screen" >
            <span className="text-center md:text-base text-sm font-semibold my-10 text-zinc-500" >Inspired by creators</span>
            <CreatorsScroll />
          </div>
        </div>


        
        <div className="flex flex-col items-center md:mt-20 mt-10" >
          <div className="text-center mb-20" >
            <span className="md:text-3xl text-xl font-bold" >See the results</span>
            <p className="md:text-lg text-sm dark:text-zinc-300 text-zinc-700   md:my-3 my-1" >Explore what creators are creating with Neamx</p>
            <div className=" hidden dark:flex items-center gap-1 md:my-10 my-5" >
              <Image src='/media/dashboardBanner2.png' alt="" width={600} height={360} ></Image>
              <Image className="md:block hidden" src='/media/dashboardBanner1.png' alt="" width={600} height={360} ></Image>
            </div>
            <div className="flex dark:hidden items-center gap-1 md:my-10 my-5" >
              <Image src='/media/dashboardBanner2-5-min.png' alt="" width={600} height={360} ></Image>
              <Image className="md:block hidden" src='/media/dashboardBanner2-4-min.png' alt="" width={600} height={360} ></Image>
            </div>
            <Link href='/explore' >
              <button className='bg-gradient-to-br from-[#ffffff] via-[#ffffff] to-[#e0dfdf] hover:cursor-pointer hover:bg-gradient-to-br transition delay-50 duration-20 hover:from-[#b5b5b5] hover:via-[#aaaaab] hover:to-[#909090] text-black py-3 rounded-4xl px-6'>
                <span className='md:text-sm text-xs flex items-center gap-2'> Explore </span>
              </button>
            </Link>
          </div>


          <div className="text-center w-5/6 my-10 md:mt-20 mt-3" >
            <span className="md:text-3xl text-xl font-bold"  >The AI You've Been Waiting For</span>
            <p className="md:text-lg text-sm text-zinc-300  mt-3" >Just type, click, done.</p>
            <div className="flex flex-col md:flex-row md:m-20 mt-10 justify-between"  >
              <Image src='/media/feature1.png' className="rounded-4xl md:hidden block" alt="" width={540} height={288} ></Image>
              <span className="space-y-7 text-left md:w-6/12" >
                <Sparkles />
                <h1 className="md:text-3xl text-xl font-bold" >Design Thumbnails in Seconds</h1>
                <p className="text-sm md:text-base" >Turn your video title into an eye-catching, viral thumbnail — in seconds. No design skills needed.</p>
                <Link href='/dashboard' >
                  <button className='bg-gradient-to-br from-[#0444ce] via-[#0444ce] to-[#2463eb] hover:cursor-pointer hover:bg-gradient-to-br transition delay-50 duration-20 hover:from-[#033090] hover:via-[#033090] hover:to-[#033090] text-white py-3 rounded-4xl px-5'>
                    <span className='md:text-sm text-xs flex items-center gap-2'> Get Started</span>
                  </button>
                </Link>
              </span>
              <Image src='/media/feature1.png' className="rounded-4xl hidden md:block " alt="" width={540} height={288} ></Image>
            </div>


            <div className="flex flex-col md:flex-row md:m-20 mt-20 justify-between"  >
              <Image src='/media/feature2.png' className="rounded-4xl" alt="" width={540} height={288} ></Image>
              <span className="space-y-7 text-left md:w-6/12" >
                <Layers />
                <h1 className="md:text-3xl text-xl font-bold" >Use Custom Faces in Thumbnails</h1>
                <p className="text-sm md:text-base" >Easily personalize thumbnails by adding your own face. Upload a single image—no training or multiple photos required.</p>
                <Link href='/dashboard' >
                  <button className='bg-gradient-to-br from-[#0444ce] via-[#0444ce] to-[#2463eb] hover:cursor-pointer hover:bg-gradient-to-br transition delay-50 duration-20 hover:from-[#033090] hover:via-[#033090] hover:to-[#033090] text-white py-3 rounded-4xl px-5'>
                    <span className='md:text-sm text-xs flex items-center gap-2'> Get Started</span>
                  </button>
                </Link>
              </span>
            </div>
          </div>



          <div className="items-center flex flex-col w-screen my-14" >
            <span className="md:text-3xl text-xl font-bold"  >Creators 💙 Neamx</span>
            <p className="md:text-lg text-sm dark:text-zinc-300 text-zinc-700  mt-3 " >and we love them too</p>

            <TestimonialCarousel />
          </div>

          <div className="items-center flex flex-col w-full md:my-20 my-14" >
            <span className="md:text-3xl text-xl font-bold"  >Frequently Asked Questions</span>
            <p className="md:text-lg text-sm dark:text-zinc-300 text-zinc-700  mt-3 mx-10" >Find quick and clear answers to the most common questions about Neamx</p>

            <Faq />
          </div>


          <div className="w-screen" >
            <Footer />
          </div>







        </div>
      </div>


    </div>
  );
}
