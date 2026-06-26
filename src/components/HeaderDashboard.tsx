'use client'

import { Plus, Sparkles, ArrowRight } from "lucide-react"
import Image from "next/image"
import Link from "next/link"
import { useSession } from "next-auth/react"
import { useState } from "react"

const HeaderDashboard = () => {
    const { data: session } = useSession()
    const [showBreakdown, setShowBreakdown] = useState(false)

    const totalCredits = (session?.user.credits || 0) + (session?.user.subscriptionCredits || 0)

    return (
        <div className="relative flex w-full h-14 md:h-16 items-center justify-between px-3 md:px-8">

            {/* LEFT: Mobile Logo */}
            <div className="flex items-center">
                <Link
                    href="/"
                    className="flex ml-11 md:ml-0 items-center md:hidden group"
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

            {/* MIDDLE: Upgrade Plan CTA (shown to Free and Basic users on desktop) */}
            {((session?.user?.subscriptionPlan || 'Free') === 'Free' || session?.user?.subscriptionPlan === 'Basic') && (
                <div
                    className="absolute top-1/2 hidden md:flex items-center justify-center z-20"
                    style={{ left: '50%', transform: 'translate(-50%, -50%)' }}
                >
                    <Link href="/pricing">
                        <button className="flex items-center gap-1.5 px-4 py-1.5 rounded-full bg-white hover:bg-zinc-100 text-zinc-950 text-xs font-bold tracking-wide shadow-[0_4px_12px_rgba(255,255,255,0.08)] hover:shadow-[0_6px_20px_rgba(255,255,255,0.15)] transition-all duration-200 cursor-pointer group">
                            <span>Upgrade Plan</span>
                            <ArrowRight className="w-3.5 h-3.5 text-zinc-950 group-hover:translate-x-0.5 transition-transform duration-200" strokeWidth={2.5} />
                        </button>
                    </Link>
                </div>
            )}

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
                        className="flex items-center gap-1.5 md:gap-2 px-3.5 md:px-4 py-1.5 md:py-2 rounded-full bg-white/[0.02] hover:bg-white/[0.06] border border-white/[0.08] hover:border-white/[0.15] transition-all duration-200 focus:outline-none shadow-sm group"
                    >
                        <Sparkles className="w-3.5 h-3.5 text-white/90  transition-colors duration-300" />
                        <span className="font-semibold text-xs md:text-sm text-white/90 group-hover:text-white transition-colors tabular-nums">
                            {totalCredits}
                        </span>
                    </button>

                    {/* Breakdown dropdown */}
                    <div
                        className={`absolute top-full right-0 mt-2.5 w-48 bg-[#0D0D11]/95 backdrop-blur-xl border border-white/[0.08] rounded-2xl p-4 shadow-[0_16px_36px_rgba(0,0,0,0.6)] z-50 transition-all duration-200 ease-out origin-top-right ${showBreakdown
                            ? 'visible opacity-100 scale-100 translate-y-0'
                            : 'invisible opacity-0 scale-95 -translate-y-1'
                            }`}
                    >
                        {/* Subtle inner reflection highlight */}
                        <div className="absolute inset-0 bg-gradient-to-b from-white/[0.02] to-transparent rounded-2xl pointer-events-none" />

                        <div className="relative flex flex-col gap-2.5">
                            <span className="text-[9px] font-mono uppercase tracking-widest text-white/30 mb-0.5">Credit Balance</span>

                            <div className="flex justify-between items-center text-xs">
                                <span className="text-white/50">Subscription</span>
                                <span className="font-semibold text-white/90 tabular-nums">{session?.user.subscriptionCredits || 0}</span>
                            </div>

                            <div className="flex justify-between items-center text-xs">
                                <span className="text-white/50">Extra Packs</span>
                                <span className="font-semibold text-white/90 tabular-nums">{session?.user.credits || 0}</span>
                            </div>

                            <div className="h-px bg-white/[0.06] my-1" />

                            <div className="flex justify-between items-center text-xs pt-0.5">
                                <span className="text-white/80 font-semibold">Total Available</span>
                                <span className="font-extrabold text-[#FF2D87] tabular-nums text-sm drop-shadow-[0_0_8px_rgba(255,45,135,0.15)]">
                                    {totalCredits}
                                </span>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Add credits button */}
                <Link href="/pricing#credit-packs">
                    <button className="flex items-center gap-1 px-3 py-1.5 md:py-2 rounded-full bg-white/[0.02] border border-white/[0.08] hover:border-[#FF2D87]/30 hover:bg-[#FF2D87]/[0.03] text-white/50 hover:text-[#FF4D9E] transition-all duration-200 text-[10px] md:text-[11px] font-bold uppercase tracking-wider group">
                        Add
                        <Plus className="w-3 h-3 text-white/40 group-hover:text-[#FF4D9E] transition-colors duration-200" />
                    </button>
                </Link>

            </div>
        </div>
    )
}

export default HeaderDashboard