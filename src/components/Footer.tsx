import Image from 'next/image'
import Link from 'next/link'
import React from 'react'

const Footer = () => {
  return (
    <div className="sticky m-5 mt-30 md:mx-40 flex-col md:flex-row flex justify-between  items-center text-gray-500 text-sm">
    <div className='flex flex-col gap-3 ' >
      <Image src="/logo.png" width={50} height={50} alt=""></Image>
      
    <p className='w-64' >We are dedicated to revolutionizing the way creators generate captivating and visually appealing thumbnails. Whether you're a YouTuber, content marketer, or digital artist, our platform empowers you to create stunning thumbnails effortlessly with the help of cutting-edge AI technology. <br />
       </p>
      <p >&#169;2025 Ni3 - AI Thumbnail Maker</p>
    </div>
    <div className=' flex gap-5' >
      <a href='https://www.instagram.com/ni3.app/' target="_blank" rel="noopener noreferrer">
    <Image src="/instagram-logo.png" className='invert opacity-40' width={35} height={35} alt=""></Image>
      </a>
      <a href='https://www.youtube.com/@ni3space' target="_blank" rel="noopener noreferrer">
    <Image src="/youtube.png" className='invert opacity-40' width={35} height={35} alt=""></Image>
      </a>
    </div>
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
  </div>
  )
}

export default Footer
