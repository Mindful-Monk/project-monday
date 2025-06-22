'use client'
import Image from "next/image"
import Link from "next/link"

const Header = () => {


  return (
    <div className='flex max-w-screen fixed bg-white w-screen z-50 md:px-10 px-3 py-1 border-b shadow dark:border-0 items-center dark:bg-transparent justify-between' >

      <Link href='/' >
        <div className="flex items-center gap-0 justify-center" >
          <h1 className=' md:text-3xl text-xl font-extrabold ' >Neam</h1>
          <Image className='w-7 h-7 md:w-10 md:h-10' width={40} height={40} src='/logo1.png' alt=''></Image>
        </div>
      </Link>

      <div className="flex gap-6 items-center" >

      <div className="flex md:text-sm text-xs  md:p-9 p-3 md:py-5 md:gap-10 gap-3 list-none" >
        <Link href='/pricing'> <li className="hover:text-blue-600 transition  duration-200" >Pricing</li> </Link>
        <Link href='/about'> <li className="hover:text-blue-600 transition  duration-200" >About</li> </Link>
        <Link href='/contact'> <li className="hover:text-blue-600 transition  duration-200" >Contact</li> </Link>
      </div>


      <Link href='/dashboard' >
        <button className='bg-gradient-to-br from-[#0444ce] via-[#0444ce] to-[#2463eb] hover:cursor-pointer hover:bg-gradient-to-br transition delay-50 duration-20 hover:from-[#033090] hover:via-[#033090] hover:to-[#033090] text-white py-3 rounded-4xl mr-0 md:px-5 px-3'>
          <span className='md:text-base text-xs flex items-center gap-2'> Get Started <img className="hidden md:block size-5 invert" src="/right-arrow.png" alt="" /></span>
        </button>
      </Link>

      </div>

    </div>
  )
}

export default Header