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
import { Sparkles } from 'lucide-react'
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


        <div className='mt-10'>Featured Tools</div>
        <div className='flex' >
          <div className='w-96 hover:opacity-70  m-5 rounded-2xl border relative ' >
        <Link href='/dashboard/thumbnail-generate' >
            <Image className='rounded-2xl' height={300} width={400} src="/media/generateThumbnail.jpg" alt="" />
            <div className='w-full rounded-2xl h-full bg-gradient-to-b from-transparent to-black absolute top-0' ></div>
            <div className='text-2xl font-bold absolute w-full bottom-0 p-3  ' ><span >Generate Thumbnail</span></div>
          </Link>
          </div>


          {/* <div className='w-96  m-5 rounded-2xl border relative ' >
          <Image className='rounded-2xl' height={300} width={400} src="/style/reactionFace.jpg" alt="" />
          <div className='w-full rounded-2xl h-full bg-gradient-to-b from-transparent to-black absolute top-0' ></div>
          <div className='text-xl rounded-2xl font-bold absolute w-full bottom-0 p-3' ><span >Generate Thumbnail</span></div>
        </div> */}


        </div>
        {/* <Button onClick={handleLogout} >Log out</Button> */}

        <div className='flex mt-20 mr-2'  >
          <ExploreImages />

        </div>
      </div>
    </Sidebar>
  )
}

export default page 