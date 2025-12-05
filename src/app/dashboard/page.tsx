'use client'

import React from 'react'
import Link from 'next/link'
import Image from 'next/image'
import { useSession } from 'next-auth/react'
import { motion } from 'framer-motion'
import {
  CircleFadingPlus,
  Pencil,
  Repeat2,
  SearchCode,
  Sparkles,
  Wand2,
  ArrowRight,
  Zap,
  LayoutGrid,
  Plus,
  Sparkle
} from 'lucide-react'

// Components
import Sidebar from '@/components/Sidebar'
import ExploreImages from '@/components/ExploreImages'

const Dashboard = () => {
  const { data: session } = useSession()
  const userName = session?.user?.name?.split(' ')[0] || 'Creator'

  // Animation Variants
  const containerVariants = {
    hidden: { opacity: 0 },
    show: {
      opacity: 1,
      transition: {
        staggerChildren: 0.1
      }
    }
  }

  const itemVariants = {
    hidden: { opacity: 0, y: 20 },
    show: { opacity: 1, y: 0 }
  }

  const tools = [
    {
      id: 'generate',
      title: 'Generate Thumbnail',
      desc: 'Turn video title into viral thumbnails.',
      icon: Sparkles,
      href: '/dashboard/thumbnail-generate',
      color: 'text-purple-400',
      gradient: 'from-purple-500/20 to-blue-500/20',
      border: 'group-hover:border-purple-500/50',
      span: 'md:col-span-2 row-span-2', // Big Hero Card
      isHero: true
    },
    {
      id: 'edit',
      title: 'Edit Thumbnail',
      desc: 'Edit thumbnail with words.',
      icon: Pencil,
      href: '/dashboard/thumbnail-edit',
      color: 'text-blue-400',
      gradient: 'from-blue-500/10 to-cyan-500/10',
      border: 'group-hover:border-blue-500/50',
      span: 'col-span-1'
    },
    {
      id: 'enhance',
      title: 'Enhance Thumbnail',
      desc: 'One click fix and enhance thumbnail.',
      icon: Wand2,
      href: '/dashboard/thumbnail-enhance',
      color: 'text-green-400',
      gradient: 'from-green-500/10 to-emerald-500/10',
      border: 'group-hover:border-green-500/50',
      span: 'col-span-1'
    },
    {
      id: 'recreate',
      title: 'Recreate',
      desc: 'Steal the look of viral posts.',
      icon: Repeat2,
      href: '/dashboard/recreate',
      color: 'text-pink-400',
      gradient: 'from-pink-500/10 to-rose-500/10',
      border: 'group-hover:border-pink-500/50',
      span: 'col-span-1'
    },
    {
      id: 'keywords',
      title: 'SEO Keywords',
      desc: 'Find ranking tags.',
      icon: SearchCode,
      href: '/dashboard/keyword-generator',
      color: 'text-orange-400',
      gradient: 'from-orange-500/10 to-yellow-500/10',
      border: 'group-hover:border-orange-500/50',
      span: 'col-span-1',
      badge: 'Free'
    },
  ]

  return (
    <Sidebar>
      <div className="min-h-screen bg-black text-white font-sans selection:bg-purple-500/30 relative overflow-x-hidden">

        {/* --- BACKGROUND AMBIENCE --- */}
        <div className="fixed top-0 left-1/2 -translate-x-1/2 w-[1000px] h-[600px] bg-purple-900/20 rounded-full blur-[120px] pointer-events-none z-0" />

        <div className="relative z-10 flex flex-col min-h-screen">

          {/* --- HEADER (HUD Style) --- */}
          <header className=' flex h-16 items-center justify-between px-4 md:px-8 ' >

            {/* LEFT: Breadcrumbs (Desktop) / Logo (Mobile) */}
            <div className="flex items-center gap-4">


              {/* Mobile Logo */}
              <Link
                href="/"
                className="flex items-center md:hidden gap-2 group"
                aria-label="NeamX Home"
              >
                <div className="relative w-8 h-8 flex items-center justify-center bg-zinc-900 rounded-lg border border-white/10 group-hover:border-purple-500/50 transition-colors">
                  <Image
                    className="w-5 h-5 object-contain opacity-90"
                    width={20}
                    height={20}
                    src="/logo.webp"
                    alt="Logo"
                    priority
                  />
                </div>
                <span className="font-bold text-lg tracking-tight text-white">NeamX</span>
              </Link>
            </div>

            {/* RIGHT: Credit Status Pill */}
            <Link href='/pricing'>
              <button className='group flex items-center gap-0 bg-zinc-900/80 hover:bg-zinc-800 border border-white/10 hover:border-purple-500/30 rounded-full p-1 pl-4 transition-all duration-300 shadow-lg shadow-black/50'>

                {/* Balance Section */}
                <div className='flex items-center gap-2 mr-3'>
                  <div className="relative">
                    <Sparkle className="w-3.5 h-3.5 text-purple-400" />
                    <div className="absolute inset-0 bg-purple-500 blur-sm opacity-40 animate-pulse" />
                  </div>
                  <div className="flex flex-col items-start leading-none">
                    <span className='font-bold text-sm text-white tabular-nums tracking-tight'>
                      {session?.user.credits || 0}
                    </span>
                  </div>
                </div>

                {/* Action Section */}
                <div className='flex items-center gap-1.5 bg-white/20 hover:bg-white/30 border border-white/5 px-3 py-1.5 rounded-full transition-colors'>
                  <span className='text-[10px] font-bold uppercase tracking-wider text-zinc-200 group-hover:text-white transition-colors'>
                    Add
                  </span>
                  <Plus className="w-3 h-3 text-zinc-200 group-hover:text-purple-400 transition-colors" />
                </div>

              </button>
            </Link>
          </header>

          {/* --- MAIN CONTENT --- */}
          <div className="flex-1 p-4 md:p-8 max-w-7xl mx-auto w-full">

            {/* 1. Welcome Section */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="mb-12 mt-4"
            >
              <h1 className="text-4xl md:text-5xl font-bold tracking-tight mb-2">
                Welcome back, <span className="text-transparent bg-clip-text bg-gradient-to-r from-purple-400 to-blue-500">{userName}</span>
              </h1>
              <p className="text-lg text-gray-400">Ready to create something viral today?</p>
            </motion.div>

            {/* 2. Tools Bento Grid */}
            <motion.div
              variants={containerVariants}
              initial="hidden"
              animate="show"
              className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4 mb-20"
            >
              {tools.map((tool) => (
                <motion.div
                  key={tool.id}
                  variants={itemVariants}
                  className={`${tool.span}`}
                >
                  <Link href={tool.href} className="h-full block">
                    <div className={`
                        group relative h-full overflow-hidden rounded-3xl 
                        bg-zinc-900/50 backdrop-blur-md border border-white/10 
                        hover:bg-zinc-900 hover:shadow-2xl hover:shadow-purple-500/10
                        transition-all duration-300 hover:-translate-y-1
                        ${tool.border}
                    `}>
                      {/* Hover Gradient Background */}
                      <div className={`absolute inset-0 bg-gradient-to-br ${tool.gradient} opacity-0 group-hover:opacity-100 transition-opacity duration-500`} />

                      {/* --- NEW: HERO VISUAL FOR GENERATE CARD --- */}
                      {tool.isHero && (
                        <div className="absolute right-0 bottom-0 w-3/4 h-3/4 opacity-50 group-hover:opacity-80 transition-opacity duration-500 pointer-events-none">
                          {/* Abstract 'Thumbnail' Cards floating */}
                          <motion.div
                            className="absolute right-4 bottom-4 w-48 h-32 bg-zinc-800 rounded-lg border border-white/10 shadow-2xl rotate-[-6deg] z-10 overflow-hidden"
                            animate={{ y: [0, -10, 0] }}
                            transition={{ duration: 4, repeat: Infinity, ease: "easeInOut" }}
                          >
                            <div className="absolute inset-0 bg-gradient-to-br from-purple-500/20 to-blue-500/20" />
                            <div className="absolute bottom-2 left-2 w-24 h-4 bg-white/10 rounded-full" />
                          </motion.div>

                          <motion.div
                            className="absolute right-16 bottom-12 w-48 h-32 bg-zinc-900 rounded-lg border border-white/10 shadow-xl rotate-[3deg] z-0"
                            animate={{ y: [0, 10, 0] }}
                            transition={{ duration: 5, repeat: Infinity, ease: "easeInOut", delay: 0.5 }}
                          />
                        </div>
                      )}

                      <div className="relative z-10 p-6 flex flex-col h-full">
                        <div className="flex justify-between items-start mb-4">
                          <div className={`w-12 h-12 rounded-2xl bg-white/5 border border-white/5 flex items-center justify-center group-hover:scale-110 transition-transform duration-300`}>
                            <tool.icon className={`w-6 h-6 ${tool.color}`} />
                          </div>
                          {tool.badge && (
                            <span className="px-2 py-1 rounded-full bg-white/10 text-[10px] font-bold uppercase tracking-wider text-white">
                              {tool.badge}
                            </span>
                          )}
                          {tool.isHero && (
                            <div className="px-3 py-1 rounded-full bg-purple-500/20 border border-purple-500/30 text-xs font-bold text-purple-300 flex items-center gap-1">
                              <Zap className="w-3 h-3 fill-current" /> Popular
                            </div>
                          )}
                        </div>

                        <div className="mt-auto relative">
                          <h3 className="text-xl font-bold text-white mb-1 group-hover:text-purple-100 transition-colors">
                            {tool.title}
                          </h3>
                          <p className="text-sm text-gray-500 group-hover:text-gray-300 transition-colors max-w-[60%]">
                            {tool.desc}
                          </p>
                        </div>

                        {/* Arrow Icon Interaction */}
                        <div className="absolute bottom-6 right-6 opacity-0 group-hover:opacity-100 transform translate-x-4 group-hover:translate-x-0 transition-all duration-300 z-20">
                          <div className="p-2 rounded-full bg-white text-black">
                            <ArrowRight className="w-4 h-4" />
                          </div>
                        </div>
                      </div>
                    </div>
                  </Link>
                </motion.div>
              ))}
            </motion.div>
          </div>
          {/* 3. Community Section */}
          <motion.div
            initial={{ opacity: 0 }}
            whileInView={{ opacity: 1 }}
            viewport={{ once: true }}
            className=" pt-16 mx-5"
          >
            <div className="flex items-center justify-between mb-8 px-2">
              <h2 className="text-2xl font-bold text-white">Community Thumbnails</h2>
              <Link href="/explore" className="text-sm text-purple-400 hover:text-purple-300 flex items-center gap-1">
                View All <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
            <ExploreImages />
          </motion.div>


        </div>
      </div>
    </Sidebar>
  )
}

export default Dashboard