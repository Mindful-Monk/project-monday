'use client'

import { Plus, Sparkles } from "lucide-react"
import Image from "next/image"
import Link from "next/link"
import { useSession } from "next-auth/react"
import { useState } from "react"

const HeaderDashboard = () => {
    const { data: session } = useSession()
    const [showBreakdown, setShowBreakdown] = useState(false)

    const totalCredits = (session?.user.credits || 0) + (session?.user.subscriptionCredits || 0)

    return (
        <div className="flex h-14 md:h-16 items-center justify-between px-3 md:px-8">

            {/* LEFT: Mobile Logo */}
            <div className="flex items-center">
                <Link
                    href="/"
                    className="flex ml-10 md:ml-0 items-center md:hidden group"
                    aria-label="NeamX"
                >
                    <span className="font-bold text-lg tracking-tight text-white">Neam</span>
                    <Image
                        src="/logo.webp"
                        alt="X"
                        width={22}
                        height={22}
                        className="object-contain"
                    />
                </Link>
            </div>

            {/* RIGHT: Credit Pill + Add */}
            <div className="flex items-center gap-2">

                {/* Credit display */}
                <div
                    className="relative"
                    onMouseEnter={() => setShowBreakdown(true)}
                    onMouseLeave={() => setShowBreakdown(false)}
                >
                    <button
                        onClick={() => setShowBreakdown(!showBreakdown)}
                        className="flex items-center gap-1.5 md:gap-2 px-3 md:px-4 py-1.5 md:py-2 rounded-full bg-white/[0.04] border border-white/[0.08] hover:border-white/[0.12] transition-all duration-200 focus:outline-none"
                    >
                        <Sparkles className="w-3 h-3 md:w-3.5 md:h-3.5 text-white" />
                        <span className="font-semibold text-xs md:text-sm text-white tabular-nums">
                            {totalCredits}
                        </span>
                    </button>

                    {/* Breakdown dropdown */}
                    <div
                        className={`absolute top-full right-0 mt-2 w-44 bg-[#1a1a1a] border border-white/[0.08] rounded-xl p-3 shadow-xl z-50 transition-all duration-150 ${showBreakdown ? 'visible opacity-100 translate-y-0' : 'invisible opacity-0 translate-y-1'}`}
                    >
                        <div className="flex flex-col gap-2">
                            <div className="flex justify-between items-center text-[11px]">
                                <span className="text-[#A1A1AA]">Subscription</span>
                                <span className="font-semibold text-white tabular-nums">{session?.user.subscriptionCredits || 0}</span>
                            </div>
                            <div className="flex justify-between items-center text-[11px]">
                                <span className="text-[#A1A1AA]">Extra</span>
                                <span className="font-semibold text-white tabular-nums">{session?.user.credits || 0}</span>
                            </div>
                            <div className="h-px bg-white/[0.06] my-0.5" />
                            <div className="flex justify-between items-center text-[11px]">
                                <span className="text-white/60 font-medium">Total</span>
                                <span className="font-bold text-[#FF4D9E] tabular-nums">{totalCredits}</span>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Add credits button */}
                <Link href="/pricing#credit-packs">
                    <button className="flex items-center gap-1 px-2.5 md:px-3 py-1.5 md:py-2 rounded-full bg-white/[0.04] border border-white/[0.08] hover:border-[#FF2D87]/30 hover:bg-[#FF2D87]/[0.04] text-[#A1A1AA] hover:text-[#FF4D9E] transition-all duration-200 text-[10px] md:text-[11px] font-semibold uppercase tracking-wider">
                        Add
                        <Plus className="w-3 h-3" />
                    </button>
                </Link>

            </div>
        </div>
    )
}

export default HeaderDashboard