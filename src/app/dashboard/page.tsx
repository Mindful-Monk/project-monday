'use client'
import Header from '@/components/Header'
import Sidebar from '@/components/Sidebar'
import { Button } from '@/components/ui/button'
import { signOut, useSession } from 'next-auth/react'
import React from 'react'
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from "@/components/ui/breadcrumb"
import { Camera, ImageIcon, Palette, Sparkles, Stars, TrendingUp, Video } from 'lucide-react'
import Image from 'next/image'
import ExploreImages from '@/components/ExploreImages'
import Link from 'next/link'

const page = () => {

  function handleLogout() {

    signOut();
  }


  const { data: session } = useSession()

  return (
    <Sidebar>
      <div className='w-screen mr-10' >

        <div className='flex   md:my-4 my-2 justify-between items-center'>
          <Breadcrumb className='w-fit hidden md:block' >
            <BreadcrumbList>
              <BreadcrumbItem>
                <BreadcrumbPage>Dashboard</BreadcrumbPage>
              </BreadcrumbItem>
            </BreadcrumbList>
          </Breadcrumb>
          <div className='md:hidden' >

          </div>
          <Link href='/pricing'>
            <button className='bg-gradient-to-br from-[#0444ce] via-[#0444ce] to-[#2463eb] hover:bg-gradient-to-br hover:from-[#033090] hover:via-[#033090] hover:to-[#033090] transition delay-50 duration-200 hover:cursor-pointer text-white py-2 rounded-4xl px-5 flex gap-2'>
              <span className='text-sm flex items-center gap-1'> <Sparkles width={17} />{session?.user.credits}</span>

              <span className='text-sm opacity-40 flex items-center gap-2'>|</span>
              <span className='text-sm flex items-center gap-2'> Upgrade</span>

            </button>
          </Link>

        </div>


        {/* <div className='w-full mb-10 mt-10 relative flex justify-between rounded-2xl  bg-[#052249]' >
          <div className='absolute rounded-2xl flex p-10 flex-col justify-center  bg-gradient-to-r from-[#052249] via-[#052249] to-transparen h-full w-5/6 '   >

            <h1 className='md:text-4xl text-xl' >AI for Content Creators</h1>
            <h1 className='text-xl' >Start Now</h1>
          </div>

          <Image width={512} className='rounded-2xl m-2 ml-0 md:block hidden' height={288} src="/media/dashboardBanner1.png" alt="" />
          <Image width={512} className='rounded-2xl m-2 ml-0 md:block hidden' height={288} src="/media/dashboardBanner1.png" alt="" />
          <div className='md:block hidden'></div>
          <Image width={512} className='rounded-2xl m-2 ml-0 md:w-auto md:h-auto w-60 h-40 right-0 ' height={288} src="/media/dashboardBanner1.png" alt="" />
        </div> */}

        {/* Hero Banner Section */}
        <div className='mx-4 mb-12 mt-8 relative overflow-hidden rounded-3xl bg-gradient-to-r from-indigo-600 via-purple-600 to-pink-600 shadow-2xl'>
          <div className='absolute inset-0 bg-gradient-to-r from-black/50 via-transparent to-black/30'></div>
          <div className='absolute inset-0 bg-[url("data:image/svg+xml,%3Csvg width="60" height="60" viewBox="0 0 60 60" xmlns="http://www.w3.org/2000/svg"%3E%3Cg fill="none" fill-rule="evenodd"%3E%3Cg fill="%23ffffff" fill-opacity="0.1"%3E%3Ccircle cx="30" cy="30" r="2"/%3E%3C/g%3E%3C/g%3E%3C/svg%3E")]'></div>

          <div className='relative z-10 p-8 md:p-12 flex flex-col md:flex-row items-center justify-between'>
            <div className='flex-1 mb-6 md:mb-0'>
              <h1 className='text-4xl md:text-6xl font-bold text-white mb-4 animate-fadeInUp'>
                AI-Powered
                <span className='block bg-gradient-to-r from-yellow-400 to-orange-400 bg-clip-text text-transparent'>
                  Content Creation
                </span>
              </h1>
              <p className='text-xl text-white/90 mb-6 animate-fadeInUp animation-delay-200'>
                Transform your ideas into stunning visuals with cutting-edge AI technology
              </p>
              {/* <div className='flex gap-4 animate-fadeInUp animation-delay-400'>
                <button className='bg-white/20 backdrop-blur-sm text-white px-6 py-3 rounded-xl hover:bg-white/30 transition-all duration-300 flex items-center gap-2'>
                  <Stars className='w-5 h-5' />
                  Get Started
                </button>
                <button className='border border-white/30 text-white px-6 py-3 rounded-xl hover:bg-white/10 transition-all duration-300'>
                  Learn More
                </button>
              </div> */}
            </div>

            <div className='flex-shrink-0 relative'>
              <div className='w-64 md:w-96 relative animate-float'>
                <div className='absolute inset-0 bg-gradient-to-r from-blue-400 to-purple-500 rounded-full blur-xl opacity-50'></div>
                <div className='relative z-10 w-full h-full bg-gradient-to-br p-1 from-white/20 to-white/5 rounded-2xl backdrop-blur-sm border border-white/20 flex items-center justify-center'>
                  <Image className='rounded-2xl' alt='' width={700} height={300} src='/Unknown-34.jpg'></Image>
                </div>
              </div>
            </div>
          </div>
        </div>




        {/* Featured Tools Section */}
        <div className='px-6 mb-12'>
          <div className='flex items-center gap-3 mb-8'>
            <div className='w-1 h-8 bg-gradient-to-b from-blue-500 to-purple-500 rounded-full'></div>
            <h2 className='text-3xl font-bold text-slate-800 dark:text-white'>Featured Tools</h2>
            <TrendingUp className='w-6 h-6 text-blue-500 animate-bounce' />
          </div>

          <div className='grid grid-cols-1 md:grid-cols-2 h-fit lg:grid-cols-3 gap-8'>
            {/* Enhanced Thumbnail Generator Card */}
            <Link href='/dashboard/thumbnail-generate'>
              <div className='group relative overflow-hidden rounded-3xl border border-white/20 shadow-xl hover:shadow-2xl transition-all duration-500 transform hover:scale-100 hover:-translate-y-2 bg-gradient-to-br from-white/80 to-white/60 dark:from-slate-800/80 dark:to-slate-700/60 backdrop-blur-sm'>
                <div className='absolute inset-0 bg-gradient-to-br from-blue-500/20 via-purple-500/20 to-pink-500/20 opacity-0 group-hover:opacity-100 transition-opacity duration-500'></div>

                <div className='relative z-10 p-6'>
                  <div className='w-full h-48 bg-gradient-to-br from-blue-100 to-purple-100 dark:from-blue-900/50 dark:to-purple-900/50 rounded-2xl mb-4 flex items-center justify-center relative overflow-hidden'>

                    {/* <ImageIcon className='w-16 h-16 text-blue-600 relative z-10 group-hover:scale-110 transition-transform duration-300' /> */}
                    <Image alt='' width={400} height={200} src='/Screenshot-1.png' ></Image>
                    <div className='absolute top-4 right-4 w-8 h-8 bg-gradient-to-br from-yellow-400 to-orange-500 rounded-full flex items-center justify-center'>
                      <Sparkles className='w-4 h-4 text-white animate-spin' />
                    </div>
                  </div>

                  <h3 className='text-2xl font-bold text-slate-800 dark:text-white mb-2 group-hover:text-blue-600 transition-colors duration-300'>
                    Generate Thumbnail
                  </h3>
                  {/* <p className='text-slate-600 dark:text-slate-300 mb-4'>
                    Create eye-catching thumbnails with AI intelligence
                  </p> */}

                  <div className='flex items-center justify-between'>
                    <div className='flex items-center gap-2'>
                      <div className='w-2 h-2 bg-green-500 rounded-full animate-pulse'></div>
                      <span className='text-sm text-slate-600 dark:text-slate-400'>Ready to use</span>
                    </div>
                    <div className='w-8 h-8 bg-gradient-to-r from-blue-500 to-purple-500 rounded-full flex items-center justify-center group-hover:rotate-12 transition-transform duration-300'>
                      <Palette className='w-4 h-4 text-white' />
                    </div>
                  </div>
                </div>
              </div>
            </Link>



            {/* Enhanced Thumbnail Generator Card */}
            <Link href='/dashboard/thumbnail-enhance'>
              <div className='group relative overflow-hidden rounded-3xl border border-white/20 shadow-xl hover:shadow-2xl transition-all duration-500 transform hover:scale-100 hover:-translate-y-2 bg-gradient-to-br from-white/80 to-white/60 dark:from-slate-800/80 dark:to-slate-700/60 backdrop-blur-sm'>
                <div className='absolute inset-0 bg-gradient-to-br from-green-500/20 via-blue-500/20 to-purple-500/20 opacity-0 group-hover:opacity-100 transition-opacity duration-500'></div>

                <div className='relative z-10 p-6'>
                  <div className='w-full h-48 bg-gradient-to-br from-green-100 to-blue-100 dark:from-green-900/50 dark:to-blue-900/50 rounded-2xl mb-4 flex items-center justify-center relative overflow-hidden'>

                    {/* <ImageIcon className='w-16 h-16 text-blue-600 relative z-10 group-hover:scale-110 transition-transform duration-300' /> */}
                    <Image alt='' width={400} height={200} src='/Enhance-Thumbnail.png' ></Image>
                    {/* <div className='absolute top-4 right-4 w-10 h-10 bg-gradient-to-br from-green-400 to-blue-500 rounded-full flex items-center justify-center'>
                    <span className='text-xs text-white font-bold'>NEW</span>
                  </div> */}

                    <div className=" absolute top-4 animate-pulse right-4 bg-gradient-to-r from-yellow-200 to-orange-300 text-black text-xs px-2 py-1 rounded-full font-bold">
                      New
                    </div>
                  </div>

                  <h3 className='text-2xl font-bold text-slate-800 dark:text-white mb-2 group-hover:text-blue-600 transition-colors duration-300'>
                    Enhance Thumbnail
                  </h3>
                  {/* <p className='text-slate-600 dark:text-slate-300 mb-4'>
                    Create eye-catching thumbnails with AI intelligence
                  </p> */}

                  <div className='flex items-center justify-between'>
                    <div className='flex items-center gap-2'>
                      <div className='w-2 h-2 bg-green-500 rounded-full animate-pulse'></div>
                      <span className='text-sm text-slate-600 dark:text-slate-400'>Ready to use</span>
                    </div>
                    <div className='w-8 h-8 bg-gradient-to-r from-green-500 to-blue-500 rounded-full flex items-center justify-center group-hover:rotate-12 transition-transform duration-300'>
                      <Video className='w-4 h-4 text-white' />
                    </div>
                  </div>
                </div>
              </div>
            </Link>

          </div>
        </div>







        {/* Additional Tool Cards */}
        {/* <div className='group relative overflow-hidden rounded-3xl border border-white/20 shadow-xl hover:shadow-2xl transition-all duration-500 transform hover:scale-100 hover:-translate-y-2 bg-gradient-to-br from-white/80 to-white/60 dark:from-slate-800/80 dark:to-slate-700/60 backdrop-blur-sm'>
              <div className='absolute inset-0 bg-gradient-to-br from-green-500/20 via-blue-500/20 to-purple-500/20 opacity-0 group-hover:opacity-100 transition-opacity duration-500'></div>

              <div className='relative z-10 p-6'>
                <div className='w-full h-48 bg-gradient-to-br from-green-100 to-blue-100 dark:from-green-900/50 dark:to-blue-900/50 rounded-2xl mb-4 flex items-center justify-center relative overflow-hidden'> */}
        {/* <div className='absolute inset-0 bg-gradient-to-br from-green-500/20 to-blue-500/20'></div> */}
        {/* <Video className='w-16 h-16 text-green-600 relative z-10 group-hover:scale-110 transition-transform duration-300' /> */}
        {/* <Image alt='' width={400} height={200} src='/Enhance-Thumbnail.png' ></Image>
                  <div className='absolute top-4 right-4 w-8 h-8 bg-gradient-to-br from-green-400 to-blue-500 rounded-full flex items-center justify-center'>
                    <span className='text-xs text-white font-bold'>NEW</span>
                  </div>
                </div> */}

        {/* <h3 className='text-2xl font-bold text-slate-800 dark:text-white group-hover:text-green-600 transition-colors duration-300'> */}
        {/* Enhance Thumbnail
                </h3> */}
        {/* <p className='text-slate-600 dark:text-slate-300 mb-4'>
                  Professional video editing powered by artificial intelligence
                </p> */}

        {/* <div className='flex items-center justify-between'>
                  <div className='flex items-center gap-2'>
                    <div className='w-2 h-2 bg-yellow-500 rounded-full animate-pulse'></div>
                    <span className='text-sm text-slate-600 dark:text-slate-400'>Coming soon</span>
                  </div>
                  <div className='w-8 h-8 bg-gradient-to-r from-green-500 to-blue-500 rounded-full flex items-center justify-center group-hover:rotate-12 transition-transform duration-300'>
                    <Video className='w-4 h-4 text-white' />
                  </div>
                </div>
              </div>
            </div> */}

        {/* <div className='group relative overflow-hidden rounded-3xl border border-white/20 shadow-xl hover:shadow-2xl transition-all duration-500 transform hover:scale-100 hover:-translate-y-2 bg-gradient-to-br from-white/80 to-white/60 dark:from-slate-800/80 dark:to-slate-700/60 backdrop-blur-sm'>
              <div className='absolute inset-0 bg-gradient-to-br from-pink-500/20 via-purple-500/20 to-indigo-500/20 opacity-0 group-hover:opacity-100 transition-opacity duration-500'></div>

              <div className='relative z-10 p-6'>
                <div className='w-full h-48 bg-gradient-to-br from-pink-100 to-purple-100 dark:from-pink-900/50 dark:to-purple-900/50 rounded-2xl mb-4 flex items-center justify-center relative overflow-hidden'>
                  <div className='absolute inset-0 bg-gradient-to-br from-pink-500/20 to-purple-500/20'></div>
                  <Palette className='w-16 h-16 text-pink-600 relative z-10 group-hover:scale-110 transition-transform duration-300' />
                  <div className='absolute top-4 right-4 w-8 h-8 bg-gradient-to-br from-pink-400 to-purple-500 rounded-full flex items-center justify-center'>
                    <Stars className='w-4 h-4 text-white animate-pulse' />
                  </div>
                </div>

                <h3 className='text-2xl font-bold text-slate-800 dark:text-white mb-2 group-hover:text-pink-600 transition-colors duration-300'>
                  Design Studio
                </h3>
                <p className='text-slate-600 dark:text-slate-300 mb-4'>
                  Complete design suite for all your creative projects
                </p>

                <div className='flex items-center justify-between'>
                  <div className='flex items-center gap-2'>
                    <div className='w-2 h-2 bg-purple-500 rounded-full animate-pulse'></div>
                    <span className='text-sm text-slate-600 dark:text-slate-400'>Beta access</span>
                  </div>
                  <div className='w-8 h-8 bg-gradient-to-r from-pink-500 to-purple-500 rounded-full flex items-center justify-center group-hover:rotate-12 transition-transform duration-300'>
                    <Palette className='w-4 h-4 text-white' />
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
 */}

        <div className='flex mt-20 mr-2'  >
          <ExploreImages />

        </div>
      </div>
    </Sidebar>
  )
}

export default page 