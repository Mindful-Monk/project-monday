'use client'
import CreatorsScroll from "@/components/CreatorsScroll";
import Faq from "@/components/Faq";
import Footer from "@/components/Footer";
import Header from "@/components/Header";
import ActionPlanSection from "@/components/homepage/ActionPlanSection";
import FeaturesSection from "@/components/homepage/FeaturesSection";
import HeroSection from "@/components/homepage/HeroSection";
import TestimonialCarousel from "@/components/TestimonialCarousel";
import ThumbnailScrollLeft from "@/components/ThumbnailScrollLeft";
import ThumbnailScrollRight from "@/components/ThumbnailScrollRight";
import UpdatePopup from "@/components/UpdatePopup";
import UpdatePopup2 from "@/components/UpdatePopup2";
export default function Home() {

  return (
    <div className="relative">

      {/* <div className="w-screen hidden dark:block absolute -z-50 top-0 opacity-40" >
        <img content="fill" className="w-screen" src="/bg1.png" alt="" />
      </div> */}

      <Header />
      <div className="pt-20">
        {/* <UpdatePopup/> */}
        <HeroSection />
        <div className="flex flex-col items-center md:mt-12 mt-10" >
          <div className="relative md:my-16 my-12 text-center w-screen" >
            <ThumbnailScrollLeft />
            <ThumbnailScrollRight />
          </div>
          <div className="flex flex-col items-center md:mt-16" >
            <ActionPlanSection />
            <div className="relative md:my-16 my-12 text-center w-screen" >
              <CreatorsScroll />
            </div>
          </div>
          <FeaturesSection />
          <div className="items-center flex flex-col w-screen py-16">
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