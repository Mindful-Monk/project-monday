'use client'

import Link from 'next/link'
import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import {
    Share2, Star, Video, ArrowRight,
    Zap, ChevronDown, Sparkles,
    Clock, Trophy, Gift, HelpCircle
} from 'lucide-react'
import Header from '@/components/Header'
import Footer from '@/components/Footer'
import Sidebar from '@/components/Sidebar'
import ParticleBackground from '@/components/ParticleBackground'

// ─── Types ────────────────────────────────────────────────────────────────────

type TaskStatus = 'active' | 'coming_soon'

interface Task {
    id: string
    emoji: string
    title: string
    description: string
    reward: string
    rewardNote: string
    platforms: string[]
    steps: string[]
    tally: string
    cta: string
    accent: boolean
    badge?: string
    status: TaskStatus
}

// ─── Tasks — add new tasks here ──────────────────────────────────────────────

const TASKS: Task[] = [
    {
        id: 'social',
        emoji: '📣',
        title: 'Tag us on social media',
        description: 'Post about NeamX and tag @neamx.ai on Instagram or @neamxai on X & Facebook.',
        reward: 'Up to 50 credits',
        rewardNote: 'Based on reach & engagement',
        platforms: ['Instagram', 'X (Twitter)', 'Facebook'],
        steps: [
            'Post about NeamX and tag @neamx.ai on Instagram or @neamxai on X & Facebook.',
            'Copy the URL of your post',
            'Submit the link using the button below',
            'We review within 24 hours and add credits to your account.',
        ],
        tally: 'https://tally.so/r/9qRPrV',
        cta: 'Submit your post',
        accent: false,
        badge: '🔥 Most popular',
        status: 'active',
    },
    {
        id: 'feedback',
        emoji: '⭐',
        title: 'Give us feedback',
        description: 'Tell us what you think about NeamX.',
        reward: 'Up to 50 credits',
        rewardNote: 'Based on the quality of feedback',
        platforms: [],
        steps: [
            'Complete the feedback form honestly',
            'Submit it',
            'We review within 24 hours and add credits',
        ],
        tally: 'https://tally.so/r/Npb1QB',
        cta: 'Give us feedback',
        accent: false,
        status: 'active',
    },
    {
        id: 'video',
        emoji: '🎬',
        title: 'Create a video about NeamX',
        description: 'Make a tutorial, honest review, or "I tried NeamX" video. Publish on YouTube or Instagram Reels.',
        reward: 'Up to 100 credits',
        rewardNote: 'Based on quality & reach',
        platforms: ['YouTube', 'Instagram Reels'],
        steps: [
            'Create a genuine video about NeamX',
            'Publish it on YouTube or Instagram Reels',
            'Submit the video URL below',
        ],
        tally: 'https://tally.so/r/jaJArE',
        cta: 'Submit your video',
        accent: false,
        badge: '💎 Most credits',
        status: 'active',
    },
    // ─── Add future tasks below this line ────────────────────────────────────
    {
        id: 'refer',
        emoji: '✍️',
        title: 'Refer to a friend',
        description: 'Refer NeamX to a friend and make him purchase a plan',
        reward: 'Up to 75 credits',
        rewardNote: 'Based on purchase',
        platforms: ['Referral'],
        steps: [
            'Refer to a friend',
            'Submit the referral',
        ],
        tally: 'https://tally.so/r/YOUR_BLOG_FORM_ID',
        cta: 'Submit your post',
        accent: false,
        status: 'coming_soon',
    },
]

// ─── Robot character ──────────────────────────────────────────────────────────

function Robot() {
    return (
        <>
            <style>{`
        @keyframes robotBob{0%,100%{transform:translateY(0)}50%{transform:translateY(-14px)}}
        @keyframes eyeBlink{0%,88%,100%{transform:scaleY(1)}93%{transform:scaleY(0.08)}}
        @keyframes antennaPulse{0%,100%{opacity:.5;transform:scale(1)}50%{opacity:1;transform:scale(1.35)}}
        @keyframes armR{0%,100%{transform:rotate(-8deg)}50%{transform:rotate(18deg)}}
        @keytml armL{0%,100%{transform:rotate(8deg)}50%{transform:rotate(-18deg)}}
        @keyframes floatA{0%,100%{transform:translateY(0) rotate(-3deg)}50%{transform:translateY(-18px) rotate(4deg)}}
        @keyframes floatB{0%,100%{transform:translateY(0) rotate(3deg)}50%{transform:translateY(-14px) rotate(-5deg)}}
        @keyframes floatC{0%,100%{transform:translateY(0) rotate(0deg)}50%{transform:translateY(-22px) rotate(8deg)}}
        @keyframes star{0%,100%{opacity:0;transform:scale(.4)}50%{opacity:1;transform:scale(1)}}
        .rb{animation:robotBob 3s ease-in-out infinite}
        .re{animation:eyeBlink 4.5s ease-in-out infinite;transform-origin:center}
        .ra{animation:antennaPulse 2s ease-in-out infinite}
        .rl{animation:armL 2.5s ease-in-out infinite 0.3s;transform-origin:top right}
        .fa{animation:floatA 4s ease-in-out infinite}
        .fb{animation:floatB 5s ease-in-out infinite .7s}
        .fc{animation:floatC 3.5s ease-in-out infinite 1.2s}
        .s1{animation:star 2.2s ease-in-out infinite}
        .s2{animation:star 2.2s ease-in-out infinite .8s}
        .s3{animation:star 2.2s ease-in-out infinite 1.6s}
      `}</style>

            <div className="relative w-48 h-56 mx-auto">
                {/* Floating cards */}
                <div className="fa absolute -left-20 top-6 opacity-75">
                    <div className="w-16 h-11 rounded-xl bg-gradient-to-br from-[#FF2D87]/25 to-[#FF2D87]/5 border border-[#FF2D87]/30 flex flex-col items-center justify-center gap-0.5">
                        <Zap className="w-3 h-3 text-[#FF2D87]" />
                        <span className="text-[9px] font-bold text-[#FF2D87]">VIRAL</span>
                    </div>
                </div>
                <div className="fb absolute -right-16 top-10 opacity-70">
                    <div className="w-14 h-10 rounded-xl bg-white/[0.06] border border-white/10 flex flex-col items-center justify-center gap-0.5">
                        <span className="text-sm">📈</span>
                        <span className="text-[8px] font-bold text-zinc-400">CTR ↑</span>
                    </div>
                </div>
                <div className="fc absolute -left-14 bottom-10 opacity-65">
                    <div className="w-12 h-12 rounded-xl bg-[#FF2D87]/10 border border-[#FF2D87]/20 flex items-center justify-center">
                        <Star className="w-5 h-5 text-yellow-400" />
                    </div>
                </div>

                {/* Sparkles */}
                <div className="s1 absolute -top-3 right-6">
                    <svg width="14" height="14" viewBox="0 0 16 16"><path d="M8 0L9.5 6.5L16 8L9.5 9.5L8 16L6.5 9.5L0 8L6.5 6.5L8 0Z" fill="#FF2D87" opacity=".9" /></svg>
                </div>
                <div className="s2 absolute top-4 -right-2">
                    <svg width="9" height="9" viewBox="0 0 16 16"><path d="M8 0L9.5 6.5L16 8L9.5 9.5L8 16L6.5 9.5L0 8L6.5 6.5L8 0Z" fill="#FF2D87" opacity=".6" /></svg>
                </div>
                <div className="s3 absolute -bottom-1 right-12">
                    <svg width="11" height="11" viewBox="0 0 16 16"><path d="M8 0L9.5 6.5L16 8L9.5 9.5L8 16L6.5 9.5L0 8L6.5 6.5L8 0Z" fill="white" opacity=".35" /></svg>
                </div>

                {/* SVG Robot */}
                <svg className="rb absolute left-1/2 -translate-x-1/2 w-40 h-52 drop-shadow-[0_0_32px_rgba(255,45,135,0.35)]" viewBox="0 0 160 210" fill="none" xmlns="http://www.w3.org/2000/svg">
                    {/* Antenna */}
                    <line x1="80" y1="18" x2="80" y2="38" stroke="#FF2D87" strokeWidth="2.5" strokeLinecap="round" />
                    <circle className="ra" cx="80" cy="11" r="8" fill="#FF2D87" />
                    <circle cx="80" cy="11" r="4" fill="white" />
                    {/* Head */}
                    <rect x="38" y="38" width="84" height="60" rx="18" fill="#1a1a1a" stroke="#FF2D87" strokeWidth="1.5" />
                    <rect x="44" y="44" width="72" height="48" rx="13" fill="#0f0f0f" />
                    {/* Eyes */}
                    <g className="re"><rect x="52" y="56" width="20" height="20" rx="6" fill="#FF2D87" opacity=".9" /><rect x="57" y="61" width="7" height="7" rx="2.5" fill="white" /></g>
                    <g className="re" style={{ animationDelay: '0.4s' }}><rect x="88" y="56" width="20" height="20" rx="6" fill="#FF2D87" opacity=".9" /><rect x="93" y="61" width="7" height="7" rx="2.5" fill="white" /></g>
                    {/* Mouth */}
                    <rect x="62" y="83" width="36" height="8" rx="4" fill="#FF2D87" opacity=".15" />
                    <rect x="67" y="85" width="26" height="4" rx="2" fill="#FF2D87" opacity=".5" />
                    {/* Neck */}
                    <rect x="68" y="98" width="24" height="12" rx="4" fill="#1a1a1a" stroke="#2a2a2a" strokeWidth="1" />
                    {/* Body */}
                    <rect x="26" y="110" width="108" height="76" rx="20" fill="#1a1a1a" stroke="#FF2D87" strokeWidth="1.5" />
                    <rect x="33" y="117" width="94" height="62" rx="15" fill="#0f0f0f" />
                    {/* Chest panel */}
                    <rect x="46" y="124" width="68" height="44" rx="10" fill="#161616" stroke="#2a2a2a" strokeWidth="1" />
                    <circle cx="62" cy="137" r="6" fill="#FF2D87" opacity=".85" />
                    <circle cx="80" cy="137" r="6" fill="#FF2D87" opacity=".4" />
                    <circle cx="98" cy="137" r="6" fill="#FF2D87" opacity=".15" />
                    <rect x="52" y="151" width="56" height="7" rx="3.5" fill="#FF2D87" opacity=".1" />
                    <rect x="52" y="151" width="32" height="7" rx="3.5" fill="#FF2D87" opacity=".4" />
                    {/* Left arm */}
                    <g className="rl"><rect x="6" y="114" width="22" height="52" rx="11" fill="#1a1a1a" stroke="#2a2a2a" strokeWidth="1" /><rect x="4" y="158" width="26" height="18" rx="9" fill="#1a1a1a" stroke="#FF2D87" strokeWidth="1" /></g>
                    {/* Right arm */}
                    <g className="rr"><rect x="132" y="114" width="22" height="52" rx="11" fill="#1a1a1a" stroke="#2a2a2a" strokeWidth="1" /><rect x="130" y="158" width="26" height="18" rx="9" fill="#1a1a1a" stroke="#FF2D87" strokeWidth="1" /></g>
                    {/* Legs */}
                    <rect x="46" y="182" width="26" height="24" rx="9" fill="#1a1a1a" stroke="#2a2a2a" strokeWidth="1" />
                    <rect x="88" y="182" width="26" height="24" rx="9" fill="#1a1a1a" stroke="#2a2a2a" strokeWidth="1" />
                </svg>
            </div>
        </>
    )
}

// ─── Platform Links Mapping ──────────────────────────────────────────────────

const PLATFORM_LINKS: Record<string, string> = {
    'X (Twitter)': 'https://twitter.com/neamxai',
    'Instagram': 'https://instagram.com/neamx.ai',
    'Facebook': 'https://www.facebook.com/neamxai/',
    'Trustpilot': 'https://www.trustpilot.com',
    'YouTube': 'https://youtube.com/@neamxai',
    'Instagram Reels': 'https://instagram.com/neamx.ai',
    'Substack': 'https://substack.com',
}

// ─── Task card ────────────────────────────────────────────────────────────────

function TaskCard({ task, index }: { task: Task; index: number }) {
    const [expanded, setExpanded] = useState(false)
    const isSoon = task.status === 'coming_soon'

    return (
        <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4, delay: index * 0.07 }}
            className={`
        relative rounded-2xl border overflow-hidden transition-all duration-300
        ${isSoon
                    ? 'bg-[#0d0d0d] border-white/[0.05]'
                    : task.accent
                        ? 'bg-gradient-to-br from-[#FF2D87]/[0.07] to-transparent border-[#FF2D87]/25 hover:border-[#FF2D87]/45 hover:shadow-[0_0_40px_rgba(255,45,135,0.1)]'
                        : 'bg-[#111] border-white/[0.07] hover:border-white/[0.16] hover:shadow-[0_8px_30px_rgba(0,0,0,0.4)]'
                }
      `}
        >
            {task.accent && !isSoon && (
                <div className="absolute top-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-[#FF2D87] to-transparent" />
            )}

            <div className={`p-6 ${isSoon ? 'opacity-50' : ''}`}>
                <div className="flex items-start gap-4">

                    {/* Emoji */}
                    <div className={`
            w-14 h-14 rounded-2xl flex items-center justify-center text-2xl flex-shrink-0 border
            ${isSoon ? 'bg-white/[0.02] border-white/[0.05]' : task.accent ? 'bg-[#FF2D87]/15 border-[#FF2D87]/20 shadow-[0_0_20px_rgba(255,45,135,0.12)]' : 'bg-white/[0.05] border-white/[0.08]'}
          `}>
                        {isSoon ? '🔒' : task.emoji}
                    </div>

                    <div className="flex-1 min-w-0">
                        <div className="flex items-start justify-between gap-3 mb-1.5 flex-wrap">
                            <div className="flex items-center gap-2 flex-wrap">
                                <h3 className="text-base font-semibold text-white">{task.title}</h3>
                                {task.badge && !isSoon && (
                                    <span className="text-[10px] px-2 py-0.5 rounded-full bg-[#FF2D87]/10 border border-[#FF2D87]/20 text-[#FF2D87] font-semibold">
                                        {task.badge}
                                    </span>
                                )}
                                {isSoon && (
                                    <span className="inline-flex items-center gap-1 text-[10px] px-2 py-0.5 rounded-full bg-white/[0.05] border border-white/[0.07] text-zinc-500 font-semibold">
                                        <Clock className="w-2.5 h-2.5" /> Coming soon
                                    </span>
                                )}
                            </div>
                            {/* Reward */}
                            <div className={`flex-shrink-0 inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border ${isSoon ? 'bg-white/[0.03] border-white/[0.06]' : 'bg-[#FF2D87]/10 border-[#FF2D87]/20'}`}>
                                <Zap className={`w-3.5 h-3.5 ${isSoon ? 'text-zinc-600' : 'text-[#FF2D87]'}`} />
                                <span className={`text-xs font-bold whitespace-nowrap ${isSoon ? 'text-zinc-600' : 'text-[#FF2D87]'}`}>{task.reward}</span>
                            </div>
                        </div>
                        <p className="text-sm text-zinc-400 leading-relaxed">{task.description}</p>
                    </div>
                </div>

                {/* Platform chips */}
                <div className="flex flex-wrap gap-1.5 mt-4 ml-[4.5rem]">
                    {task.platforms.map((p) => {
                        const link = PLATFORM_LINKS[p];
                        if (link && !isSoon) {
                            return (
                                <a
                                    key={p}
                                    href={link}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="text-[10px] px-2 py-0.5 rounded-full  border  text-[#FF2D87] bg-[#FF2D87]/10 border-[#FF2D87]/30 hover:text-[#ff2e89] hover:bg-[#FF2D87]/25 hover:border-[#FF2D87]/50 transition-all duration-200 cursor-pointer"
                                >
                                    {p}
                                </a>
                            );
                        }
                        return (
                            <span
                                key={p}
                                className="text-[10px] px-2 py-0.5 rounded-full bg-white/[0.04] border border-white/[0.07] text-zinc-500 select-none"
                            >
                                {p}
                            </span>
                        );
                    })}
                </div>

                {/* Steps + CTA */}
                {!isSoon && (
                    <div className="mt-4 ml-[4.5rem]">
                        <button onClick={() => setExpanded(!expanded)} className="flex items-center gap-1.5 text-xs text-zinc-500 hover:text-zinc-300 transition-colors cursor-pointer mb-0">
                            <ChevronDown className={`w-3.5 h-3.5 transition-transform duration-200 ${expanded ? 'rotate-180' : ''}`} />
                            {expanded ? 'Hide steps' : 'How to complete'}
                        </button>

                        <AnimatePresence>
                            {expanded && (
                                <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} exit={{ height: 0, opacity: 0 }} transition={{ duration: 0.2 }} className="overflow-hidden">
                                    <div className="pt-3 space-y-2">
                                        {task.steps.map((step, i) => (
                                            <div key={i} className="flex items-start gap-2.5">
                                                <div className={`w-4 h-4 rounded-full flex items-center justify-center flex-shrink-0 mt-0.5 text-[9px] font-bold ${task.accent ? 'bg-[#FF2D87]/15 text-[#FF2D87]' : 'bg-white/[0.06] text-zinc-400'}`}>{i + 1}</div>
                                                <p className="text-xs text-zinc-400 leading-relaxed">{step}</p>
                                            </div>
                                        ))}
                                    </div>
                                </motion.div>
                            )}
                        </AnimatePresence>

                        <div className="flex items-center justify-between mt-4">
                            <p className="text-[10px] text-zinc-600">{task.rewardNote}</p>
                            <a href={task.tally} target="_blank" rel="noopener noreferrer"
                                className={`inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-semibold transition-all duration-200 group/btn ${task.accent ? 'bg-[#FF2D87] text-white hover:bg-[#FF4D9E] shadow-[0_0_20px_rgba(255,45,135,0.25)]' : 'bg-white/[0.08] text-white border border-white/[0.12] hover:bg-white/[0.14]'}`}
                            >
                                {task.cta}
                                <ArrowRight className="w-3.5 h-3.5 group-hover/btn:translate-x-0.5 transition-transform" />
                            </a>
                        </div>
                    </div>
                )}
            </div>
        </motion.div>
    )
}

// ─── FAQ ─────────────────────────────────────────────────────────────────────

const FAQS = [
    { q: 'How long does verification take?', a: 'We manually review every submission within 24 hours. Credits appear in your account once approved.' },
    { q: 'How many tasks can I complete?', a: 'Each active task once per account — currently 3 tasks for up to 200 credits total. More tasks mean more credits available as we add them.' },
    { q: 'What earns more credits on social posts?', a: 'Reach, engagement, and quality. A genuine, well-made post from a smaller account can earn more than a low-effort post from a large one.' },
    { q: 'Can I submit a post I made before this page existed?', a: 'Yes — as long as the post is still live and you tagged NeamX, it counts.' },
    { q: 'What if my submission is rejected?', a: 'We\'ll tell you why. Usually the post is too low-effort or doesn\'t genuinely mention NeamX. Fix it and resubmit.' },
]

function FaqItem({ q, a }: { q: string; a: string }) {
    const [open, setOpen] = useState(false)
    return (
        <div className={`rounded-xl border overflow-hidden transition-all duration-200 ${open ? 'border-[#FF2D87]/20 bg-[#FF2D87]/[0.02]' : 'border-white/[0.06] bg-[#111]'}`}>
            <button onClick={() => setOpen(!open)} className="w-full flex items-center justify-between px-4 py-4 text-left cursor-pointer">
                <span className="text-sm font-medium text-white pr-4">{q}</span>
                <div className={`flex-shrink-0 w-6 h-6 rounded-full flex items-center justify-center transition-all duration-200 ${open ? 'bg-[#FF2D87]/15 rotate-180' : 'bg-white/[0.05]'}`}>
                    <ChevronDown className={`w-3.5 h-3.5 ${open ? 'text-[#FF2D87]' : 'text-zinc-500'}`} />
                </div>
            </button>
            <AnimatePresence>
                {open && (
                    <motion.div initial={{ height: 0 }} animate={{ height: 'auto' }} exit={{ height: 0 }} transition={{ duration: 0.2 }} className="overflow-hidden">
                        <p className="text-sm text-zinc-400 leading-relaxed px-4 pb-4">{a}</p>
                    </motion.div>
                )}
            </AnimatePresence>
        </div>
    )
}

// ─── Page ─────────────────────────────────────────────────────────────────────

export default function FreeCreditsPage() {
    return (
        <div className='relative text-sm w-screen  bg-[#1414148e] min-h-screen'>

            <Sidebar>
                <ParticleBackground />
                <div className="min-h-screen  text-white font-sans selection:bg-[#FF2D87]/20 overflow-x-hidden">
                    <style>{`
        @keyframes gradShift{0%,100%{background-position:0% 50%}50%{background-position:100% 50%}}
        .grad-text{background:linear-gradient(135deg,#FF2D87,#FF8C42,#FF2D87,#C026D3);background-size:300% 300%;animation:gradShift 4s ease infinite;-webkit-background-clip:text;-webkit-text-fill-color:transparent;background-clip:text}
        @keyframes ticker{0%{transform:translateX(0)}100%{transform:translateX(-50%)}}
        .ticker{animation:ticker 22s linear infinite}
        @keyframes pulseRing{0%{transform:scale(1);opacity:.3}100%{transform:scale(2.2);opacity:0}}
        .pulse1{animation:pulseRing 3s ease-out infinite}
        .pulse2{animation:pulseRing 3s ease-out infinite 1.5s}
      `}</style>



                    <main className="relative z-10">


                        {/* ── Hero ──────────────────────────────────────────────────────── */}
                        <section className="pt-16 pb-12 px-4 text-center">
                            <div className="max-w-4xl mx-auto">


                                <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }}>
                                    <h1 className="text-2xl sm:text-4xl md:text-6xl font-black tracking-tighter leading-none mb-2">
                                        We're giving away
                                    </h1>
                                    <h1 className="text-3xl sm:text-5xl md:text-7xl font-black tracking-tighter leading-none mb-6">
                                        <span className="grad-text">10,000</span>
                                        <span className="text-white"> credits.</span>
                                    </h1>
                                </motion.div>

                                <motion.p initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.2 }} className="text-sm sm:text-lg text-zinc-400 max-w-lg mx-auto mb-12 leading-relaxed">
                                    Complete the tasks and earn free credits.
                                </motion.p>

                                {/* Robot + pulse rings */}
                                <motion.div initial={{ opacity: 0, scale: 0.8 }} animate={{ opacity: 1, scale: 1 }} transition={{ delay: 0.3, type: 'spring', stiffness: 90 }} className="flex justify-center mb-12">
                                    <div className="relative">
                                        <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
                                            <div className="relative w-32 h-32">
                                                <div className="pulse1 absolute inset-0 rounded-full border border-[#FF2D87]/40" />
                                                <div className="pulse2 absolute inset-0 rounded-full border border-[#FF2D87]/25" />
                                            </div>
                                        </div>
                                        <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
                                            <div className="w-48 h-48 rounded-full bg-[#FF2D87]/[0.07] blur-3xl" />
                                        </div>
                                        <Robot />
                                    </div>
                                </motion.div>



                            </div>
                        </section>

                        {/* ── Tasks ─────────────────────────────────────────────────────── */}
                        <section className="px-4 pb-20 max-w-3xl mx-auto">
                            <div className="flex items-center justify-between mb-5">
                                <div>
                                    <h2 className="text-xl font-bold text-white">Complete a task. Earn credits.</h2>
                                    <p className="text-sm text-zinc-600 mt-0.5">New tasks added regularly — check back for more ways to earn.</p>
                                </div>
                            </div>

                            <div className="space-y-3">
                                {TASKS.map((task, i) => (
                                    <TaskCard key={task.id} task={task} index={i} />
                                ))}
                            </div>

                            <p className="text-center text-xs text-zinc-700 mt-4">
                                More tasks coming — stay tuned.
                            </p>
                        </section>


                        {/* ── Earn credits banner ─────────────────────────────────────────── */}
                        <section className="px-4 pb-20 max-w-3xl mx-auto">
                            <div className="relative overflow-hidden rounded-2xl p-8 text-center border border-[#FF2D87]/20 bg-gradient-to-br from-[#FF2D87]/[0.06] to-transparent">
                                <div className="absolute top-0 left-1/2 -translate-x-1/2 w-64 h-32 bg-[#FF2D87]/10 blur-3xl rounded-full pointer-events-none" />
                                <div className="relative z-10">
                                    <Trophy className="w-7 h-7 text-[#FF2D87] mx-auto mb-3" />
                                    <h3 className="text-lg font-bold text-white mb-2">Earn up to 200 free credits.</h3>
                                    <p className="text-sm text-zinc-400 max-w-sm mx-auto mb-5">
                                        Complete simple tasks and unlock free credits to generate thumbnails — no card needed.
                                    </p>
                                    <Link href="/thumbnail">
                                        <button className="inline-flex items-center gap-2 px-6 py-2.5 bg-[#FF2D87] text-white rounded-full font-semibold text-sm hover:bg-[#FF4D9E] transition-colors shadow-[0_0_24px_rgba(255,45,135,0.25)]">
                                            Start generating thumbnails
                                            <ArrowRight className="w-4 h-4" />
                                        </button>
                                    </Link>
                                </div>
                            </div>
                        </section>

                        {/* ── FAQ ───────────────────────────────────────────────────────── */}
                        <section className="px-4 pb-24 max-w-3xl mx-auto">
                            <div className="flex items-center gap-2 mb-5">
                                <HelpCircle className="w-4 h-4 text-zinc-500" />
                                <h2 className="text-lg font-semibold text-white">Common questions</h2>
                            </div>
                            <div className="space-y-2">
                                {FAQS.map((faq, i) => <FaqItem key={i} q={faq.q} a={faq.a} />)}
                            </div>
                        </section>

                    </main>

                </div>

            </Sidebar>
        </div>
    )
}