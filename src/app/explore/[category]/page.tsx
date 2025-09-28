'use client'
import ExploreImages from '@/components/ExploreImages'
import Header from '@/components/Header'
import { ArrowUpRight } from 'lucide-react'
import Link from 'next/link'
import React from 'react'

const page = () => {

  return (
    <div className='w-full relative'>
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

        <div className='my-20 mt-40 md:mr-6 mr-2'  >
        <div className="text-center mb-12">
                <h2 className="text-6xl font-bold text-gray-900 dark:text-white mb-4">
                    Explore
                </h2>
                <p className="text-gray-600 md:text-xl text-lg dark:text-gray-400">
                        See what others are creating
                </p>
            </div>
          <ExploreImages />

        </div>
      </div>
  )
}

export default page