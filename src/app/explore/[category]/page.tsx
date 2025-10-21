'use client'
import AnnouncementBar from '@/components/AnnouncementBar'
import ExploreImages from '@/components/ExploreImages'
import Header from '@/components/Header'
import { ArrowUpRight } from 'lucide-react'
import Link from 'next/link'
import React from 'react'

const page = () => {

  return (
    <div className='w-full relative'>
      {/* <AnnouncementBar/> */}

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
          <ExploreImages/>

        </div>
      </div>
  )
}

export default page