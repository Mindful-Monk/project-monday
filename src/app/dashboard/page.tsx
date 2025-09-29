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
import { ArrowUpRight, Camera, CircleFadingPlus, Edit, ImageIcon, Palette, Pencil, PlusCircle, Repeat2, SearchCode, Sparkles, Stars, TrendingUp, Video, WandSparkles } from 'lucide-react'
import Image from 'next/image'
import ExploreImages from '@/components/ExploreImages'
import Link from 'next/link'
import {

  PlayCircle,
  FileText,
  Zap,
  Globe,
  PenTool,
  Search,
  Bell,
  Settings,
  User,
  ChevronRight,
  Mic,
  Film,
  Type,
  Layers,
  Download,
  Share,
  Heart,
  Eye,
  MoreHorizontal,
  Plus,
  Upload
} from 'lucide-react';
import UpdatePopup2 from '@/components/UpdatePopup2'

const page = () => {

  function handleLogout() {

    signOut();
  }

  const featuredTools = [
    {
      id: 'generate-thumbnail',
      title: 'Generate Thumbnail',
      description: 'Turn you video title into an eye-catching thumbnail',
      icon: CircleFadingPlus,
      gradient: 'from-blue-500 to-purple-600',
      bgGradient: 'from-blue-50 to-purple-50 dark:from-blue-900/20 dark:to-purple-900/20',
      isNew: false,
      category: 'Thumbnail',
      action: 'dashboard/thumbnail-generate'
    },
    {
      id: 'edit-thumbnail',
      title: 'Edit Thumbnail',
      description: 'Edit your thumbnails with just your words',
      icon: Pencil,
      gradient: 'from-orange-500 to-red-600',
      bgGradient: 'from-orange-50 to-red-50 dark:from-orange-900/20 dark:to-red-900/20',
      label: null,
      category: 'Thumbnail',
      action: 'dashboard/thumbnail-edit'
    },
    {
      id: 'enhance-thumbnail',
      title: 'Enhance Thumbnail',
      description: 'Recreate or fix your dull and boring thumbnails',
      icon: WandSparkles,
      gradient: 'from-purple-500 to-pink-600',
      bgGradient: 'from-purple-50 to-pink-50 dark:from-purple-900/20 dark:to-pink-900/20',
      label: null,
      category: 'Thumbnail',
      action: 'dashboard/thumbnail-enhance'
    },
    {
      id: 'keyword-generator',
      title: 'Keyword Generator',
      description: 'Generate YouTube keywords to boost views and grow your channel',
      icon: SearchCode,
      gradient: 'from-yellow-500 to-orange-600',
      bgGradient: 'from-yellow-50 to-orange-50 dark:from-yellow-900/20 dark:to-orange-900/20',
      label: "Free",
      category: 'YouTube',
      action: 'dashboard/keyword-generator'
    },

    {
      id: 'recreate',
      title: 'Recreate',
      description: 'Recreate viral images without any prompt',
      icon: Repeat2,
      gradient: 'from-green-500 to-teal-600',
      bgGradient: 'from-green-50 to-teal-50 dark:from-green-900/20 dark:to-teal-900/20 ',
      label: "New",
      category: 'Image',
      action: 'dashboard/recreate'
    },
    
   
    // {
    //   id: 'interactive-avatar',
    //   title: 'Interactive Avatar',
    //   description: 'Create engaging interactive avatar experiences',
    //   icon: Mic,
    //   gradient: 'from-cyan-500 to-blue-600',
    //   bgGradient: 'from-cyan-50 to-blue-50 dark:from-cyan-900/20 dark:to-blue-900/20',
    //   isNew: false,
    //   category: 'Interactive'
    // },
    // {
    //   id: 'ppt-to-video',
    //   title: 'PPT/PDF to Video',
    //   description: 'Convert presentations into engaging video content',
    //   icon: FileText,
    //   gradient: 'from-violet-500 to-purple-600',
    //   bgGradient: 'from-violet-50 to-purple-50 dark:from-violet-900/20 dark:to-purple-900/20',
    //   isNew: false,
    //   category: 'Conversion'
    // },
    // {
    //   id: 'instant-highlights',
    //   title: 'Instant Highlights',
    //   description: 'Extract key moments from videos automatically',
    //   icon: Zap,
    //   gradient: 'from-yellow-500 to-orange-600',
    //   bgGradient: 'from-yellow-50 to-orange-50 dark:from-yellow-900/20 dark:to-orange-900/20',
    //   isNew: false,
    //   category: 'Video Editing'
    // },
    // {
    //   id: 'batch-mode',
    //   title: 'Batch Mode',
    //   description: 'Process multiple files simultaneously for efficiency',
    //   icon: Layers,
    //   gradient: 'from-emerald-500 to-green-600',
    //   bgGradient: 'from-emerald-50 to-green-50 dark:from-emerald-900/20 dark:to-green-900/20',
    //   isNew: true,
    //   category: 'Productivity'
    // }
  ];


  const { data: session } = useSession()

  return (
    <div className='w-screen relative' >
      <Sidebar>
      <UpdatePopup2/>

        {/* Header */}
        <div className='flex md:mx-6 mx-3 py-3 justify-between items-center backdrop-blur-sm'>
          <div className=" items-center hidden md:flex gap-4">
            <Breadcrumb>
              <BreadcrumbList>
                <BreadcrumbItem>
                  <BreadcrumbLink href="/dashboard" className="text-gray-600 dark:text-gray-400 hover:text-blue-600 dark:hover:text-blue-400">
                    Dashboard
                  </BreadcrumbLink>
                </BreadcrumbItem>
              </BreadcrumbList>
            </Breadcrumb>
          </div>

          <Link
            href="/"
            className="flex items-center md:hidden ml-10 gap-1 group transition-transform duration-200 hover:scale-105"
            aria-label="NeamX - Go to homepage"
          >
            <h1 className="text-xl font-extrabold bg-gradient-to-r from-purple-600 to-blue-600 dark:from-purple-400 dark:to-blue-400 bg-clip-text text-transparent">
              Neam
            </h1>
            <div className="relative">
              <Image
                className="w-6 h-6 sm:w-8 sm:h-8 lg:w-10 lg:h-10 transition-transform duration-200 group-hover:rotate-12"
                width={40}
                height={40}
                src="/logo.webp"
                alt="NeamX logo"
                priority
              />
              <div className="absolute inset-0 rounded-full bg-gradient-to-r from-blue-400/20 to-purple-400/20 blur-sm opacity-0 group-hover:opacity-100 transition-opacity duration-200"></div>
            </div>
          </Link>

          <Link href='/pricing'>
            <button className='group relative overflow-hidden bg-gradient-to-br from-blue-700 to-blue-600  transition-all duration-300 text-white md:py-3 md:px-5 py-2 px-3 text-xs md:text-sm md:rounded-2xl rounded-xl flex items-center gap-3 shadow-lg hover:shadow-xl hover:scale-105 '>
              <div className="absolute inset-0 bg-gradient-to-r from-white/0 via-white/20 to-white/0 translate-x-[-100%] group-hover:translate-x-[100%] transition-transform duration-700"></div>
              <div className='flex items-center gap-2'>
                <Sparkles className="md:w-4 md:h-4 w-3 h-3" />
                <span className='font-semibold'>{session?.user.credits || 0}</span>
              </div>
              <div className='w-px h-4 bg-white/30'></div>
              <span className='font-medium'>Buy Credits</span>
            </button>
          </Link>
        </div>


        {/* Hero Banner Section */}
        <div className='mx-4 block md:hidden mb-12 mt-8 relative overflow-hidden rounded-3xl bg-gradient-to-r from-indigo-600 via-purple-600 to-pink-600 shadow-2xl'>
          <div className='absolute inset-0 bg-gradient-to-r from-black/50 via-transparent to-black/30'></div>
          <div className='absolute inset-0 bg-[url("data:image/svg+xml,%3Csvg width="60" height="60" viewBox="0 0 60 60" xmlns="http://www.w3.org/2000/svg"%3E%3Cg fill="none" fill-rule="evenodd"%3E%3Cg fill="%23ffffff" fill-opacity="0.1"%3E%3Ccircle cx="30" cy="30" r="2"/%3E%3C/g%3E%3C/g%3E%3C/svg%3E")]'></div>

          <div className='relative z-10 p-6 sm:p-8 md:p-12 flex flex-col items-center justify-between'>
            {/* Image Section - Positioned at top on mobile */}
            <div className='w-full flex justify-center mb-6 md:mb-0 md:order-2 md:flex-shrink-0 md:ml-8'>
              <div className='w-full max-w-sm sm:max-w-md md:w-80 lg:w-96 relative animate-float'>
                <div className='absolute inset-0 bg-gradient-to-r from-blue-400 to-purple-500 rounded-full blur-xl opacity-50'></div>
                <div className='relative z-10 w-full bg-gradient-to-br p-1 from-white/20 to-white/5 rounded-2xl backdrop-blur-sm border border-white/20 flex items-center justify-center'>
                  <Image
                    className='rounded-2xl w-full h-auto'
                    alt='AI Content Creation Preview'
                    width={700}
                    height={300}
                    src='/Unknown-34.webp'
                  />
                </div>
              </div>
            </div>

            {/* Content Section */}
            <div className='w-full text-center md:text-left md:order-1 md:flex-1'>
              <h1 className='text-xl sm:text-4xl md:text-5xl lg:text-6xl font-bold text-white mb-4 animate-fadeInUp'>
                AI-Powered
                <span className='md:block bg-gradient-to-r md:from-yellow-400 md:to-orange-400 md:bg-clip-text md:text-transparent'>
                  {" "}Content Creation
                </span>
              </h1>
              <p className='text-sm sm:text-xl text-white/90 mb-6 animate-fadeInUp animation-delay-200 max-w-2xl mx-auto md:mx-0'>
                Transform your ideas into stunning visuals with cutting-edge AI technology
              </p>
              {/* Uncomment if you want to add buttons back */}
              {/* <div className='flex flex-col sm:flex-row gap-4 justify-center md:justify-start animate-fadeInUp animation-delay-400'>
        <button className='bg-white/20 backdrop-blur-sm text-white px-6 py-3 rounded-xl hover:bg-white/30 transition-all duration-300 flex items-center justify-center gap-2'>
          <Stars className='w-5 h-5' />
          Get Started
        </button>
        <button className='border border-white/30 text-white px-6 py-3 rounded-xl hover:bg-white/10 transition-all duration-300'>
          Learn More
        </button>
      </div> */}
            </div>
          </div>
        </div>


        <div className='mx-4 md:block hidden mb-12 mt-8 relative overflow-hidden rounded-3xl bg-gradient-to-r from-indigo-600 via-purple-600 to-pink-600 shadow-2xl'>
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
                  <Image className='rounded-2xl' alt='' width={700} height={300} src='/Unknown-34.webp'></Image>
                  
                  {/* <video autoPlay muted loop src="/Unknown-4.mp4"></video> */}
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* 
        <div className="relative overflow-hidden rounded-3xl bg-gradient-to-r from-indigo-600 via-purple-600 to-pink-600 mb-12">
          <div className="absolute inset-0 bg-gradient-to-r from-black/40 via-transparent to-black/20"></div> */}
        {/* <div className="absolute inset-0 bg-[url('data:image/svg+xml,%3Csvg width="60" height="60" viewBox="0 0 60 60" xmlns="http://www.w3.org/2000/svg"%3E%3Cg fill="none" fill-rule="evenodd"%3E%3Cg fill="%23ffffff" fill-opacity="0.1"%3E%3Ccircle cx="30" cy="30" r="2"/%3E%3C/g%3E%3C/g%3E%3C/svg%3E')] opacity-20"></div> */}

        {/* <div className="relative z-10 px-8 py-12 md:px-12 md:py-16">
            <div className="max-w-3xl">
              <div className="inline-flex items-center bg-white/20 backdrop-blur-sm text-white px-4 py-2 rounded-full text-sm font-medium mb-6">
                <Stars className="w-4 h-4 mr-2" />
                Join the waitlist
              </div>
              
              <h1 className="text-4xl md:text-6xl font-bold text-white mb-4">
                The first creative OS is coming.
              </h1>
              
              <p className="text-xl text-white/90 mb-8 max-w-2xl leading-relaxed">
                Soon, you'll be able to turn any idea, doc, or raw footage into a fully produced video just by prompting. It writes your script, generates voiceover, edits your footage, and delivers a ready-to-share video in seconds.
              </p>
              
              <button className="inline-flex items-center bg-gray-900 text-white px-6 py-3 rounded-xl hover:bg-gray-800 transition-all duration-300 group">
                View Waitlist
                <ArrowUpRight className="w-4 h-4 ml-2 group-hover:translate-x-1 group-hover:-translate-y-1 transition-transform" />
              </button>
            </div> */}

        {/* 3D Element */}
        {/* <div className="absolute right-8 top-1/2 transform -translate-y-1/2 hidden lg:block">
              <div className="relative">
                <div className="w-40 h-40 bg-gradient-to-br from-purple-400/30 to-pink-400/30 rounded-3xl backdrop-blur-sm border border-white/20 transform rotate-12 animate-pulse"></div>
                <div className="absolute inset-0 w-40 h-40 bg-gradient-to-br from-indigo-400/40 to-purple-400/40 rounded-3xl backdrop-blur-sm border border-white/20 transform -rotate-6 translate-x-4 translate-y-4"></div>
              </div>
            </div>
          </div>
        </div> */}



        {/* Create something new section */}
        <div className="mb-12 mt-20 mx-12">
          <h2 className="md:text-2xl font-bold text-gray-900 dark:text-white mb-8">Pick your tool</h2>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {featuredTools.map((tool) => (
              <div
                key={tool.id}
                className="group relative bg-white dark:bg-gray-800 rounded-2xl p-6 shadow-sm hover:shadow-xl border border-gray-200 dark:border-gray-700 transition-all duration-300 hover:scale-105 cursor-pointer"
              >
                <Link href={tool.action} >
                  {tool.label && (
                    <div className="absolute top-3 right-3 inline-flex items-center px-2 bg-gradient-to-r from-blue-500/15 via-purple-500/15 to-indigo-500/15 dark:from-blue-400/20 dark:via-purple-400/20 dark:to-indigo-400/20 border border-blue-400/30 dark:border-blue-300/40 rounded-md backdrop-blur-sm shadow-sm hover:shadow-md transition-all duration-200">
                    {/* Subtle inner highlight */}
                    <div className="absolute top-0 right-0 inset-0 bg-gradient-to-r from-white/10 to-transparent dark:from-white/5 rounded-md"></div>
    
                    <span className="relative text-xs font-semibold bg-gradient-to-r from-blue-600 via-purple-600 to-indigo-600 dark:from-blue-300 dark:via-purple-300 dark:to-indigo-300 bg-clip-text text-transparent tracking-wide">
                      {tool.label}
                    </span>
    
                    {/* Subtle outer glow - only visible in dark mode */}
                    <div className="absolute inset-0 bg-gradient-to-r from-blue-400/10 via-purple-400/10 to-indigo-400/10 rounded-md blur-sm opacity-0 dark:opacity-100 -z-10"></div>
                  </div>
                  )}

                  <div className={`w-12 h-12 bg-gradient-to-r ${tool.gradient} rounded-xl flex items-center justify-center mb-4 group-hover:scale-110 transition-transform duration-300`}>
                    <tool.icon className="w-6 h-6 text-white" />
                  </div>

                  <h3 className="font-semibold text-gray-900 dark:text-white mb-2 group-hover:text-blue-600 dark:group-hover:text-blue-400 transition-colors">
                    {tool.title}
                  </h3>

                  <p className="text-sm text-gray-600 dark:text-gray-400 mb-4">
                    {tool.description}
                  </p>

                  <div className="flex items-center justify-between">
                    <span className="text-xs text-gray-500 dark:text-gray-400 bg-gray-100 dark:bg-gray-700 px-2 py-1 rounded-full">
                      {tool.category}
                    </span>
                    <ChevronRight className="w-4 h-4 text-gray-400 group-hover:text-blue-500 group-hover:translate-x-1 transition-all duration-200" />
                  </div>
                </Link>
              </div>
            ))}
          </div>
        </div>

        <div className='mt-40 md:mx-5 mx-2'>
              <div className="text-center mb-12">
                <h2 className="md:text-3xl text-base font-bold text-gray-600  dark:text-gray-400 mb-4">
                  Community
                </h2>
              </div>
              <ExploreImages />
            </div>
        </Sidebar>
      </div>
  )
}

export default page 