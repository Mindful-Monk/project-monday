'use client'
import ExploreImages from '@/components/ExploreImages'
import Sidebar from '@/components/Sidebar'
import { Sparkles } from 'lucide-react'
import { useSession } from 'next-auth/react'
import Link from 'next/link'
import React from 'react'

const page = () => {
  const { data: session } = useSession()
  return (
    <Sidebar>
      <div className='w-full'>
        <div className='flex mx-4 my-4 items-end'>
          <div className='ml-auto'>
            <Link href='/pricing'>
              <button className='bg-gradient-to-br from-[#0444ce] via-[#0444ce] to-[#2463eb] hover:bg-gradient-to-br hover:from-[#033090] hover:via-[#033090] hover:to-[#033090] transition delay-50 duration-200 hover:cursor-pointer text-white py-2 rounded-4xl px-5 flex gap-2'>
                <span className='text-sm flex items-center gap-1'> <Sparkles width={17} />{session?.user.credits}</span>

                <span className='text-sm opacity-40 flex items-center gap-2'>|</span>
                <span className='text-sm flex items-center gap-2'> Upgrade</span>
              </button>
            </Link>
          </div>
        </div>
        <div className='flex mb-20 md:mr-6 mr-2'  >
          <ExploreImages />

        </div>
      </div>
    </Sidebar>
  )
}

export default page