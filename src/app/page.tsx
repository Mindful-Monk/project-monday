'use client'
import CreatorsScroll from "@/components/CreatorsScroll";
import EditThumbnailScrollLeft from "@/components/EditThumbnailScrollLeft";
import EnhanceThumbnailScrollRight from "@/components/EnhanceThumbnailScrollRight";
import Faq from "@/components/Faq";
import Footer from "@/components/Footer";
import Header from "@/components/Header";
import ActionPlanSection from "@/components/homepage/ActionPlanSection";
import FeaturesSection from "@/components/homepage/FeaturesSection";
import HeroSection from "@/components/homepage/HeroSection";
import MasonryGrid from "@/components/MasonryGrid";
import MasonryGrid2 from "@/components/MasonryGrid2";
import TestimonialCarousel from "@/components/TestimonialCarousel";
import ThumbnailScrollLeft from "@/components/ThumbnailScrollLeft";
import ThumbnailScrollRight from "@/components/ThumbnailScrollRight";
import UpdatePopup from "@/components/UpdatePopup";
import UpdatePopup2 from "@/components/UpdatePopup2";
import { ArrowRight, ArrowUpRight, Eye, Repeat2 } from "lucide-react";
import Link from "next/link";
import { redirect, useRouter } from "next/navigation";
export default function Home() {

  const router = useRouter()

  const youtubeCategories = [
    'all',
    'gaming',
    'vlogs',
    'fitness',
    'education',
    'sports',
    'news & politics',
    'entertainment',
    'science',
    'tutorials',
    'business',
    'finance',
    'documentary',
  ];

  const editThumbnailCategories = [
    'Add, Remove or Edit Text',
    'Add Object or Element',
    'Remove Object or Element',
    'Modify Existing Object',
    'Alter Background or Style',
    'Edit People or Faces',
  ];

  const allowedStyles = [
    { value: "3DFigurine", label: "3D Figurine", img: "/recreateImgs/3DFigurine.webp" },
    { value: "viralHug", label: "Viral Hug", img: "/recreateImgs/viralHug.webp" },
    { value: "partyHug", label: "Party Hug", img: "/recreateImgs/partyHug.webp" },
    { value: "retroRedBoy", label: "Retro Red Boy", img: "/recreateImgs/retroRedBoy.webp" },
    { value: "celebrityNightSelfie", label: "Celebrity Night Selfie", img: "/recreateImgs/celebrityNightSelfie.webp" },
    { value: "moodyMirror", label: "Moody Mirror", img: "/recreateImgs/moodyMirror.webp" },
    { value: "floatingBooks", label: "Floating Books", img: "/recreateImgs/floatingBooks.webp" },
    { value: "vintageBloomSaree", label: "Vintage Bloom Saree", img: "/recreateImgs/vintageBloomSaree.webp" },
    // { value: "vintageShadowCouple", label: "Vintage Shadow Couple", img: "/recreateImgs/vintageShadowCouple.png" },
    // { value: "garbaLook", label: "Garba Look", img: "/recreateImgs/garbaLook.png" },
    // { value: "retroSareeCouple", label: "Retro Saree Couple", img: "/recreateImgs/retroSareeCouple.png" },
    // { value: "retroRedSaree", label: "Retro Red Saree", img: "/recreateImgs/retroRedSaree.png" },
  ] as const


  const handleClick = (value: any) => {
    router.push(`/dashboard/recreate?style=${value}`)
    const templatesSection = document.getElementById('recreate-section');
    if (templatesSection) {
      templatesSection.scrollIntoView({
        behavior: 'smooth',
        block: 'start'
      });
    }
  };

  // Individual grid item component
  const StyleCard = ({ item, onClick }: any) => {
    return (
      <div
        className="cursor-pointer relative group break-inside-avoid mb-4 transform transition-all duration-500 hover:scale-[1.02] hover:z-10"
        onClick={() => onClick(item.value)}
      >
        {/* Main image container with enhanced styling */}
        <div className="relative overflow-hidden rounded-xl shadow-lg group-hover:shadow-2xl transition-all duration-500">
          <img
            src={item.img}
            alt={item.value}
            className="w-full h-auto object-cover transition-all duration-500 group-hover:scale-105"
            loading="lazy"
          />

          {/* Gradient overlay for better text readability */}
          <div className="absolute inset-0 bg-black/30 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-all duration-300" />

          {/* Shimmer effect on hover */}
          {/* <div className="absolute inset-0 -translate-x-full group-hover:translate-x-full transition-transform duration-1000 bg-gradient-to-r from-transparent via-white/20 to-transparent skew-x-12" /> */}
        </div>

        {/* Center label with enhanced styling */}
        <div className="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-all duration-300">
          <div className="text-center transform -translate-y-4 group-hover:translate-y-0 transition-transform duration-300">
            <span className="text-white text-xl font-bold drop-shadow-2xl tracking-wide">
              {item.label}
            </span>
            <div className="mt-2 flex items-center justify-center space-x-1 text-white/80">
              <Repeat2 size={16} />
              <span className="text-sm font-medium">Recreate</span>
            </div>
          </div>
        </div>

      </div>
    );
  };


  return (
    <div className="">
      <Link href='/dashboard/recreate' >
        <div className="relative w-full z-50 hover:opacity-70">
          <div className="absolute inset-0 overflow-hidden">
            <div className="absolute -top-2 -left-4 w-8 h-8 bg-purple-500/20 rounded-full blur-xl animate-float"></div>
            <div className="absolute top-4 right-8 w-6 h-6 bg-blue-500/20 rounded-full blur-lg animate-float-delayed"></div>
            <div className="absolute -bottom-1 left-1/3 w-4 h-4 bg-indigo-500/20 rounded-full blur-md animate-float"></div>
          </div>
          <div className="relative flex items-center justify-center px-4 py-3 sm:py-4">
            <div className="text-center flex items-center justify-center gap-3 text-white">
              <div className="inline-flex items-center px-3 py-1.5 rounded-full bg-gradient-to-r from-purple-600 via-purple-500 to-indigo-600 text-white text-xs font-bold uppercase tracking-wider shadow-lg shadow-purple-500/25">
                <span className="relative">
                  NEW

                </span>
              </div>
              <div className="flex items-center gap-2 text-sm sm:text-base">
                <span className="font-medium dark:text-gray-200 text-black">
                  Recreate viral images without prompts
                </span>
              </div>
              <div className="relative group">
                <ArrowUpRight className="w-4 h-4 sm:w-5 sm:h-5 text-gray-300 group-hover:text-white transition-all duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                <div className="absolute inset-0 bg-white/20 rounded-full blur-md opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
              </div>
            </div>
          </div>
        </div>
      </Link>
      
      <Header/>
      <div className="pt-20">

        {/* <UpdatePopup/> */}

        <HeroSection />

        <div className="flex flex-col items-center mt-0" >

          <div className="relative md:my-10 my-0 w-screen" >
            <div className='flex items-center justify-center text-center text-3xl md:text-7xl xl:text-6xl m-5  font-bold'>
              Generate Thumbnails
            </div>
            <div className="flex mx-5 justify-center gap-2 text-center overflow-x-scroll">
              <p
                className="text-sm md:text-xl text-gray-600 dark:text-gray-400 mb-8 leading-relaxed"
                itemProp="description"
              >
                Generate viral thumbnails with just your video title using AI in seconds.
              </p>
            </div>
            <div className="flex mb-5 justify-around gap-2 overflow-x-scroll">
              {youtubeCategories.map((category, index) => (
                <div
                  onClick={() => { redirect(`/explore/${category}`) }}
                  key={index}
                  className='md:text-base text-sm border rounded-4xl w-fit p-2 px-4 max-h-fit min-w-fit bg-zinc-100/50 dark:bg-zinc-950 hover:bg-zinc-200 dark:hover:bg-zinc-900 transition-colors duration-200 cursor-pointer'
                >
                  {category.charAt(0).toUpperCase() + category.slice(1)}
                </div>
              ))}
            </div>
            <ThumbnailScrollLeft />
            <ThumbnailScrollRight />
          </div>
          <a href="/dashboard/thumbnail-generate" className="ml-2 mt-10 md:mt-0 mb-5">
            <button className="group relative border  hover:from-purple-700 hover:to-blue-700 dark:text-white text-black font-semibold py-3 px-4 rounded-full text-base md:text-lg transition-all duration-500 transform hover:scale-[1.02] shadow-2xl hover:shadow-indigo-500/25 backdrop-blur-sm overflow-hidden">
              {/* Animated background overlay */}
              <div className="absolute inset-0 bg-gradient-to-r from-white/0 via-white/5 to-white/0 translate-x-[-100%] group-hover:translate-x-[100%] transition-transform duration-1000 ease-out"></div>

              {/* Button content */}
              <span className="relative flex items-center justify-center gap-3">
                <span className="tracking-wide ">Generate Thumbnails</span>
                <div className="w-5 h-5 rounded-full bg-white/20 flex items-center justify-center group-hover:bg-white/30 transition-colors duration-300">
                  <ArrowRight className="w-3 h-3 group-hover:translate-x-0.5 transition-transform duration-300" />
                </div>
              </span>

              {/* Subtle glow effect */}
              <div className="absolute inset-0 rounded-2xl bg-gradient-to-r from-indigo-600/20 via-purple-600/20 to-blue-600/20 blur-xl opacity-0 group-hover:opacity-100 transition-opacity duration-500 -z-10"></div>
            </button>
          </a>


          <div className="relative md:my-10 my-8 w-screen" >
            <div className={`flex items-center justify-center text-center text-4xl md:text-7xl xl:text-6xl m-5 font-bold`}>
              Edit Thumbnails
            </div>

            {/* <div className="flex m-5 justify-center gap-2 overflow-x-scroll">
              {editThumbnailCategories.map((category, index) => (
                <div
                  onClick={() => { redirect(`/explore/${category}`) }}
                  key={index}
                  className='md:text-base text-sm border rounded-4xl w-fit p-2 px-4 max-h-fit min-w-fit bg-zinc-100/50 dark:bg-zinc-950 hover:bg-zinc-200 dark:hover:bg-zinc-900 transition-colors duration-200 cursor-pointer'
                >
                  {category.charAt(0).toUpperCase() + category.slice(1)}
                </div>
              ))}
            </div> */}

            <div className="flex mx-5 justify-center gap-2 text-center overflow-x-scroll">
              <p
                className="text-sm md:text-xl text-gray-600 dark:text-gray-400 mb-8 leading-relaxed"
                itemProp="description"
              >
                Now edit your thumbnails with just your words. Change, add or remove text and elements effortlessly.
              </p>
            </div>


            <EditThumbnailScrollLeft />
          </div>

          <a href="/dashboard/thumbnail-edit" className="ml-2 mt-10 md:mt-0 mb-5">
            <button className="group relative border  hover:from-purple-700 hover:to-blue-700 dark:text-white text-black font-semibold py-3 px-4 rounded-full text-base md:text-lg transition-all duration-500 transform hover:scale-[1.02] shadow-2xl hover:shadow-indigo-500/25 backdrop-blur-sm overflow-hidden">
              {/* Animated background overlay */}
              <div className="absolute inset-0 bg-gradient-to-r from-white/0 via-white/5 to-white/0 translate-x-[-100%] group-hover:translate-x-[100%] transition-transform duration-1000 ease-out"></div>

              {/* Button content */}
              <span className="relative flex items-center justify-center gap-3">
                <span className="tracking-wide ">Edit Thumbnails</span>
                <div className="w-5 h-5 rounded-full bg-white/20 flex items-center justify-center group-hover:bg-white/30 transition-colors duration-300">
                  <ArrowRight className="w-3 h-3 group-hover:translate-x-0.5 transition-transform duration-300" />
                </div>
              </span>

              {/* Subtle glow effect */}
              <div className="absolute inset-0 rounded-2xl bg-gradient-to-r from-indigo-600/20 via-purple-600/20 to-blue-600/20 blur-xl opacity-0 group-hover:opacity-100 transition-opacity duration-500 -z-10"></div>
            </button>
          </a>



          <div className="relative md:my-10 my-8 w-screen" >
            <div className={`flex items-center justify-center text-center text-4xl md:text-7xl xl:text-6xl m-5 font-bold`}>
              Enhance Thumbnails
            </div>

            <div className="flex mx-5 justify-center gap-2 overflow-x-scroll">
              <p
                className="text-sm md:text-xl text-gray-600 dark:text-gray-400 mb-8 leading-relaxed"
                itemProp="description"
              >
                Transform boring thumbnails into click-worthy designs—in just one click.
              </p>
            </div>

            <EnhanceThumbnailScrollRight />
          </div>

          <a href="/dashboard/thumbnail-enhance" className="ml-2 mt-10 md:mt-0 mb-5">
            <button className="group relative border  hover:from-purple-700 hover:to-blue-700 dark:text-white text-black font-semibold py-3 px-4 rounded-full text-base md:text-lg transition-all duration-500 transform hover:scale-[1.02] shadow-2xl hover:shadow-indigo-500/25 backdrop-blur-sm overflow-hidden">
              {/* Animated background overlay */}
              <div className="absolute inset-0 bg-gradient-to-r from-white/0 via-white/5 to-white/0 translate-x-[-100%] group-hover:translate-x-[100%] transition-transform duration-1000 ease-out"></div>

              {/* Button content */}
              <span className="relative flex items-center justify-center gap-3">
                <span className="tracking-wide ">Enhance Thumbnails</span>
                <div className="w-5 h-5 rounded-full bg-white/20 flex items-center justify-center group-hover:bg-white/30 transition-colors duration-300">
                  <ArrowRight className="w-3 h-3 group-hover:translate-x-0.5 transition-transform duration-300" />
                </div>
              </span>

              {/* Subtle glow effect */}
              <div className="absolute inset-0 rounded-2xl bg-gradient-to-r from-indigo-600/20 via-purple-600/20 to-blue-600/20 blur-xl opacity-0 group-hover:opacity-100 transition-opacity duration-500 -z-10"></div>
            </button>
          </a>



          <div className="relative md:my-16 my-0 w-screen" >
            <div className='flex items-center justify-center text-center text-3xl md:text-7xl xl:text-6xl m-5  font-bold'>
              Recreate
              <div className="inline-flex  m-4 animate-pulse mt-6 items-center px-3 py-1.5 rounded-full bg-gradient-to-r from-purple-600 via-purple-500 to-indigo-600 text-white text-xs font-bold uppercase tracking-wider shadow-lg shadow-purple-500/25">
                <span className="relative">
                  NEW
                </span>
              </div>
            </div>
            <div className="flex m-5 justify-center gap-2 overflow-x-scroll">
              <p
                className="text-sm md:text-xl text-gray-600 dark:text-gray-400 mb-8 leading-relaxed"
                itemProp="description"
              >
                Recreate trending images in one click—no prompt needed.
              </p>
            </div>

            <div className="md:mx-15 mx-2 relative" >
              <div className="bg-gradient-to-t dark:block hidden from-black to-transparent h-full z-10 w-full absolute" ></div>
              <MasonryGrid2 >
                {allowedStyles?.map((item, index) => (
                  <StyleCard
                    key={index}
                    item={item}
                    onClick={handleClick}
                  />
                ))}
              </MasonryGrid2>
            </div>

            <div className="ml-2 mt-10 dark:absolute md:bottom-20 bottom-10 z-20 flex justify-center items-center w-full  md:mt-0 mb-5">
            <a href="/dashboard/recreate" className="ml-2 mt-10 md:mt-0 mb-5">
            <button className="group relative border  hover:from-purple-700 hover:to-blue-700 dark:text-white text-black font-semibold py-3 px-4 rounded-full text-base md:text-lg transition-all duration-500 transform hover:scale-[1.02] shadow-2xl hover:shadow-indigo-500/25 backdrop-blur-sm overflow-hidden">
              {/* Animated background overlay */}
              <div className="absolute inset-0 bg-gradient-to-r from-white/0 via-white/5 to-white/0 translate-x-[-100%] group-hover:translate-x-[100%] transition-transform duration-1000 ease-out"></div>

              {/* Button content */}
              <span className="relative flex items-center justify-center gap-3">
                <span className="tracking-wide ">Recreate Now</span>
                <div className="w-5 h-5 rounded-full bg-white/20 flex items-center justify-center group-hover:bg-white/30 transition-colors duration-300">
                  <ArrowRight className="w-3 h-3 group-hover:translate-x-0.5 transition-transform duration-300" />
                </div>
              </span>

              {/* Subtle glow effect */}
              <div className="absolute inset-0 rounded-2xl bg-gradient-to-r from-indigo-600/20 via-purple-600/20 to-blue-600/20 blur-xl opacity-0 group-hover:opacity-100 transition-opacity duration-500 -z-10"></div>
            </button>
          </a>
            </div>
          </div>




          <div className="relative md:my-4 my-2 w-screen" >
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

            <div className="flex-1 w-3/5 m-auto relative">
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




          <div className="flex flex-col items-center md:mt-16" >
            {/* <ActionPlanSection /> */}
            <div className="relative md:my-16 my-12 text-center w-screen" >
              <CreatorsScroll />
            </div>
          </div>
          <FeaturesSection />
          <div className="items-center flex flex-col w-screen ">
            <TestimonialCarousel />
          </div>
          <div className="items-center flex flex-col w-full">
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