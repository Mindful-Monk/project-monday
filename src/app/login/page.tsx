'use client'
// import { signIn } from '@/auth'
import { Button } from '@/components/ui/button'
import { signIn } from 'next-auth/react'
import Image from 'next/image'
import Link from 'next/link'

const page = () => {

  return (
    <div className='items-center flex flex-col h-screen relative w-screen justify-center' >

      <Link href='/' >
      <div className='flex ml-2 items-center absolute top-5 left-10 mt-6 gap-0' >
        <h1 className='text-white/90 text-3xl font-extrabold ' >Neam</h1>
        <Image className='' width={40} height={40} src='/logo1.png' alt=''></Image>
      </div>
      </Link>

      <h1 className='text-4xl font-bold mb-20 ' >Log in to NeamX</h1>

      <div className='flex justify-around w-full' >
        <div className=' flex-col flex gap-5  '>
          <Button onClick={()=>signIn('google')} className='flex items-center hover:cursor-pointer rounded-4xl gap-2 p-6 px-12 text-lg font-ptSans font-semibold bg-white text-[#374151]'>
            <Image width={30} height={30} src="/google.svg" alt=''></Image>
            Log in with Google
          </Button>

          {/* <Button className='flex items-center hover:cursor-pointer rounded-4xl gap-2 p-6 px-12 text-lg font-ptSans font-semibold bg-white text-[#374151]'>
            <Image width={30} height={30} src="/apple.svg" alt=''></Image>
            Log in with Apple
          </Button>

          <Button className='flex items-center hover:cursor-pointer rounded-4xl gap-2 p-6 px-12 text-lg font-ptSans font-semibold bg-white text-[#374151]'>
            <Image width={30} height={30} src="/microsoft.svg" alt=''></Image>
            Log in with Microsoft
          </Button>

          <Button className='flex items-center hover:cursor-pointer rounded-4xl gap-2 p-6 px-12 text-lg font-ptSans font-semibold bg-white text-[#374151]'>
            <Image width={30} height={30} src="/github.svg" alt=''></Image>
            Log in with Github
          </Button> */}

          
          
        </div>
        
        {/* <div className='text-4xl p-20 font-bold'>
          AI for Content <br /> Creators.
        </div> */}
      </div>
      <p className="max-w-md mx-auto my-16 text-sm text-center text-gray-500">
  By clicking on <strong>Log In</strong>, you agree to our{" "}
  <Link href="/terms&conditions" className="underline text-blue-500 hover:text-blue-600">Terms of Service</Link> and{" "}
  <Link href="/privacy-policy" className="underline text-blue-500 hover:text-blue-600">Privacy Policy</Link>
</p>


    </div>
  )
}

export default page