import Image from 'next/image'
import Link from 'next/link'
import CreatorsScroll from '../CreatorsScroll'
import { ArrowRight, DollarSign, Play, Star, Users } from 'lucide-react'
import { motion, AnimatePresence } from 'framer-motion';
import HeroImage from './HeroImage';
import ThumbnailScrollLeft from '../ThumbnailScrollLeft';
import ThumbnailScrollRight from '../ThumbnailScrollRight';

const HeroSection = () => {

    const stats = [
        { icon: Play, label: "Views", value: "3.6M", color: "text-blue-500" },
        { icon: DollarSign, label: "Revenue", value: "$200K", color: "text-green-500" },
        { icon: Users, label: "Subscribers", value: "122K", color: "text-purple-500" }
      ];
      
    return (
        <div className="flex flex-col pl-30 md:pt-12 pt-10" >

            {/* social proof */}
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
                    <p className="dark:text-zinc-300 text-zinc-600 text-sm">Trusted by over 400,000+ creators</p>
                </div>
            </div>

            {/* headlines, cta */}
            <div className='flex'>
                <div>
                    <h1 className="md:text-6xl text-5xl font-bold md:mt-8 mt-12" >Create Viral Thumbnails <br /> in Seconds</h1>
                    <h2 className="md:text-xl text-lg dark:text-zinc-300 text-zinc-700 md:mt-9 mt-3 max-w-2xl">Stop wasting time on design. Turn your video titles into click-worthy <br />thumbnails that get more views.</h2>
                    <Link href='/dashboard' >
                        <button className='bg-blue-600 hover:bg-blue-700 text-white font-bold py-3 px-8 mt-10 rounded-full text-lg transition-transform transform hover:scale-105'>
                            Create My Viral Thumbnail <ArrowRight className="inline-block ml-2" />
                        </button>
                    </Link>
                </div>
                {/* <Image className='ml-50' height={200} width={400} alt='' src='/media/custoer1.png'></Image> */}
                <div className='ml-50' >

                <HeroImage/>
                </div>
            </div>


            <div className="relative md:my-16 my-12 text-center w-screen" >
            <p className="text-center md:text-lg text-base font-semibold my-6 text-zinc-500" >Inspired by top creators</p>
            <ThumbnailScrollLeft/>
            <ThumbnailScrollRight/>
          </div>



        </div>
    )
}

export default HeroSection