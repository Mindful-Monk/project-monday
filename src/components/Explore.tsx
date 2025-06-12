import { ArrowDownToLine, ChartNoAxesColumnIncreasing } from 'lucide-react'
import Image from 'next/image'
import React from 'react'
import ImagePopup from './EnhanceImagePopup'

const Explore = () => {
    const media = [
        { 'src': '/media/1.png' },
        { 'src': '/media/2.png' },
        { 'src': '/media/6.webp' },
        { 'src': '/media/3.png' },
        { 'src': '/media/4.png' },
        { 'src': '/media/5.png' },
        { 'src': '/media/6.png' },
        { 'src': '/media/7.jpeg' },
        { 'src': '/media/8.jpeg' },
        { 'src': '/media/9.jpeg' },
        { 'src': '/media/10.jpeg' },
        { 'src': '/media/11.jpeg' },
        { 'src': '/media/12.jpeg' },
        { 'src': '/media/13.jpeg' },
        { 'src': '/media/14.jpeg' },
    ]
    return (
        <div> 
            <span className='text-lg mx-2'>Explore</span>

            <div className='mt-4 columns-2 md:columns-3 gap-3 px-1' >
                {
                    media.map((item: any, index: number) => (
                        <div className='mb-3 break-inside-avoid rounded-2xl overflow-hidden relative' key={index} >
                            <ImagePopup
                                thumbnailSrc = {item.src}
                                fullImageSrc = {item.src}
                                // prompt = "Paws of Destruction: ROTISSERIE CHICKEN EDITION - The Ultimate Budget Heist Guide"
                                createdDate = "May 2, 2025"
                                downloadLink = "/media/1.png"
                    />
                            {/* <Image className="rounded-2xl w-full h-auto"
                                width={512}
                                height={288}
                                src={item.src}
                                alt="" >
                             </Image> */}
 
                            <div className='flex py-1 px-4 text-sm justify-between absolute bottom-0 left-0 w-full'>
                                <span className='p-1 px-3 rounded-xl hover:bg-gray-600 hover:cursor-pointer'>Down</span>
                                <div className='flex gap-6' >
                                    <span className=' p-1 rounded-xl hover:bg-gray-600 hover:cursor-pointer' ><ArrowDownToLine width={20} height={20} /></span>
                                    {/* <span className='flex' >
                                    <span><ChartNoAxesColumnIncreasing height={20}/></span>
                                    <span>20K</span>
                                    </span> */}
                                </div>
                            </div>
                        </div>
                    ))
                }
            </div>
        </div>
    )
}

export default Explore