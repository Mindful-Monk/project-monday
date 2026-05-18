'use client'
import Sidebar from '@/components/Sidebar'
import React from 'react'
import Link from 'next/link'
import { Shield, FileText, HelpCircle, ArrowUpRight, Settings2 } from 'lucide-react'
import { useSession } from 'next-auth/react'
import PaymentReceipt from '@/components/PaymentReceipt'
import DeleteAccount from '@/components/settings/DeleteAccount'
import UserProfile from '@/components/settings/UserProfile'
import HeaderDashboard from '@/components/HeaderDashboard'
import ParticleBackground from '@/components/ParticleBackground'

/* ── Brand SVG icons ─────────────────────────────────────── */
const Youtube = ({ className }: { className?: string }) => (
    <svg viewBox="0 0 24 24" fill="currentColor" className={className}>
        <path d="M22.54 6.42a2.78 2.78 0 0 0-1.95-1.96C18.88 4 12 4 12 4s-6.88 0-8.59.46a2.78 2.78 0 0 0-1.95 1.96A29 29 0 0 0 1 12a29 29 0 0 0 .46 5.58A2.78 2.78 0 0 0 3.41 19.6C5.12 20 12 20 12 20s6.88 0 8.59-.46a2.78 2.78 0 0 0 1.95-1.95A29 29 0 0 0 23 12a29 29 0 0 0-.46-5.58z" />
        <polygon points="9.75 15.02 15.5 12 9.75 8.98 9.75 15.02" fill="white" />
    </svg>
)
const Instagram = ({ className }: { className?: string }) => (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}>
        <rect x="2" y="2" width="20" height="20" rx="5" ry="5" />
        <circle cx="12" cy="12" r="4" />
        <circle cx="17.5" cy="6.5" r="1" fill="currentColor" stroke="none" />
    </svg>
)
const Twitter = ({ className }: { className?: string }) => (
    <svg viewBox="0 0 24 24" fill="currentColor" className={className}>
        <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-4.714-6.231-5.401 6.231H2.746l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
    </svg>
)

/* ── Section label ───────────────────────────────────────── */
const SectionLabel = ({ children }: { children: React.ReactNode }) => (
    <div className="flex items-center gap-3 mb-5 px-1">
        <div className="h-px flex-1 bg-white/[0.05]" />
        <span className="text-[11px] font-semibold uppercase tracking-[0.16em] text-white/30">
            {children}
        </span>
        <div className="h-px flex-1 bg-white/[0.05]" />
    </div>
)

/* ── Dark card wrapper ───────────────────────────────────── */
const DarkCard = ({ children, className = '' }: { children: React.ReactNode; className?: string }) => (
    <div className={`bg-[#111113] border border-white/[0.07] rounded-2xl overflow-hidden transition-all duration-200 hover:border-[#FF2D87]/20 ${className}`}>
        {children}
    </div>
)

/* ── Page ────────────────────────────────────────────────── */
const SettingsPage = () => {
    const { data: session } = useSession()

    const quickLinks = [
        { icon: Shield,   label: 'Privacy Policy',      href: '/privacy-policy' },
        { icon: FileText, label: 'Terms & Conditions',  href: '/terms-and-conditions' },
        { icon: FileText, label: 'Refund Policy',       href: '/refund-policy' },
        { icon: HelpCircle, label: 'Help Center',       href: 'https://help.neamx.com/' },
    ]

    return (
        <div className="relative bg-[#1414148e]">
            <Sidebar>
                <div className="relative min-h-screen">
                    <ParticleBackground />
                    <HeaderDashboard />

                    <div className="relative z-10 max-w-3xl mx-auto px-4 sm:px-6 pt-10 pb-20">

                        {/* ── Page Header ── */}
                        <div className="mb-10 mt-4">
                            <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-[#FF2D87]/10 border border-[#FF2D87]/20 text-[#FF2D87] text-xs font-semibold mb-4 tracking-wider uppercase">
                                <Settings2 className="w-3.5 h-3.5" />
                                Account
                            </div>
                            <h1 className="text-3xl md:text-4xl font-bold text-white tracking-tight leading-tight">
                                Settings
                            </h1>
                            <p className="mt-2 text-white/40 text-sm">
                                Manage your account, billing, and preferences
                            </p>
                        </div>

                        {/* ── Profile card ── */}
                        <section className="mb-10">
                            <SectionLabel>Your Account</SectionLabel>
                            {/* UserProfile renders its own card; wrap in our dark shell */}
                            <DarkCard>
                                <UserProfile />
                            </DarkCard>
                        </section>

                        {/* ── Billing & Danger Zone ── */}
                        <section className="mb-10">
                            <SectionLabel>Billing & Account</SectionLabel>
                            <div className="space-y-3">
                                <DarkCard>
                                    <PaymentReceipt />
                                </DarkCard>
                                <DarkCard>
                                    <DeleteAccount />
                                </DarkCard>
                            </div>
                        </section>

                        {/* ── Resources & Support ── */}
                        <section className="mb-10">
                            <SectionLabel>Resources & Support</SectionLabel>
                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                                {quickLinks.map((link) => (
                                    <Link
                                        key={link.label}
                                        href={link.href}
                                        target={link.href.startsWith('http') ? '_blank' : undefined}
                                        rel={link.href.startsWith('http') ? 'noopener noreferrer' : undefined}
                                        className="group flex items-center gap-4 p-4 bg-[#111113] border border-white/[0.07] rounded-2xl hover:border-[#FF2D87]/25 hover:bg-[#161618] transition-all duration-200"
                                    >
                                        <div className="p-2.5 bg-[#FF2D87]/10 border border-[#FF2D87]/15 rounded-xl flex-shrink-0 group-hover:bg-[#FF2D87]/15 transition-colors duration-200">
                                            <link.icon className="w-4 h-4 text-[#FF2D87]" />
                                        </div>
                                        <span className="flex-1 text-sm font-medium text-white/60 group-hover:text-white transition-colors duration-200">
                                            {link.label}
                                        </span>
                                        <ArrowUpRight className="w-4 h-4 text-white/20 group-hover:text-[#FF2D87] transition-colors duration-200 flex-shrink-0" />
                                    </Link>
                                ))}
                            </div>
                        </section>

                        {/* ── Social / Community ── */}
                        <section className="mb-10">
                            <SectionLabel>Follow NeamX</SectionLabel>
                            <div className="flex items-center justify-center gap-3">
                                {[
                                    {
                                        href: 'https://youtube.com/@neamxai',
                                        label: 'YouTube',
                                        icon: Youtube,
                                        hoverBg: 'hover:bg-red-500/10',
                                        hoverBorder: 'hover:border-red-500/30',
                                        hoverText: 'group-hover:text-red-400',
                                    },
                                    {
                                        href: 'https://instagram.com/neamx.ai',
                                        label: 'Instagram',
                                        icon: Instagram,
                                        hoverBg: 'hover:bg-[#FF2D87]/10',
                                        hoverBorder: 'hover:border-[#FF2D87]/30',
                                        hoverText: 'group-hover:text-[#FF2D87]',
                                    },
                                    {
                                        href: 'https://twitter.com/neamxai',
                                        label: 'X / Twitter',
                                        icon: Twitter,
                                        hoverBg: 'hover:bg-white/5',
                                        hoverBorder: 'hover:border-white/20',
                                        hoverText: 'group-hover:text-white',
                                    },
                                ].map(({ href, label, icon: Icon, hoverBg, hoverBorder, hoverText }) => (
                                    <a
                                        key={label}
                                        href={href}
                                        target="_blank"
                                        rel="noopener noreferrer"
                                        aria-label={label}
                                        className={`group w-12 h-12 bg-[#111113] border border-white/[0.07] rounded-xl flex items-center justify-center transition-all duration-200 hover:scale-105 ${hoverBg} ${hoverBorder}`}
                                    >
                                        <Icon className={`w-5 h-5 text-white/30 transition-colors duration-200 ${hoverText}`} />
                                    </a>
                                ))}
                            </div>
                        </section>

                        {/* ── Footer ── */}
                        <div className="text-center pt-6 border-t border-white/[0.05]">
                            <p className="text-xs text-white/20">
                                © 2026 NeamX Inc. All rights reserved.
                            </p>
                        </div>

                    </div>
                </div>
            </Sidebar>
        </div>
    )
}

export default SettingsPage