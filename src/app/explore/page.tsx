'use client'
import ExploreImages from '@/components/ExploreImages'
import Header from '@/components/Header'
import Sidebar from '@/components/Sidebar'
import { Sparkles } from 'lucide-react'
import { useSession } from 'next-auth/react'
import Link from 'next/link'
import React from 'react'

const page = () => {
  const { data: session } = useSession()
  return (
    <div className='w-full relative'>

      <Header/>

        <div className='my-20 md:mr-6 mr-2'  >
          <ExploreImages />

        </div>
      </div>
  )
}

export default page