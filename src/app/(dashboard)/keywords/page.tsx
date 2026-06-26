'use client'
import React, { useState, useEffect, useMemo, useRef } from 'react';
import ReactDOM from 'react-dom';
import {
    Search, TrendingUp, BarChart3, Target, Eye, Download,
    RefreshCw, AlertCircle, Copy, Check, Info, SortAsc, SortDesc,
    Sparkles,
    Wand2,
    Sparkle,
    Plus,
    Loader2
} from 'lucide-react';
import Sidebar from '@/components/Sidebar';
import ParticleBackground from '@/components/ParticleBackground';
import Link from 'next/link';
import Image from 'next/image';
import { motion } from 'framer-motion';
import { useSession } from 'next-auth/react';
import { Progress } from '@/components/ui/progress';
import { InsufficientCreditsMessage } from '@/components/InsufficientCreditsMessage';
import HeaderDashboard from '@/components/HeaderDashboard';
import { SubscriptionExpiredMessage } from '@/components/SubscriptionExpiredMessage';
import { Skeleton } from '@/components/ui/skeleton';

// Types
interface Keyword {
    keyword: string;
    searchVolume: number;
    keywordDifficulty: number;
    competitionLevel: "Low" | "Medium" | "High";
    overallOpportunityScore: number;
    trendIndicator: "Declining" | "Stable" | "Rising";
    clickPotential: "High" | "Medium" | "Low";
    estimatedCTR: number;
}

interface ApiResponse {
    success: boolean;
    message: string;
    data: {
        keywords: Keyword[];
        metadata: {
            generatedAt: string;
            topic: string;
            totalKeywords: number;
            model: string;
            requestId: string;
        };
        summary?: {
            highOpportunityKeywords: number;
            risingTrends: number;
            averageSearchVolume: number;
            averageDifficulty: number;
        };
    };
    error?: string;
    code?: string;
}

const KEYWORD_GENERATION_COST = 1;

// Tooltip Component
const Tooltip: React.FC<{ content: string; children: React.ReactNode }> = ({ content, children }) => {
    const [showTooltip, setShowTooltip] = useState(false);
    const [coords, setCoords] = useState({ x: 0, y: 0 });
    const triggerRef = useRef<HTMLSpanElement>(null);

    const handleMouseEnter = () => {
        if (triggerRef.current) {
            const rect = triggerRef.current.getBoundingClientRect();
            setCoords({
                x: rect.left + rect.width / 2,
                y: rect.top - 8,
            });
        }
        setShowTooltip(true);
    };

    return (
        <span className="relative inline-block">
            <span
                ref={triggerRef}
                onMouseEnter={handleMouseEnter}
                onMouseLeave={() => setShowTooltip(false)}
                className="cursor-help"
            >
                {children}
            </span>
            {showTooltip && typeof window !== 'undefined' &&
                ReactDOM.createPortal(
                    <span
                        className="fixed px-3 py-2 text-sm bg-zinc-800 text-white rounded-lg shadow-xl border border-white/10 whitespace-nowrap normal-case pointer-events-none"
                        style={{
                            zIndex: 9999,
                            left: coords.x,
                            top: coords.y,
                            transform: 'translate(-50%, -100%)',
                        }}
                    >
                        {content}
                    </span>,
                    document.body
                )
            }
        </span>
    );
};

// Copy Button Component
const CopyButton: React.FC<{ text: string; size?: 'sm' | 'md' }> = ({ text, size = 'sm' }) => {
    const [copied, setCopied] = useState(false);

    const handleCopy = async () => {
        try {
            await navigator.clipboard.writeText(text);
            setCopied(true);
            setTimeout(() => setCopied(false), 2000);
        } catch (err) {
            console.error('Failed to copy:', err);
        }
    };

    const iconSize = size === 'sm' ? 'w-3 h-3' : 'w-4 h-4';
    const padding = size === 'sm' ? 'p-1' : 'p-2';

    return (
        <button
            onClick={handleCopy}
            className={`${padding} rounded-lg transition-all duration-300 ${copied
                ? 'bg-green-500/20 text-green-400 scale-110 shadow-sm shadow-green-500/20'
                : 'text-zinc-500 hover:text-purple-400 hover:bg-purple-500/10'
                }`}
            title={copied ? "Copied!" : "Copy keyword"}
        >
            <span className={`block transition-transform duration-200 ${copied ? 'scale-110' : 'scale-100'}`}>
                {copied ? <Check className={`${iconSize} text-green-400`} /> : <Copy className={iconSize} />}
            </span>
        </button>
    );
};

const NeamXKeywordResearch: React.FC = () => {
    const [topic, setTopic] = useState('');
    const [count, setCount] = useState(10);
    const [includeMetrics, setIncludeMetrics] = useState(true);
    const [loading, setLoading] = useState(false);
    const [results, setResults] = useState<ApiResponse | null>(null);
    const [error, setError] = useState<string | null>(null);
    const [selectedKeywords, setSelectedKeywords] = useState<Set<number>>(new Set());
    const [selectAll, setSelectAll] = useState(false);
    const [sortField, setSortField] = useState<string>('');
    const [sortDirection, setSortDirection] = useState<'asc' | 'desc'>('desc');
    const [progress, setProgress] = useState(0);
    const [progressText, setProgressText] = useState("Analyzing your topic...");
    const [showCreditMessage, setShowCreditMessage] = useState(false);
    const [showSubscriptionMessage, setShowSubscriptionMessage] = useState(false);
    const [copiedSelected, setCopiedSelected] = useState(false);

    const { data: session, status, update } = useSession()

    const [isFree, setIsFree] = useState(false); // State to track free availability

    const checkIsFree = async () => {
        try {
            const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/fetchIsFree`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
            });
            const data = await response.json();
            if (data.success) {
                setIsFree(data.isFree);
            }
        } catch (error) {
            console.error("Failed to check free limit:", error);
        }
    };

    useEffect(() => {
        if (status === "authenticated") {
            checkIsFree();
        }
    }, [status]);


    const handleSubmit = async () => {
        if (!(status === "authenticated")) {
            return;
        }

        if (session?.user?.subscriptionStatus === 'expired') {
            setShowSubscriptionMessage(true);
            return;
        }

        if (!topic.trim()) return;

        setShowCreditMessage(false);
        setShowSubscriptionMessage(false);
        setProgress(0);
        setLoading(true);
        setError(null);
        setResults(null);
        setSelectedKeywords(new Set());
        setSelectAll(false);

        let afterInterval;
        if (count === 10) {
            afterInterval = 110;
        }
        else {
            afterInterval = 190;
        }

        const interval = setInterval(() => {
            setProgress((prev) => {
                let newProgress = prev + 1;
                if (newProgress >= 100) {
                    clearInterval(interval);
                    return 100;
                }
                return newProgress;
            });
        }, afterInterval);

        try {
            const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/generateKeywords`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({
                    topic: topic.trim(),
                    count,
                    includeMetrics,
                }),
            });

            const data: ApiResponse = await response.json();

            if (data.success) {
                setResults(data);
                await update(); // Update credits
                await checkIsFree(); // Re-check free limit status
            } else {
                setError(data.error || 'An error occurred');
            }
        } catch (err) {
            setError('Network error occurred. Please try again.');
        } finally {
            setLoading(false);
            setProgress(100)
        }
    };

    useEffect(() => {
        let newText = "Analyzing your topic...";
        if (progress >= 100) newText = "Ready! Generating your results...";
        else if (progress >= 90) newText = "Finalizing keyword list...";
        else if (progress >= 75) newText = "Optimizing keywords for visibility and engagement...";
        else if (progress >= 50) newText = "Filtering low-quality terms...";
        else if (progress >= 30) newText = "Checking keyword trends and competition...";
        else if (progress >= 15) newText = "Finding high-performing YouTube keywords...";

        setProgressText(newText);
    }, [progress]);


    const handleKeywordSelect = (index: number) => {
        const newSelected = new Set(selectedKeywords);
        if (newSelected.has(index)) {
            newSelected.delete(index);
        } else {
            newSelected.add(index);
        }
        setSelectedKeywords(newSelected);
        setSelectAll(newSelected.size === results?.data.keywords.length);
    };

    const handleSelectAll = () => {
        if (selectAll) {
            setSelectedKeywords(new Set());
            setSelectAll(false);
        } else {
            const allIndices = new Set(results?.data.keywords.map((_, index) => index) || []);
            setSelectedKeywords(allIndices);
            setSelectAll(true);
        }
    };

    const copySelectedKeywords = async () => {
        if (!results || selectedKeywords.size === 0) return;

        const selectedKeywordTexts = Array.from(selectedKeywords)
            .map(index => results.data.keywords[index].keyword)
            .join(', ');

        try {
            await navigator.clipboard.writeText(selectedKeywordTexts);
            setCopiedSelected(true);
            setTimeout(() => setCopiedSelected(false), 2000);
        } catch (err) {
            console.error('Failed to copy:', err);
        }
    };

    const sortKeywords = (field: string) => {
        if (!results) return;

        const direction = sortField === field && sortDirection === 'desc' ? 'asc' : 'desc';
        setSortField(field);
        setSortDirection(direction);

        const sorted = [...results.data.keywords].sort((a, b) => {
            let aVal: any = a[field as keyof Keyword];
            let bVal: any = b[field as keyof Keyword];

            if (typeof aVal === 'string') aVal = aVal.toLowerCase();
            if (typeof bVal === 'string') bVal = bVal.toLowerCase();

            if (direction === 'asc') {
                return aVal > bVal ? 1 : -1;
            } else {
                return aVal < bVal ? 1 : -1;
            }
        });

        setResults({
            ...results,
            data: {
                ...results.data,
                keywords: sorted
            }
        });
    };

    const getTrendIcon = (trend: string) => {
        switch (trend) {
            case 'Rising':
                return <TrendingUp className="w-4 h-4 text-green-400" />;
            case 'Declining':
                return <TrendingUp className="w-4 h-4 text-red-400 rotate-180" />;
            default:
                return <BarChart3 className="w-4 h-4 text-zinc-400" />;
        }
    };

    const getCompetitionColor = (level: string) => {
        switch (level) {
            case 'Low':
                return 'text-green-400 bg-green-500/10 border-green-500/20';
            case 'Medium':
                return 'text-yellow-400 bg-yellow-500/10 border-yellow-500/20';
            case 'High':
                return 'text-red-400 bg-red-500/10 border-red-500/20';
            default:
                return 'text-zinc-400 bg-zinc-500/10 border-zinc-500/20';
        }
    };

    const getOpportunityColor = (score: number) => {
        if (score >= 80) return 'text-green-400';
        if (score >= 60) return 'text-yellow-400';
        return 'text-red-400';
    };

    const exportToCSV = () => {
        if (!results?.data.keywords) return;

        const headers = [
            'Keyword',
            'Search Volume',
            'Difficulty',
            'Competition',
            'Opportunity Score',
            'Trend',
            'Click Potential',
            'Estimated CTR'
        ];

        const csvContent = [
            headers.join(','),
            ...results.data.keywords.map(keyword => [
                `"${keyword.keyword}"`,
                keyword.searchVolume,
                keyword.keywordDifficulty,
                keyword.competitionLevel,
                keyword.overallOpportunityScore,
                keyword.trendIndicator,
                keyword.clickPotential,
                keyword.estimatedCTR
            ].join(','))
        ].join('\n');

        const blob = new Blob([csvContent], { type: 'text/csv' });
        const url = window.URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `neamx-keywords-${results.data.metadata.topic.replace(/\s+/g, '-')}.csv`;
        a.click();
        window.URL.revokeObjectURL(url);
    };

    return (
        <div className='relative flex min-h-screen bg-[#08080A] overflow-x-hidden text-sm w-screen'>
            {/* ── Dynamic Glowing Background ── */}
            <div className="absolute inset-0 pointer-events-none overflow-hidden z-0" aria-hidden="true">
                {/* Subtle Grid Overlay */}
                <div className="absolute inset-0 bg-[linear-gradient(to_right,#80808012_1px,transparent_1px),linear-gradient(to_bottom,#80808012_1px,transparent_1px)] bg-[size:24px_24px] [mask-image:radial-gradient(ellipse_60%_50%_at_50%_0%,#000_70%,transparent_100%)] opacity-50" />

                {/* Glow Blob 1: Top-Right (Pink/Magenta) */}
                <motion.div
                    animate={{
                        x: [0, -30, 0],
                        y: [0, 40, 0],
                        scale: [1, 1.1, 1]
                    }}
                    transition={{ duration: 15, repeat: Infinity, ease: "easeInOut" }}
                    className="absolute -top-[15%] -right-[10%] w-[600px] h-[600px] rounded-full bg-gradient-to-br from-[#FF2D87] to-[#FF8FBE] opacity-[0.08] blur-[80px] will-change-transform transform-gpu"
                />

                {/* Glow Blob 2: Mid-Left (Purple/Indigo) */}
                <motion.div
                    animate={{
                        x: [0, 40, 0],
                        y: [0, -30, 0],
                        scale: [1, 1.15, 1]
                    }}
                    transition={{ duration: 18, repeat: Infinity, ease: "easeInOut", delay: 2 }}
                    className="absolute top-[20%] -left-[10%] w-[550px] h-[550px] rounded-full bg-gradient-to-tr from-[#8B5CF6] to-[#6366F1] opacity-[0.06] blur-[80px] will-change-transform transform-gpu"
                />

                {/* Glow Blob 3: Bottom-Center (Magenta/Violet) */}
                <motion.div
                    animate={{
                        x: [0, -20, 20, 0],
                        y: [0, -20, 0],
                        scale: [1, 1.05, 1]
                    }}
                    transition={{ duration: 20, repeat: Infinity, ease: "easeInOut", delay: 5 }}
                    className="absolute -bottom-[10%] left-[20%] w-[800px] h-[600px] rounded-full bg-gradient-to-r from-[#FF2D87] via-[#8B5CF6] to-transparent opacity-[0.07] blur-[90px] will-change-transform transform-gpu"
                />

                {/* Noise Texture Overlay */}
                <div className="absolute inset-0 opacity-[0.025]" style={{ backgroundImage: 'url("data:image/svg+xml,%3Csvg viewBox=\'0 0 256 256\' xmlns=\'http://www.w3.org/2000/svg\'%3E%3Cfilter id=\'noise\'%3E%3CfeTurbulence type=\'fractalNoise\' baseFrequency=\'0.8\' numOctaves=\'4\' stitchTiles=\'stitch\'/%3E%3C/filter%3E%3Crect width=\'100%25\' height=\'100%25\' filter=\'url(%23noise)\' opacity=\'0.5\'/%3E%3C/svg%3E")' }} />
            </div>

            <Sidebar>
                <div className='flex-1 flex flex-col min-w-0 relative mb-20 min-h-screen'>
                    {/* Header */}
                    <HeaderDashboard />

                    <div className='md:mx-6 mx-3 relative'>
                        {/* ─── PAGE HEADER ─── */}
                        <div className="text-center mt-12 md:mt-20 mb-8 md:mb-12 flex flex-col items-center">
                            {/* Decorative top badge */}
                            {/* <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[10px] font-extrabold tracking-wider uppercase bg-[#FF2D87]/10 border border-[#FF2D87]/20 text-[#FF2D87] mb-4 shadow-[0_0_15px_rgba(255,45,135,0.08)]">
                                <TrendingUp className="w-3 h-3" />
                                <span>Keyword Researcher</span>
                            </div> */}

                            <h1 className="text-2xl sm:text-3xl md:text-5xl font-extrabold tracking-tight mb-3 md:mb-4 text-transparent bg-clip-text bg-gradient-to-r from-white via-white to-gray-400 px-2 leading-tight">
                                Find keywords for your video.
                            </h1>

                            <p className="text-zinc-500 text-xs sm:text-sm md:text-base max-w-md mx-auto font-medium leading-relaxed">
                                Uncover high-volume search terms and optimization insights to rank your content.
                            </p>
                        </div>

                        {/* Input Card — matches thumbnail page card style */}
                        <div className='max-w-3xl mx-auto mb-10'>
                            <div className="border border-white/[0.08] bg-[#121214]/80 backdrop-blur-xl shadow-2xl shadow-black/80 rounded-3xl overflow-hidden">
                                <div className='px-4 py-4 md:px-6 md:py-5'>
                                    {/* Topic input */}
                                    <div className="relative mb-3">
                                        <Search className="absolute left-2 top-1/2 -translate-y-1/2 text-white/20 w-4 h-4 pointer-events-none" />
                                        <input
                                            type="text"
                                            id="topic"
                                            value={topic}
                                            onChange={(e) => setTopic(e.target.value)}
                                            onKeyDown={(e) => { if (e.key === 'Enter') handleSubmit(); }}
                                            placeholder="Enter your video topic or niche..."
                                            className="w-full pl-8 pr-4 py-2 md:py-3 bg-transparent border-none outline-none ring-0 text-sm md:text-base text-white placeholder:text-white/25 focus:ring-0"
                                        />
                                    </div>

                                    {/* Options bar */}
                                    <div className='flex flex-col md:flex-row md:items-center md:justify-between gap-3  pt-4 mt-3'>
                                        <div className='flex flex-wrap gap-2'>
                                            {/* Count picker */}
                                            <select
                                                id="count"
                                                value={count}
                                                onChange={(e) => setCount(Number(e.target.value))}
                                                className="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-white/[0.06] border border-white/[0.08] text-xs text-white/70 hover:bg-white/[0.09] transition-colors cursor-pointer outline-none"
                                            >
                                                <option value={10}>10 Keywords</option>
                                                <option value={30}>30 Keywords</option>
                                            </select>

                                            {/* Metrics toggle */}
                                            <button
                                                type="button"
                                                onClick={() => setIncludeMetrics(v => !v)}
                                                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full border text-xs transition-colors ${includeMetrics
                                                    ? 'bg-[#FF2D87]/10 border-[#FF2D87]/30 text-[#FF2D87]'
                                                    : 'bg-white/[0.06] border-white/[0.08] text-white/50 hover:bg-white/[0.09]'
                                                    }`}
                                            >
                                                <BarChart3 className="w-3.5 h-3.5" />
                                                Detailed metrics
                                            </button>
                                        </div>

                                        {/* Submit */}
                                        <button
                                            type="button"
                                            disabled={loading}
                                            onClick={handleSubmit}
                                            className={`flex items-center justify-center gap-2 h-10 px-5 rounded-xl font-semibold text-sm transition-all duration-200 ${loading
                                                ? 'bg-white/5 text-white/30 cursor-not-allowed border border-white/5'
                                                : 'bg-gradient-to-r from-[#FF2D87] to-[#FF4D9E] text-white hover:shadow-[0_0_20px_rgba(255,45,135,0.4)] hover:scale-[1.02] active:scale-[0.98]'
                                                }`}
                                        >
                                            {loading ?
                                                <Loader2 className="w-4 h-4 animate-spin" />
                                                : ''}
                                            {loading ? 'Analyzing...' : 'Find Keywords'}
                                            <span className="flex items-center gap-0.5 bg-black/20 px-1.5 py-0.5 rounded-lg text-[10px] font-bold">
                                                <Sparkle className="w-3 h-3 fill-current" />
                                                {isFree ? 'FREE' : KEYWORD_GENERATION_COST}
                                            </span>
                                        </button>
                                    </div>
                                </div>
                            </div>

                            {/* Suggestion chips */}
                            {!loading && !results && (
                                <div className="mt-5 px-1">
                                    <span className="text-xs text-gray-600 font-medium mb-2.5 block">Try one of these:</span>
                                    <div className="flex flex-col gap-1.5">
                                        {['Personal finance tips for beginners', 'How to grow on YouTube', 'Best gaming monitors 2026', 'Easy dinner recipes'].map((s) => (
                                            <button
                                                key={s}
                                                type="button"
                                                onClick={() => setTopic(s)}
                                                className="inline-flex w-fit items-center gap-2 px-3 py-2 rounded-lg bg-transparent hover:bg-white/[0.03] text-xs text-gray-500 hover:text-gray-300 transition-all duration-200 cursor-pointer text-left group"
                                            >
                                                <span className="text-gray-600 group-hover:text-gray-400">→</span>
                                                {s}
                                            </button>
                                        ))}
                                    </div>
                                </div>
                            )}
                        </div>

                        {/* Error Messages */}
                        <SubscriptionExpiredMessage isOpen={showSubscriptionMessage} onClose={() => setShowSubscriptionMessage(false)} />
                        <InsufficientCreditsMessage isOpen={showCreditMessage} onClose={() => setShowCreditMessage(false)} />

                        {error && (
                            <div className="max-w-3xl mx-auto mb-8 bg-red-500/10 border border-red-500/20 rounded-xl p-4 flex items-center gap-3">
                                <AlertCircle className="w-5 h-5 text-red-400" />
                                <span className="text-red-200 font-medium">
                                    {error.includes("upgrade plan") ? (
                                        <>
                                            {error.split("upgrade plan")[0]}
                                            <Link href="/pricing" className="underline hover:text-red-100 transition-colors">
                                                upgrade plan
                                            </Link>
                                            {error.split("upgrade plan")[1]}
                                        </>
                                    ) : (
                                        error
                                    )}
                                </span>
                            </div>
                        )}

                        {loading && (
                            <div className="max-w-5xl mx-auto space-y-4 mb-12 px-1">
                                {/* Progress bar */}
                                <div className="space-y-2">
                                    <div className="w-full h-1 bg-white/[0.06] rounded-full overflow-hidden">
                                        <div
                                            className="h-full bg-[#FF2D87] rounded-full transition-all duration-300"
                                            style={{ width: `${progress}%` }}
                                        />
                                    </div>
                                    <p className="text-white/35 text-xs text-center animate-pulse">{progressText}</p>
                                </div>

                                {/* Skeleton table preview */}
                                <div className="border border-white/[0.08] bg-[#121214]/80 backdrop-blur-xl shadow-2xl shadow-black/80 rounded-2xl overflow-hidden">
                                    <div className="px-5 py-4 border-b border-white/[0.06] flex items-center justify-between">
                                        <div className="space-y-2">
                                            <Skeleton className="h-5 w-40 bg-white/[0.07]" />
                                            <Skeleton className="h-3 w-64 bg-white/[0.04]" />
                                        </div>
                                        <Skeleton className="h-8 w-28 bg-white/[0.05]" />
                                    </div>
                                    <div className="divide-y divide-white/5">
                                        {Array.from({ length: count }).map((_, i) => (
                                            <div key={i} className="flex items-center gap-4 px-5 py-3.5">
                                                <Skeleton className="h-3 flex-1 bg-white/[0.06]" style={{ maxWidth: `${60 + (i % 3) * 15}%` }} />
                                                <Skeleton className="h-3 w-14 bg-white/[0.04]" />
                                                <Skeleton className="h-3 w-16 bg-white/[0.04]" />
                                                <Skeleton className="h-5 w-14 rounded-full bg-white/[0.05]" />
                                                <Skeleton className="h-3 w-10 bg-white/[0.04]" />
                                                <Skeleton className="h-3 w-12 bg-white/[0.04]" />
                                            </div>
                                        ))}
                                    </div>
                                </div>
                            </div>
                        )}

                        {/* Results */}
                        {results && (
                            <div className="max-w-7xl mx-auto space-y-6 pb-20">
                                {/* Summary Cards */}
                                {results.data.summary && (
                                    <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
                                        {[
                                            { icon: Target, color: 'text-[#FF2D87]', bg: 'bg-[#FF2D87]/10', value: results.data.summary.highOpportunityKeywords, label: 'High Opportunity', tip: 'Easy to rank + high interest = great keyword potential.' },
                                            { icon: TrendingUp, color: 'text-emerald-400', bg: 'bg-emerald-500/10', value: results.data.summary.risingTrends, label: 'Rising Trends', tip: 'These keywords are trending up on YouTube.' },
                                            { icon: Eye, color: 'text-blue-400', bg: 'bg-blue-500/10', value: results.data.summary.averageSearchVolume.toLocaleString(), label: 'Avg. Volume', tip: 'How many people search these keywords monthly.' },
                                            { icon: BarChart3, color: 'text-amber-400', bg: 'bg-amber-500/10', value: `${results.data.summary.averageDifficulty}%`, label: 'Avg. Difficulty', tip: 'How hard it is to rank for these keywords.' },
                                        ].map(({ icon: Icon, color, bg, value, label, tip }) => (
                                            <div key={label} className="bg-[#121214]/50 backdrop-blur-md border border-white/[0.06] hover:border-[#FF2D87]/30 hover:shadow-[0_0_15px_rgba(255,45,135,0.06)] hover:bg-[#121214]/85 rounded-2xl p-4 transition-all duration-300">
                                                <div className={`w-8 h-8 ${bg} rounded-xl flex items-center justify-center mb-3`}>
                                                    <Icon className={`w-4 h-4 ${color}`} />
                                                </div>
                                                <p className="text-xl font-bold text-white mb-0.5">{value}</p>
                                                <div className="flex items-center gap-1 text-xs text-white/40">
                                                    {label}
                                                    <Tooltip content={tip}><Info className="w-3 h-3" /></Tooltip>
                                                </div>
                                            </div>
                                        ))}
                                    </div>
                                )}

                                {/* Keywords Table */}
                                <div className="border border-white/[0.08] bg-[#121214]/80 backdrop-blur-xl shadow-2xl shadow-black/80 rounded-2xl overflow-hidden">
                                    <div className="px-5 py-4 border-b border-white/[0.06]">
                                        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
                                            <div>
                                                <h2 className="text-xl font-bold text-white">
                                                    Keyword Results
                                                </h2>
                                                <p className="text-sm text-zinc-400">
                                                    Found {results.data.metadata.totalKeywords} keywords for "{results.data.metadata.topic}"
                                                </p>
                                            </div>
                                            <div className="flex items-center gap-3">
                                                {selectedKeywords.size > 0 && (
                                                    <button
                                                        onClick={copySelectedKeywords}
                                                        className={`flex items-center gap-2 px-4 py-2 text-sm rounded-lg transition-all duration-300 ${copiedSelected
                                                            ? 'text-green-400 bg-green-500/15 border border-green-500/25 shadow-sm shadow-green-500/10 scale-105'
                                                            : 'text-purple-300 bg-purple-500/10 border border-purple-500/20 hover:bg-purple-500/20'
                                                            }`}
                                                    >
                                                        <span className={`transition-transform duration-200 ${copiedSelected ? 'scale-110' : 'scale-100'}`}>
                                                            {copiedSelected ? <Check className="w-4 h-4 text-green-400" /> : <Copy className="w-4 h-4" />}
                                                        </span>
                                                        {copiedSelected ? 'Copied!' : `Copy Selected (${selectedKeywords.size})`}
                                                    </button>
                                                )}
                                                <button
                                                    onClick={exportToCSV}
                                                    className="flex items-center gap-2 px-4 py-2 text-sm text-zinc-300 hover:text-white border border-white/10 rounded-lg hover:bg-white/5 transition-colors"
                                                >
                                                    <Download className="w-4 h-4" />
                                                    Export CSV
                                                </button>
                                            </div>
                                        </div>
                                    </div>

                                    <div className="overflow-x-auto">
                                        <table className="w-full">
                                            <thead className="bg-black/20">
                                                <tr>
                                                    <th className="px-6 py-4 text-left">
                                                        <div className="flex items-center gap-3">
                                                            <input
                                                                type="checkbox"
                                                                checked={selectAll}
                                                                onChange={handleSelectAll}
                                                                className="w-4 h-4 text-purple-600 bg-zinc-800 border-zinc-600 rounded focus:ring-purple-500 focus:ring-offset-zinc-900"
                                                            />
                                                            <span className="text-xs font-bold text-zinc-500 uppercase tracking-wider">
                                                                Keyword
                                                            </span>
                                                        </div>
                                                    </th>
                                                    <th className="px-6 py-4 text-left">
                                                        <button
                                                            onClick={() => sortKeywords('searchVolume')}
                                                            className="flex items-center gap-1 text-xs font-bold text-zinc-500 uppercase tracking-wider hover:text-zinc-300"
                                                        >
                                                            Volume
                                                            <Tooltip content="Monthly search volume estimate">
                                                                <Info className="w-3 h-3" />
                                                            </Tooltip>
                                                            {sortField === 'searchVolume' && (
                                                                sortDirection === 'desc' ? <SortDesc className="w-3 h-3" /> : <SortAsc className="w-3 h-3" />
                                                            )}
                                                        </button>
                                                    </th>
                                                    <th className="px-6 py-4 text-left">
                                                        <button
                                                            onClick={() => sortKeywords('keywordDifficulty')}
                                                            className="flex items-center gap-1 text-xs font-bold text-zinc-500 uppercase tracking-wider hover:text-zinc-300"
                                                        >
                                                            Difficulty
                                                            <Tooltip content="How hard it is to rank for this keyword (0-100)">
                                                                <Info className="w-3 h-3" />
                                                            </Tooltip>
                                                            {sortField === 'keywordDifficulty' && (
                                                                sortDirection === 'desc' ? <SortDesc className="w-3 h-3" /> : <SortAsc className="w-3 h-3" />
                                                            )}
                                                        </button>
                                                    </th>
                                                    <th className="px-6 py-4 text-left">
                                                        <div className="flex items-center gap-1 text-xs font-bold text-zinc-500 uppercase tracking-wider">
                                                            Competition
                                                            <Tooltip content="Level of competition for this keyword">
                                                                <Info className="w-3 h-3" />
                                                            </Tooltip>
                                                        </div>
                                                    </th>
                                                    <th className="px-6 py-4 text-left">
                                                        <button
                                                            onClick={() => sortKeywords('overallOpportunityScore')}
                                                            className="flex items-center gap-1 text-xs font-bold text-zinc-500 uppercase tracking-wider hover:text-zinc-300"
                                                        >
                                                            Opportunity
                                                            <Tooltip content="Overall opportunity score based on volume, difficulty, and competition">
                                                                <Info className="w-3 h-3" />
                                                            </Tooltip>
                                                            {sortField === 'overallOpportunityScore' && (
                                                                sortDirection === 'desc' ? <SortDesc className="w-3 h-3" /> : <SortAsc className="w-3 h-3" />
                                                            )}
                                                        </button>
                                                    </th>
                                                    <th className="px-6 py-4 text-left">
                                                        <div className="flex items-center gap-1 text-xs font-bold text-zinc-500 uppercase tracking-wider">
                                                            Trend
                                                            <Tooltip content="Search trend direction over time">
                                                                <Info className="w-3 h-3" />
                                                            </Tooltip>
                                                        </div>
                                                    </th>
                                                    <th className="px-6 py-4 text-left">
                                                        <div className="flex items-center gap-1 text-xs font-bold text-zinc-500 uppercase tracking-wider">
                                                            Click Potential
                                                            <Tooltip content="Likelihood of getting clicks from this keyword">
                                                                <Info className="w-3 h-3" />
                                                            </Tooltip>
                                                        </div>
                                                    </th>
                                                    <th className="px-6 py-4 text-left">
                                                        <div className="flex items-center gap-1 text-xs font-bold text-zinc-500 uppercase tracking-wider">
                                                            Est. CTR
                                                            <Tooltip content="Estimated click-through rate percentage">
                                                                <Info className="w-3 h-3" />
                                                            </Tooltip>
                                                        </div>
                                                    </th>
                                                    <th className="px-6 py-4 text-left text-xs font-bold text-zinc-500 uppercase tracking-wider">
                                                        Action
                                                    </th>
                                                </tr>
                                            </thead>
                                            <tbody className="divide-y divide-white/5">
                                                {results.data.keywords.map((keyword, index) => (
                                                    <tr key={index} className="hover:bg-white/5 transition-colors">
                                                        <td className="px-6 py-4">
                                                            <div className="flex items-center gap-3">
                                                                <input
                                                                    type="checkbox"
                                                                    checked={selectedKeywords.has(index)}
                                                                    onChange={() => handleKeywordSelect(index)}
                                                                    className="w-4 h-4 text-purple-600 bg-zinc-800 border-zinc-600 rounded focus:ring-purple-500 focus:ring-offset-zinc-900"
                                                                />
                                                                <div className="flex items-center gap-2">
                                                                    <span className="text-xs font-medium text-zinc-400 bg-zinc-800 px-2 py-1 rounded">
                                                                        #{index + 1}
                                                                    </span>
                                                                    <span className="text-sm font-medium text-white max-w-xs truncate">
                                                                        {keyword.keyword}
                                                                    </span>
                                                                </div>
                                                            </div>
                                                        </td>
                                                        <td className="px-6 py-4 whitespace-nowrap text-sm text-white font-medium">
                                                            {keyword.searchVolume.toLocaleString()}
                                                        </td>
                                                        <td className="px-6 py-4 whitespace-nowrap">
                                                            <div className="flex items-center gap-2">
                                                                <div className="w-16 bg-zinc-800 rounded-full h-1.5">
                                                                    <div
                                                                        className="bg-blue-500 h-1.5 rounded-full transition-all duration-300"
                                                                        style={{ width: `${keyword.keywordDifficulty}%` }}
                                                                    ></div>
                                                                </div>
                                                                <span className="text-sm text-white font-medium min-w-[35px]">
                                                                    {keyword.keywordDifficulty}%
                                                                </span>
                                                            </div>
                                                        </td>
                                                        <td className="px-6 py-4 whitespace-nowrap">
                                                            <span className={`inline-flex px-2 py-1 text-xs font-medium rounded-full border ${getCompetitionColor(keyword.competitionLevel)}`}>
                                                                {keyword.competitionLevel}
                                                            </span>
                                                        </td>
                                                        <td className="px-6 py-4 whitespace-nowrap">
                                                            <div className="flex items-center gap-2">
                                                                <span className={`text-sm font-semibold ${getOpportunityColor(keyword.overallOpportunityScore)}`}>
                                                                    {keyword.overallOpportunityScore}%
                                                                </span>
                                                                <div className="w-12 bg-zinc-800 rounded-full h-1.5">
                                                                    <div
                                                                        className={`h-1.5 rounded-full transition-all duration-300 ${keyword.overallOpportunityScore >= 80
                                                                            ? 'bg-green-500'
                                                                            : keyword.overallOpportunityScore >= 60
                                                                                ? 'bg-yellow-500'
                                                                                : 'bg-red-500'
                                                                            }`}
                                                                        style={{ width: `${keyword.overallOpportunityScore}%` }}
                                                                    ></div>
                                                                </div>
                                                            </div>
                                                        </td>
                                                        <td className="px-6 py-4 whitespace-nowrap">
                                                            <div className="flex items-center gap-2">
                                                                {getTrendIcon(keyword.trendIndicator)}
                                                                <span className="text-sm text-zinc-300">
                                                                    {keyword.trendIndicator}
                                                                </span>
                                                            </div>
                                                        </td>
                                                        <td className="px-6 py-4 whitespace-nowrap">
                                                            <span className={`inline-flex px-2 py-1 text-xs font-medium rounded-full ${keyword.clickPotential === 'High'
                                                                ? 'text-green-400 bg-green-500/10'
                                                                : keyword.clickPotential === 'Medium'
                                                                    ? 'text-yellow-400 bg-yellow-500/10'
                                                                    : 'text-red-400 bg-red-500/10'
                                                                }`}>
                                                                {keyword.clickPotential}
                                                            </span>
                                                        </td>
                                                        <td className="px-6 py-4 whitespace-nowrap text-sm text-white font-medium">
                                                            {keyword.estimatedCTR}%
                                                        </td>
                                                        <td className="px-6 py-4 whitespace-nowrap">
                                                            <CopyButton text={keyword.keyword} />
                                                        </td>
                                                    </tr>
                                                ))}
                                            </tbody>
                                        </table>
                                    </div>
                                </div>

                                {/* Quick Insights */}
                                <div className="border border-[#FF2D87]/20 bg-[#121214]/60 backdrop-blur-xl shadow-2xl shadow-black/80 rounded-2xl p-5">
                                    <h3 className="text-sm font-semibold text-white mb-4 flex items-center gap-2">
                                        <Sparkles className="w-4 h-4 text-[#FF2D87]" />
                                        Quick Insights
                                    </h3>
                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-sm text-white/50">
                                        <div><span className="text-white/80 font-medium">Best Opportunities: </span>Focus on high opportunity scores with low competition for quick wins.</div>
                                        <div><span className="text-white/80 font-medium">Rising Trends: </span>Prioritize "Rising" keywords to catch momentum early.</div>
                                        <div><span className="text-white/80 font-medium">Volume vs Difficulty: </span>Balance high search volume with manageable difficulty for optimal results.</div>
                                        <div><span className="text-white/80 font-medium">Long-tail Strategy: </span>Longer, specific keywords often have better targeting and conversion.</div>
                                    </div>
                                </div>
                            </div>
                        )}
                    </div>
                </div>
            </Sidebar>
        </div>
    );
};

export default NeamXKeywordResearch;