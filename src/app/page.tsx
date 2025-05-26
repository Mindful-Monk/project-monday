import CreatorsScroll from "@/components/CreatorsScroll";
import Faq from "@/components/Faq";
import Footer from "@/components/Footer";
import TestimonialCarousel from "@/components/TestimonialCarousel";
import { Button } from "@/components/ui/button";
import Image from "next/image";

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
    <div>
      <header className='flex m-7 items-center justify-between' >
        <div className="flex" >
          <h1 className='text-white/90 text-3xl font-extrabold ' >Neam</h1>
          <Image className='' width={40} height={40} src='/logo1.png' alt=''></Image>
        </div>

        <div className="flex gap-10 list-none" >
          <li>Thumbmail</li>
          <li>Video</li>
          <li>Title</li>
          <li>Pricing</li>
          <li>About</li>
          <li>Contact</li>
        </div>
        <Button className='bg-gradient-to-br from-[#0444ce] via-[#0444ce] to-[#2463eb] hover:bg-gradient-to-br hover:from-[#033090] hover:via-[#033090] hover:to-[#033090] transition delay-50 duration-200 hover:cursor-pointer text-white py-4 rounded-4xl px-5' type="submit">

          <span className='text-sm flex items-center gap-2'> Get Started</span>

        </Button>
      </header>

      <div className="flex flex-col gap-10 items-center mt-20" >
        <span className="flex relative" >
          <Image className="w-11 h-11 rounded-full" src='/media/14.jpeg' width={70} height={70} alt="" ></Image>
          <Image className="w-11 h-11 rounded-full absolute left-8 border border-red-700" src='/media/14.jpeg' width={70} height={70} alt="" ></Image>
          <Image className="w-11 h-11 rounded-full absolute left-16 border border-yellow-400" src='/media/14.jpeg' width={70} height={70} alt="" ></Image>
          <span className="ml-20 my-auto" >Trusted by over 5K creators</span>
        </span>

        <h1 className="text-7xl font-bold mt-10" >AI for Content Creators.</h1>
        <h2 className="text-2xl font-bold mt-10" >Create videos, thumbnails, scripts & more — instantly.</h2>

        <Button className='bg-gradient-to-br from-[#0444ce] via-[#0444ce] to-[#2463eb] hover:bg-gradient-to-br hover:from-[#033090] hover:via-[#033090] hover:to-[#033090] transition delay-50 duration-200 hover:cursor-pointer text-white py-4 rounded-4xl px-5' type="submit">
          <span className='text-sm flex items-center gap-2'> Get Started</span>
        </Button>

        <div className="md:mx-5 relative my-10 text-center w-screen" >
          <span className="text-center text-zinc-500" >Used by Creators like</span>
          <CreatorsScroll />
        </div>

        <div className="text-center" >
          <span>What creators are making with NeamX</span>
          <div className="flex gap-1 my-10" >
            <Image src='/media/dashboardBanner1.png' alt="" width={640} height={360} ></Image>
            <Image src='/media/dashboardBanner1.png' alt="" width={640} height={360} ></Image>
          </div>
          <Button className='bg-gradient-to-br from-[#0444ce] via-[#0444ce] to-[#2463eb] hover:bg-gradient-to-br hover:from-[#033090] hover:via-[#033090] hover:to-[#033090] transition delay-50 duration-200 hover:cursor-pointer text-white py-4 rounded-4xl px-5' type="submit">
            <span className='text-sm flex items-center gap-2'>Explore</span>
          </Button>
        </div>


        <div className="text-center w-full my-10" >
          <span className="text-2xl"  >The AI tool you always wanted</span>
          <div className="flex m-20 justify-between"  >
            <span className="space-y-5 text-left w-1/3 " >
              <h1 className="text-5xl" >Design Thumbnails in 30 Seconds</h1>
              <p>Now With our powerful ai trained on popular social media  thumbnails</p>
              <Button className='bg-gradient-to-br from-[#0444ce] via-[#0444ce] to-[#2463eb] hover:bg-gradient-to-br hover:from-[#033090] hover:via-[#033090] hover:to-[#033090] transition delay-50 duration-200 hover:cursor-pointer text-white py-4 rounded-4xl px-5' type="submit">
                <span className='text-sm flex items-center gap-2'>Explore</span>
              </Button>
            </span>
            <Image src='/media/1.png' alt="" width={640} height={360} ></Image>
          </div>
        </div>

        <div className="text-center w-full my-5" >
          <div className="flex m-20 my-10 justify-between"  >
            <Image src='/media/1.png' alt="" width={640} height={360} ></Image>
            <span className="space-y-5 text-left w-1/3 " >
              <h1 className="text-5xl" >Design Thumbnails in 30 Seconds</h1>
              <p>Now With our powerful ai trained on popular social media  thumbnails</p>
              <Button className='bg-gradient-to-br from-[#0444ce] via-[#0444ce] to-[#2463eb] hover:bg-gradient-to-br hover:from-[#033090] hover:via-[#033090] hover:to-[#033090] transition delay-50 duration-200 hover:cursor-pointer text-white py-4 rounded-4xl px-5' type="submit">
                <span className='text-sm flex items-center gap-2'>Explore</span>
              </Button>
            </span>
          </div>
        </div>


        <div className="m-20" >
          <TestimonialCarousel/>
        </div>

        <Faq/>

        <div className="w-screen" >
          <Footer/>
        </div>







      </div>


    </div>
  );
}
