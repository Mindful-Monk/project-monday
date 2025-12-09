import { Plus, Sparkle } from "lucide-react"
import Image from "next/image"
import Link from "next/link"
import { useSession } from "next-auth/react"
import { useState } from "react"

const HeaderDashboard = () => {

    const { data: session } = useSession()
    const [showBreakdown, setShowBreakdown] = useState(false)

    return (
        <div className=' flex h-16 items-center justify-between px-4 md:px-8 '>

            {/* LEFT: Breadcrumbs (Desktop) / Logo (Mobile) */}
            <div className="flex items-center gap-4">


                {/* Mobile Logo */}
                <Link href="/" className="flex ml-12 items-center md:hidden group transition-transform duration-200 hover:scale-105" aria-label="NeamX">
                    <span className="font-bold text-xl tracking-tight text-white">
                        Neam
                    </span>
                    <Image
                        src="/logo.webp"
                        alt="X"
                        width={24}
                        height={24}
                        className="object-contain group-hover:rotate-12 transition-transform duration-300"
                    />
                </Link>
            </div>

            {/* RIGHT: Credit Status Pill */}
            <div
                className='group flex items-center gap-0 bg-zinc-900/80 border border-white/10 hover:border-purple-500/30 rounded-full p-1 pl-4 transition-all duration-300 shadow-lg shadow-black/50 relative'
            >

                {/* Credits Wrapper: Handles Hover & Click Scope */}
                <div
                    className="relative flex items-center"
                    onMouseEnter={() => setShowBreakdown(true)}
                    onMouseLeave={() => setShowBreakdown(false)}
                >
                    {/* Balance Section - Toggle Click */}
                    <button
                        onClick={() => setShowBreakdown(!showBreakdown)}
                        className='flex items-center gap-2 mr-3 focus:outline-none'
                    >
                        <div className="relative">
                            <Sparkle className="w-3.5 h-3.5 text-purple-400" />
                            <div className="absolute inset-0 bg-purple-500 blur-sm opacity-40 animate-pulse" />
                        </div>
                        <div className="flex flex-col items-start leading-none">
                            <span className='font-bold text-sm text-white tabular-nums tracking-tight'>
                                {((session?.user.credits || 0) + (session?.user.subscriptionCredits || 0))}
                            </span>
                        </div>
                    </button>

                    {/* Dropdown Box - Positioned relative to this wrapper */}
                    <div
                        className={`absolute top-full left-1/2 -translate-x-1/2 mt-4 w-48 bg-zinc-900 border border-white/10 rounded-xl p-3 shadow-xl backdrop-blur-xl transition-all duration-200 transform z-50 ${showBreakdown ? 'visible opacity-100 translate-y-0' : 'invisible opacity-0 translate-y-2'}`}
                    >
                        <div className="flex flex-col gap-2">
                            <div className="flex justify-between items-center text-xs">
                                <span className="text-gray-400">Subscription</span>
                                <span className="font-bold text-white">{session?.user.subscriptionCredits || 0}</span>
                            </div>
                            <div className="flex justify-between items-center text-xs">
                                <span className="text-gray-400">Extra</span>
                                <span className="font-bold text-white">{session?.user.credits || 0}</span>
                            </div>
                            <div className="h-px bg-white/10 my-1" />
                            <div className="flex justify-between items-center text-xs">
                                <span className="text-gray-300 font-medium">Total Credits</span>
                                <span className="font-bold text-purple-400">{((session?.user.credits || 0) + (session?.user.subscriptionCredits || 0))}</span>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Action Section - Link */}
                <Link href='/pricing'>
                    <div className='flex items-center gap-1.5 bg-white/20 hover:bg-white/30 border border-white/5 px-3 py-1.5 rounded-full transition-colors cursor-pointer'>
                        <span className='text-[10px] font-bold uppercase tracking-wider text-zinc-200 group-hover:text-white transition-colors'>
                            Add
                        </span>
                        <Plus className="w-3 h-3 text-zinc-200 group-hover:text-purple-400 transition-colors" />
                    </div>
                </Link>

            </div>
        </div>
    )

}

export default HeaderDashboard