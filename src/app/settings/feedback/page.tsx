"use client"

import Link from "next/link";
import Image from "next/image";
import { Sparkles } from "lucide-react";
import { useSession } from "next-auth/react";
import Sidebar from "@/components/Sidebar";
import {
    Breadcrumb,
    BreadcrumbItem,
    BreadcrumbList,
    BreadcrumbPage,
} from "@/components/ui/breadcrumb"

const Feedback = () => {

    const { data: session } = useSession()
    const credits = session?.user.credits

    return (
        <div className='relative text-sm min-h-screen w-screen'>
            <Sidebar>
                <div className='relative min-h-screen'>
                <div className='flex md:mx-6 mx-3 py-3 justify-between items-center backdrop-blur-sm'>
                        <div className=" hidden md:flex items-center gap-4">
                            <Breadcrumb>
                                <BreadcrumbList>
                                    <BreadcrumbItem>
                                        <BreadcrumbPage className="text-gray-900 dark:text-white/80 font-medium">Feedback</BreadcrumbPage>
                                    </BreadcrumbItem>
                                </BreadcrumbList>
                            </Breadcrumb>
                        </div>

                        <Link
                            href="/"
                            className="flex items-center md:hidden ml-10 gap-1 group transition-transform duration-200 hover:scale-105"
                            aria-label="NeamX - Go to homepage"
                        >
                            <h1 className="text-xl font-extrabold bg-linear-to-r from-purple-600 to-blue-600 dark:from-purple-400 dark:to-blue-400 bg-clip-text text-transparent">
                                Neam
                            </h1>
                            <div className="relative">
                                <Image
                                    className="w-6 h-6 sm:w-8 sm:h-8 lg:w-10 lg:h-10 transition-transform duration-200 group-hover:rotate-12"
                                    width={40}
                                    height={40}
                                    src="/logo1.png"
                                    alt="Neam logo"
                                    priority
                                />
                                <div className="absolute inset-0 rounded-full bg-linear-to-r from-blue-400/20 to-purple-400/20 blur-sm opacity-0 group-hover:opacity-100 transition-opacity duration-200"></div>
                            </div>
                        </Link>

                        <Link href='/pricing'>
                            <button className='group relative overflow-hidden bg-linear-to-br from-blue-700 to-blue-600  transition-all duration-300 text-white md:py-3 md:px-5 py-2 px-3 text-xs md:text-sm md:rounded-2xl rounded-xl flex items-center gap-3 shadow-lg hover:shadow-xl hover:scale-105 '>
                                <div className="absolute inset-0 bg-linear-to-r from-white/0 via-white/20 to-white/0 translate-x-[-100%] group-hover:translate-x-[100%] transition-transform duration-700"></div>
                                <div className='flex items-center gap-2'>
                                    <Sparkles className="md:w-4 md:h-4 w-3 h-3" />
                                    <span className='font-semibold'>{session?.user.credits || 0}</span>
                                </div>
                                <div className='w-px h-4 bg-white/30'></div>
                                <span className='font-medium'>Buy Credits</span>
                            </button>
                        </Link>
                    </div>


                <div className="flex flex-col items-center justify-center py-20 text-center text-gray-500">
                    <p className="text-lg font-medium">Feedback coming soon.</p>
                    <p className="text-sm mt-2">Send us a message at <a href="mailto:support@neamx.com" className="text-blue-400 hover:underline">support@neamx.com</a></p>
                </div>
                </div>
            </Sidebar>
        </div>
    )
}

export default Feedback