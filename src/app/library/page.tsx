'use client'
import MyMedia from '@/components/MyMedia'
import Sidebar from '@/components/Sidebar'
import React from 'react'
import HeaderDashboard from '@/components/HeaderDashboard'
import DynamicBackground from '@/components/DynamicBackground'

const page = () => {
  return (
    <div className='relative flex min-h-screen bg-[#08080A] overflow-x-hidden text-sm w-screen'>
      <DynamicBackground />

      <Sidebar>
        <div className='flex-1 flex flex-col min-w-0 relative mb-20 min-h-screen'>
          {/* Header */}
          <HeaderDashboard />

          <div className='md:mx-6 mx-3 mt-10 relative'>
            <MyMedia />
          </div>
        </div>
      </Sidebar>
    </div>
  )
}

export default page