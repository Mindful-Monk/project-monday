'use client'
import MyMedia from '@/components/MyMedia'
import Sidebar from '@/components/Sidebar'
import React from 'react'
import Link from 'next/link'
import Image from 'next/image'
import { Sparkles } from 'lucide-react'
import { useSession } from 'next-auth/react'
import ParticleBackground from '@/components/ParticleBackground'
import HeaderDashboard from '@/components/HeaderDashboard'

const page = () => {


  const { data: session } = useSession()


  return (
    <div className='relative bg-[#1414148e]'>
      <Sidebar>
        <div className='relative min-h-screen'>
          <ParticleBackground />

          {/* Header */}
          <HeaderDashboard />




          <div className='flex mt-10 mr-2'  >
            <MyMedia />
          </div>
        </div>
      </Sidebar>
    </div>
  )
}

export default page