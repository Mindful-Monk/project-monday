'use client'

import { useEffect, useRef, useState, type MouseEvent, type ReactNode } from 'react'
import { usePathname } from 'next/navigation'
import { useSession } from 'next-auth/react'
import Image from 'next/image'
import Link from 'next/link'
import {
    ArrowUpRight, Check, ChevronDown, Compass, Download, Palette, Plus, Search,
    Sparkles, Type, ImagePlus, type LucideIcon,
} from 'lucide-react'
import CreditIcon from '@/components/CreditIcon'
import {
    DropdownMenu, DropdownMenuContent, DropdownMenuItem,
    DropdownMenuLabel, DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover'
import { useProjectNavigation } from '@/context/ProjectNavigationContext'
import { useToast } from '@/context/ToastContext'
import styles from './HeaderDashboard.module.css'
import { addCredits, formatCredits } from '@/lib/credits'

type ProductLink = { name: string; href: string; icon: LucideIcon; isNew?: boolean }

const productLinks: ProductLink[] = [
    { name: 'Image', href: '/image', icon: ImagePlus, isNew: true },
    { name: 'Thumbnail', href: '/thumbnail', icon: Sparkles },
    // { name: 'Styles', href: '/styles', icon: Palette },
    { name: 'Keywords', href: '/keywords', icon: Search },
    { name: 'Video Title', href: '/title', icon: Type },
    { name: 'Thumbnail Downloader', href: '/thumbnail-downloader', icon: Download },
    { name: 'Explore', href: '/explore', icon: Compass },
]

const NewBadge = () => <span className={styles.newBadge}>New</span>

const isModifiedClick = (event: MouseEvent<HTMLAnchorElement>) =>
    event.metaKey || event.ctrlKey || event.shiftKey || event.altKey

const HeaderDashboard = ({ sidebarToggle }: { sidebarToggle: ReactNode }) => {
    const { data: session, status } = useSession()
    const pathname = usePathname()
    const { navigate } = useProjectNavigation()
    const toast = useToast()
    const [creditsOpen, setCreditsOpen] = useState(false)
    const creditsCloseTimer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined)
    const openCredits = () => {
        clearTimeout(creditsCloseTimer.current)
        setCreditsOpen(true)
    }
    const closeCredits = () => {
        clearTimeout(creditsCloseTimer.current)
        creditsCloseTimer.current = setTimeout(() => setCreditsOpen(false), 150)
    }
    useEffect(() => () => clearTimeout(creditsCloseTimer.current), [])
    const totalCredits = addCredits(session?.user.credits || 0, session?.user.subscriptionCredits || 0)
    const isFree = Boolean(session?.user) && (session?.user.subscriptionPlan || 'Free') === 'Free'
    const creditActionLabel = isFree ? 'Upgrade' : session?.user ? 'Add credits' : 'See plans'
    const creditActionHref = isFree || !session?.user ? '/pricing#pricing-plans' : '/pricing#credit-packs'
    const isActive = (href: string) => pathname === href || pathname.startsWith(`${href}/`)
    const currentTool = productLinks.find(item => isActive(item.href))
    const compactCredits = new Intl.NumberFormat('en', { notation: 'compact', maximumFractionDigits: 2 }).format(totalCredits)
    const go = async (href: string) => {
        try {
            await navigate(href, href.startsWith('/pricing') ? { scroll: true } : undefined)
        } catch (error) {
            toast.showError(error instanceof Error ? error.message : 'Your project could not be saved. Please try again.')
        }
    }
    const handleNavigationClick = (event: MouseEvent<HTMLAnchorElement>, href: string) => {
        if (isModifiedClick(event)) return
        event.preventDefault()
        void go(href)
    }

    return (
        <header className="flex h-14 w-full shrink-0 items-center gap-2 bg-transparent px-3 sm:gap-5 sm:px-5">
            <div className="flex shrink-0 items-center gap-2 sm:gap-3">
                {sidebarToggle}
                <Link href="/" onClick={event => handleNavigationClick(event, '/')} className="flex items-center rounded-md focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#FF2D87]" aria-label="NeamX home">
                    <span className="hidden text-xl font-bold tracking-tight text-white sm:inline">Neam</span>
                    <Image src="/logo.webp" alt="" width={28} height={28} className="object-contain" />
                </Link>
            </div>

            <div className="hidden h-5 w-px shrink-0 bg-white/10 sm:block" aria-hidden="true" />

            <nav aria-label="Product tools" className="hidden h-full min-w-0 flex-1 items-center gap-1 min-[1100px]:flex">
                {productLinks.map(item => {
                    const active = isActive(item.href)
                    return (
                        <Link
                            key={item.href}
                            href={item.href}
                            aria-current={active ? 'page' : undefined}
                            onClick={event => handleNavigationClick(event, item.href)}
                            className={`relative inline-flex h-full shrink-0 items-center gap-1.5 whitespace-nowrap px-3 text-sm font-medium transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-[-4px] focus-visible:outline-[#FF2D87] ${active
                                ? 'text-[#FF79B3]'
                                : 'text-white/60 hover:text-[#FF79B3]'
                                }`}
                        >
                            {item.name}
                            {item.isNew && <NewBadge />}
                        </Link>
                    )
                })}
            </nav>

            <div className="min-w-0 flex-1 min-[1100px]:hidden">
                <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                        <button
                            type="button"
                            aria-label={currentTool ? `${currentTool.name}, switch tool` : 'Open product tools'}
                            className="group inline-flex min-h-10 max-w-full items-center gap-1.5 rounded-lg px-2 text-sm font-medium text-white/90 transition-colors hover:text-[#FF79B3] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#FF2D87] sm:gap-2 sm:px-3"
                        >
                            <span className="truncate">{currentTool?.name || 'Tools'}</span>
                            {currentTool?.isNew && <NewBadge />}
                            <ChevronDown className="h-3.5 w-3.5 shrink-0 text-white/45 transition-colors group-hover:text-[#FF79B3]" aria-hidden="true" />
                        </button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="start" side="bottom" sideOffset={12} className="w-60 rounded-xl border-white/10 bg-[#141417] p-1.5 text-white shadow-2xl">
                        <DropdownMenuLabel className="px-2.5 py-2 text-[10px] font-semibold uppercase tracking-wider text-white/40">
                            Switch tool
                        </DropdownMenuLabel>
                        {productLinks.map(item => {
                            const Icon = item.icon
                            const active = isActive(item.href)
                            return (
                                <DropdownMenuItem key={item.href} asChild className="group rounded-lg p-0 focus:bg-transparent focus:text-[#FF79B3]">
                                    <Link
                                        href={item.href}
                                        aria-current={active ? 'page' : undefined}
                                        onClick={event => handleNavigationClick(event, item.href)}
                                        className={`flex min-h-10 items-center gap-2.5 rounded-lg px-2.5 text-sm transition-colors hover:text-[#FF79B3] ${active ? 'text-[#FF79B3]' : 'text-white/65'}`}
                                    >
                                        <Icon className={`h-4 w-4 transition-colors group-hover:text-[#FF79B3] group-focus:text-[#FF79B3] ${active ? 'text-[#FF79B3]' : 'text-white/50'}`} aria-hidden="true" />
                                        <span>{item.name === 'Downloader' ? 'Thumbnail downloader' : item.name}</span>
                                        {item.isNew && <NewBadge />}
                                        {active && <Check className="ml-auto h-3.5 w-3.5 text-[#FF79B3]" aria-hidden="true" />}
                                    </Link>
                                </DropdownMenuItem>
                            )
                        })}
                    </DropdownMenuContent>
                </DropdownMenu>
            </div>

            <div className="flex shrink-0 items-center gap-1.5 sm:gap-2">
                {status === 'loading' && !session ? <div role="status" className="flex h-9 w-20 items-center justify-center rounded-full border border-white/[0.08] bg-white/[0.025]"><span className="sr-only">Loading credit balance…</span><span aria-hidden="true" className="h-3 w-11 rounded bg-white/[0.07] motion-safe:animate-pulse" /></div> : <Popover open={creditsOpen} onOpenChange={open => {
                    clearTimeout(creditsCloseTimer.current)
                    setCreditsOpen(open)
                }}>
                    <PopoverTrigger asChild>
                        <button
                            type="button"
                            aria-label={`${totalCredits} credits. Show balance details`}
                            onPointerEnter={event => { if (event.pointerType === 'mouse') openCredits() }}
                            onPointerLeave={event => { if (event.pointerType === 'mouse') closeCredits() }}
                            className="flex min-h-9 items-center gap-1.5 rounded-full border border-white/[0.08] bg-white/[0.025] px-3 text-sm font-medium text-white/85 transition-colors hover:text-[#FF79B3] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#FF2D87] sm:gap-2 sm:px-3.5"
                        >
                            <CreditIcon className="h-3.5 w-3.5" />
                            <span aria-hidden="true" className="tabular-nums sm:hidden">{compactCredits}</span>
                            <span aria-hidden="true" className="hidden tabular-nums sm:inline">{formatCredits(totalCredits)}</span>
                        </button>
                    </PopoverTrigger>
                    <PopoverContent
                        align="end"
                        sideOffset={8}
                        aria-label="Credit balance"
                        onPointerEnter={event => { if (event.pointerType === 'mouse') openCredits() }}
                        onPointerLeave={event => { if (event.pointerType === 'mouse') closeCredits() }}
                        onOpenAutoFocus={event => event.preventDefault()}
                        onCloseAutoFocus={event => event.preventDefault()}
                        className="w-64 rounded-xl border-white/10 bg-[#141417] p-4 text-white shadow-2xl"
                    >
                        <h2 className="mb-4 text-sm font-medium text-white">Credit balance</h2>
                        <dl className="grid gap-3 text-xs">
                            <div className="flex items-center justify-between gap-3">
                                <dt className="text-white/55">Subscription</dt>
                                <dd className="tabular-nums text-white/90">{formatCredits(session?.user.subscriptionCredits || 0)}</dd>
                            </div>
                            <div className="flex items-center justify-between gap-3">
                                <dt className="text-white/55">Extra packs</dt>
                                <dd className="tabular-nums text-white/90">{formatCredits(session?.user.credits || 0)}</dd>
                            </div>
                            <div className="flex items-center justify-between gap-3 border-t border-white/[0.08] pt-3 font-semibold">
                                <dt className="text-white/80">Total available</dt>
                                <dd className="tabular-nums text-[#FF79B3]">{formatCredits(totalCredits)}</dd>
                            </div>
                        </dl>
                    </PopoverContent>
                </Popover>}

                {status === 'loading' && !session ? <div role="status" className="h-9 w-24 rounded-full bg-white/[0.06] motion-safe:animate-pulse"><span className="sr-only">Loading plan options…</span></div> : <Link
                    href={creditActionHref}
                    aria-label={creditActionLabel}
                    onClick={event => handleNavigationClick(event, creditActionHref)}
                    className="inline-flex min-h-9 items-center justify-center gap-1.5 rounded-full bg-white px-3 text-sm font-semibold text-[#141417] transition-colors hover:bg-white/90 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#FF2D87] sm:px-3.5"
                >
                    {!isFree && <Plus className="h-3.5 w-3.5" aria-hidden="true" />}
                    <span className={session?.user && !isFree ? 'hidden sm:inline' : undefined}>{creditActionLabel}</span>
                    {isFree && <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />}
                </Link>}
            </div>
        </header>
    )
}

export default HeaderDashboard
