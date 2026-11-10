'use client'

import type { ReactNode } from 'react'
import Link from 'next/link'
import { useSession } from 'next-auth/react'
import { ArrowRight, ArrowUpRight, CreditCard, FileText, HelpCircle, LifeBuoy, MessageSquare, Shield, UserRound } from 'lucide-react'
import Sidebar from '@/components/Sidebar'
import DynamicBackground from '@/components/DynamicBackground'
import CreditIcon from '@/components/CreditIcon'
import PaymentReceipt from '@/components/PaymentReceipt'
import DeleteAccount from '@/components/settings/DeleteAccount'
import UserProfile from '@/components/settings/UserProfile'
import { addCredits, formatCredits } from '@/lib/credits'

const sections = [
    { id: 'profile', label: 'Profile', icon: UserRound },
    { id: 'billing', label: 'Plan & billing', icon: CreditCard },
    { id: 'resources', label: 'Resources', icon: LifeBuoy },
    { id: 'account', label: 'Account controls', icon: Shield },
]

const resources = [
    { icon: HelpCircle, label: 'Help center', description: 'Guides and answers to common questions.', href: 'https://help.neamx.com/' },
    { icon: MessageSquare, label: 'Share feedback', description: 'Tell us how we can improve your experience.', href: '/settings/feedback' },
    { icon: Shield, label: 'Privacy policy', description: 'How your information is handled.', href: '/privacy-policy' },
    { icon: FileText, label: 'Terms & conditions', description: 'The terms of using NeamX.', href: '/terms-and-conditions' },
    { icon: FileText, label: 'Refund policy', description: 'Information about refunds and eligibility.', href: '/refund-policy' },
    { icon: LifeBuoy, label: 'Contact support', description: 'Get help with your account or billing.', href: '/contact' },
]

const focusStyle = 'focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#FF2D87]'
const panelStyle = 'overflow-hidden rounded-2xl border border-white/[0.08] bg-[#111114]'

function SettingsSection({ id, title, description, children }: { id: string; title: string; description: string; children: ReactNode }) {
    return (
        <section id={id} aria-labelledby={`${id}-heading`} className="scroll-mt-6">
            <div className="mb-4">
                <h2 id={`${id}-heading`} className="text-lg font-semibold tracking-tight text-white">{title}</h2>
                <p className="mt-1 text-sm leading-relaxed text-zinc-400">{description}</p>
            </div>
            {children}
        </section>
    )
}

export default function SettingsPage() {
    const { data: session, status } = useSession()
    const user = session?.user
    const subscriptionCredits = user?.subscriptionCredits ?? 0
    const extraCredits = user?.credits ?? 0

    return (
        <div className="relative min-h-screen w-full overflow-x-hidden bg-[#08080A] text-sm text-white">
            <DynamicBackground />
            <Sidebar>
                <div className="mx-auto w-full max-w-6xl px-4 pb-12 pt-6 sm:px-8 sm:pt-9 lg:px-10">
                <div className="mb-7 flex flex-wrap items-start justify-between gap-4 border-b border-white/[0.08] pb-6">
                    <div>
                        <h1 className="text-3xl font-semibold tracking-tight text-white">Settings</h1>
                        <p className="mt-2 text-sm leading-relaxed text-zinc-400">Your account, credits, and billing. All in one place.</p>
                    </div>
                    <a href="https://help.neamx.com/" target="_blank" rel="noopener noreferrer" className={`inline-flex min-h-10 items-center gap-2 rounded-full border border-white/10 px-4 text-sm font-medium text-zinc-300 transition-colors hover:text-[#FF79B3] ${focusStyle}`}>
                        <HelpCircle className="h-4 w-4" aria-hidden="true" />
                        Get help<span className="sr-only"> (opens in a new tab)</span>
                        <ArrowUpRight className="h-3.5 w-3.5 text-zinc-500" aria-hidden="true" />
                    </a>
                </div>

                {status === 'loading' ? (
                    <div role="status" aria-label="Loading account settings" className="space-y-5">
                        <span className="sr-only">Loading account settings...</span>
                        {[1, 2, 3].map(item => (
                            <div key={item} aria-hidden="true" className={`${panelStyle} space-y-4 p-6 motion-safe:animate-pulse`}>
                                <div className="h-4 w-32 rounded bg-white/[0.08]" />
                                <div className="h-3 w-3/4 rounded bg-white/[0.05]" />
                                <div className="h-12 rounded-lg bg-white/[0.03]" />
                            </div>
                        ))}
                    </div>
                ) : !user ? (
                    <div className={`${panelStyle} p-8 text-center sm:p-12`}>
                        <UserRound className="mx-auto mb-4 h-8 w-8 text-zinc-500" aria-hidden="true" />
                        <h2 className="text-lg font-semibold text-white">Sign in to manage your account</h2>
                        <p className="mt-2 text-sm text-zinc-400">Your profile, credit balance, and billing details will appear here.</p>
                        <Link href="/login" className={`mt-6 inline-flex min-h-10 items-center gap-2 rounded-full bg-[#FF2D87] px-5 text-sm font-semibold text-white transition-colors hover:bg-[#e82578] ${focusStyle}`}>
                            Sign in<ArrowRight className="h-4 w-4" aria-hidden="true" />
                        </Link>
                    </div>
                ) : (
                    <div className="grid min-w-0 gap-7 xl:grid-cols-[172px_minmax(0,1fr)] xl:gap-10">
                        <nav aria-label="Settings sections" className="flex flex-wrap gap-1 border-b border-white/[0.08] pb-4 xl:sticky xl:top-6 xl:flex-col xl:self-start xl:border-0 xl:pb-0">
                            {sections.map(({ id, label, icon: Icon }) => (
                                <a key={id} href={`#${id}`} className={`inline-flex min-h-10 items-center gap-2.5 rounded-lg px-3 text-sm font-medium text-zinc-400 transition-colors hover:text-[#FF79B3] ${focusStyle}`}>
                                    <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />
                                    {label}
                                </a>
                            ))}
                        </nav>

                        <div className="min-w-0 space-y-9">
                            <SettingsSection id="profile" title="Your profile" description="The personal details associated with your account.">
                                <div className={panelStyle}><UserProfile /></div>
                            </SettingsSection>

                            <SettingsSection id="billing" title="Plan & billing" description="Keep track of your plan, available credits, and payment history.">
                                <div className={panelStyle}>
                                    <div className="flex flex-wrap items-center justify-between gap-4 p-5 sm:p-6">
                                        <div className="flex min-w-0 items-center gap-3">
                                            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-[#FF2D87]/20 bg-[#FF2D87]/[0.08] text-[#FF79B3]">
                                                <CreditCard className="h-5 w-5" aria-hidden="true" />
                                            </div>
                                            <div className="min-w-0">
                                                <p className="text-xs text-zinc-400">Current plan</p>
                                                <p className="mt-0.5 break-words text-lg font-semibold text-white">{user.subscriptionPlan || 'Not available'}</p>
                                            </div>
                                        </div>
                                        <Link href="/pricing" className={`inline-flex min-h-10 items-center gap-2 rounded-full border border-white/10 px-4 text-sm font-medium text-zinc-200 transition-colors hover:text-[#FF79B3] ${focusStyle}`}>
                                            View plans<ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                                        </Link>
                                    </div>

                                    <dl className="grid grid-cols-2 gap-y-5 border-y border-white/[0.06] bg-white/[0.015] px-5 py-5 sm:grid-cols-3 sm:px-6">
                                        {[
                                            { label: 'Total available', value: addCredits(subscriptionCredits, extraCredits) },
                                            { label: 'Subscription credits', value: subscriptionCredits },
                                            { label: 'Extra pack credits', value: extraCredits },
                                        ].map(({ label, value }, index) => (
                                            <div key={label} className={index === 0 ? 'col-span-2 sm:col-span-1' : ''}>
                                                <dt className="text-xs text-zinc-400">{label}</dt>
                                                <dd className={`mt-2 flex items-center gap-2 text-xl font-semibold tabular-nums ${index === 0 ? 'text-[#FF79B3]' : 'text-zinc-100'}`}>
                                                    {index === 0 && <CreditIcon className="h-4 w-4" />}
                                                    {formatCredits(value)}
                                                </dd>
                                            </div>
                                        ))}
                                    </dl>

                                    <div className="flex flex-wrap items-center justify-between gap-3 px-5 py-4 sm:px-6">
                                        <p className="text-sm text-zinc-400">Need more room to create?</p>
                                        <Link href="/pricing#credit-packs" className={`inline-flex min-h-9 items-center gap-2 rounded-md text-sm font-medium text-[#FF79B3] transition-colors hover:text-white ${focusStyle}`}>
                                            Add credits<ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                                        </Link>
                                    </div>
                                    <div className="border-t border-white/[0.06]"><PaymentReceipt /></div>
                                </div>
                            </SettingsSection>

                            <SettingsSection id="resources" title="Resources & support" description="Find an answer, share an idea, or get in touch.">
                                <div className={`${panelStyle} grid divide-y divide-white/[0.06] sm:grid-cols-2 sm:divide-y-0`}>
                                    {resources.map(({ icon: Icon, label, description, href }) => {
                                        const external = href.startsWith('https://')
                                        return (
                                            <Link key={label} href={href} target={external ? '_blank' : undefined} rel={external ? 'noopener noreferrer' : undefined} className="group flex min-w-0 items-start gap-3 p-5 transition-colors hover:text-[#FF79B3] focus-visible:outline focus-visible:outline-2 focus-visible:-outline-offset-4 focus-visible:outline-[#FF2D87] sm:border-b sm:border-white/[0.06] sm:odd:border-r sm:[&:nth-last-child(-n+2)]:border-b-0">
                                                <Icon className="mt-0.5 h-4 w-4 shrink-0 text-zinc-500 transition-colors group-hover:text-[#FF79B3]" aria-hidden="true" />
                                                <div className="min-w-0 flex-1">
                                                    <span className="text-sm font-medium text-zinc-200 transition-colors group-hover:text-[#FF79B3]">{label}</span>
                                                    {external && <span className="sr-only"> (opens in a new tab)</span>}
                                                    <p className="mt-1 text-xs leading-relaxed text-zinc-400">{description}</p>
                                                </div>
                                                <ArrowUpRight className="mt-0.5 h-3.5 w-3.5 shrink-0 text-zinc-600" aria-hidden="true" />
                                            </Link>
                                        )
                                    })}
                                </div>
                            </SettingsSection>

                            <SettingsSection id="account" title="Account controls" description="Manage permanent changes to your account.">
                                <div className="rounded-2xl border border-red-400/15 bg-red-400/[0.025]"><DeleteAccount /></div>
                            </SettingsSection>

                            <footer className="flex flex-wrap items-center justify-between gap-x-6 gap-y-3 border-t border-white/[0.08] pt-5 text-xs text-zinc-500">
                                <span>NeamX. Made for creators.</span>
                                <div className="flex flex-wrap items-center gap-4">
                                    {[
                                        { label: 'YouTube', href: 'https://youtube.com/@neamxai' },
                                        { label: 'Instagram', href: 'https://instagram.com/neamx.ai' },
                                        { label: 'X / Twitter', href: 'https://twitter.com/neamxai' },
                                    ].map(({ label, href }) => (
                                        <a key={label} href={href} target="_blank" rel="noopener noreferrer" className={`inline-flex min-h-9 items-center rounded-sm transition-colors hover:text-[#FF79B3] ${focusStyle}`}>
                                            {label}<span className="sr-only"> (opens in a new tab)</span>
                                        </a>
                                    ))}
                                </div>
                            </footer>
                        </div>
                    </div>
                )}
            </div>
        </Sidebar>
    </div>
    )
}
