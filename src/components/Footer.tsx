import Image from 'next/image'
import Link from 'next/link'
import React from 'react'

const Footer = () => {
  return (
    <div className="sticky m-5 mt-30 md:px-40 flex-col md:flex-row flex justify-between w-screen items-center dark:text-gray-500 text-sm">
    <div className='flex flex-col gap-3 ' >
       <Link href='/' >
              <div className="flex gap-0" >
                <h1 className='dark:text-white/90 md:text-3xl  text-xl font-extrabold ' >Neam</h1>
                <Image className='w-7 h-7 md:w-10 md:h-10' width={40} height={40} src='/logo1.png' alt=''></Image>
              </div>
              </Link>
      
    <p className='w-64' >NeamX is built to help creators stand out. Our AI lets you generate high-performing thumbnails, titles, and scripts — faster than ever.<br />
       </p>
    </div>
    {/* <div className=' flex gap-5' >
      <a href='https://www.instagram.com/ni3.app/' target="_blank" rel="noopener noreferrer">
    <Image src="/instagram-logo.png" className='invert opacity-40' width={35} height={35} alt=""></Image>
      </a>
      <a href='https://www.youtube.com/@ni3space' target="_blank" rel="noopener noreferrer">
    <Image src="/youtube.png" className='invert opacity-40' width={35} height={35} alt=""></Image>
      </a>
    </div> */}
    
    
    <div className="flex flex-col gap-4 ">
        <Link href='/pricing'>Pricing</Link>
        <Link href='/about'>About</Link>
        <Link href='/contact'>Contact</Link>
      </div>
    <div className="flex-col flex gap-4">
        <Link href='/terms&conditions'>Terms & Conditions</Link>
        <Link href='/privacy-policy'>Privacy Policy</Link>
        <Link href='/refund-policy'>Refund Policy</Link>
        {/* <Link href='/contact'>Contact Us</Link>
        <Link href='/about'>About</Link> */}
      </div>
      {/* <div className="border-t border-[#1e1e1e] pt-6 text-sm text-gray-500 text-center">
            <p>
              © {new Date().getFullYear()} NeamX. Designed to power your creative
              journey.
            </p>
          </div> */}
  </div>
  )
}

export default Footer
