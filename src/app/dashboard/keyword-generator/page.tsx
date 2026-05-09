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
import Link from 'next/link';
import Image from 'next/image';
import { useSession } from 'next-auth/react';
import { Progress } from '@/components/ui/progress';
import { InsufficientCreditsMessage } from '@/components/InsufficientCreditsMessage';
import HeaderDashboard from '@/components/HeaderDashboard';
import { SubscriptionExpiredMessage } from '@/components/SubscriptionExpiredMessage';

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
        <div className='relative text-sm min-h-screen w-screen'>
            <Sidebar>
                <div className='relative mb-20 min-h-screen'>
                    {/* Header */}
                    <HeaderDashboard />

                    <div className='md:mx-6 mx-3 relative'>
                        <div className="text-center my-12 mb-16">
                            <h2 className="text-3xl md:text-4xl font-bold  mb-4 text-white">
                                YouTube Keyword {" "}
                                <span className="text-transparent bg-clip-text bg-gradient-to-r from-purple-400 via-violet-400 to-blue-500">
                                    Generator
                                </span>
                            </h2>
                            {/* <p className="text-zinc-400 max-w-2xl mx-auto">
                                Generate high-performing keywords to boost your YouTube visibility.
                            </p> */}
                        </div>

                        {/* Search Form */}
                        <div className="relative w-full max-w-5xl mx-auto rounded-[24px] backdrop-blur-xl shadow-2xl shadow-purple-900/20 p-6 transition-all duration-300 bg-zinc-900/50 border border-white/10 mb-12">
                            <div className="space-y-6">
                                <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                                    <div className="lg:col-span-2">
                                        <label htmlFor="topic" className="block text-xs font-bold text-zinc-400 uppercase tracking-wider mb-2">
                                            Enter topic or keyword
                                        </label>
                                        <div className="relative">
                                            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-zinc-500 w-5 h-5" />
                                            <input
                                                type="text"
                                                id="topic"
                                                value={topic}
                                                onChange={(e) => setTopic(e.target.value)}
                                                placeholder="e.g. how to make pasta"
                                                className="w-full pl-10 pr-4 py-3 bg-zinc-800/50 border border-white/10 text-white rounded-xl focus:ring-2 focus:ring-purple-500/50 focus:border-purple-500/50 transition-colors placeholder-zinc-600"
                                                required
                                            />
                                        </div>
                                    </div>

                                    <div>
                                        <label htmlFor="count" className="block text-xs font-bold text-zinc-400 uppercase tracking-wider mb-2">
                                            Keyword Count
                                        </label>
                                        <select
                                            id="count"
                                            value={count}
                                            onChange={(e) => setCount(Number(e.target.value))}
                                            className="w-full px-3 py-3 bg-zinc-800/50 border border-white/10 text-white rounded-xl focus:ring-2 focus:ring-purple-500/50 focus:border-purple-500/50 transition-colors"
                                        >
                                            <option value={10}>10 Keywords</option>
                                            <option value={30}>30 Keywords</option>
                                        </select>
                                    </div>
                                </div>

                                <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
                                    <div className="flex items-center">
                                        <input
                                            type="checkbox"
                                            id="includeMetrics"
                                            checked={includeMetrics}
                                            onChange={(e) => setIncludeMetrics(e.target.checked)}
                                            className="w-4 h-4 text-purple-600 bg-zinc-800 border-zinc-600 rounded focus:ring-purple-500 focus:ring-offset-zinc-900"
                                        />
                                        <label htmlFor="includeMetrics" className="ml-2 text-sm text-zinc-300">
                                            Include detailed metrics
                                        </label>
                                    </div>

                                    <button
                                        type="submit"
                                        disabled={loading}
                                        onClick={handleSubmit}
                                        className={`
                                            group relative flex items-center justify-center gap-2 
                                            px-8 py-3 rounded-xl font-bold text-base
                                            transition-all duration-300
                                            ${loading
                                                ? 'bg-zinc-800 text-zinc-500 cursor-not-allowed'
                                                : 'bg-[#8B5CF6] text-white hover:to-blue-500 shadow-lg shadow-purple-500/30 hover:shadow-purple-500/50 hover:scale-105'
                                            }
                                        `}
                                    >
                                        {loading ? (
                                            <>
                                                <Loader2 className="w-4 h-4 animate-spin" />
                                                <span>Analyzing...</span>
                                            </>
                                        ) : (
                                            <>
                                                <Wand2 className="w-4 h-4" />
                                                <span>Generate</span>
                                            </>
                                        )}
                                        <div className={`flex items-center gap-0.5 px-2 py-0.5 rounded-lg text-sm font-mono tracking-tight ${loading ? 'bg-black/5' : 'bg-black/10 text-white'}`}>
                                            <Sparkle className="w-3.5 h-3.5 fill-current" />{isFree ? "FREE" : KEYWORD_GENERATION_COST}
                                        </div>

                                    </button>
                                </div>
                            </div>
                        </div>

                        {/* Error Messages */}
                        {showSubscriptionMessage && (
                            <div className="max-w-3xl mx-auto mb-8">
                                <SubscriptionExpiredMessage />
                            </div>
                        )}

                        {showCreditMessage && (
                            <div className="max-w-3xl mx-auto mb-8">
                                <InsufficientCreditsMessage />
                            </div>
                        )}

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
                            <div className="max-w-3xl mx-auto text-center space-y-4 mb-12">
                                <Progress value={progress} className="h-2 bg-zinc-800" />
                                <p className="text-zinc-400 animate-pulse">{progressText}</p>
                            </div>
                        )}

                        {/* Results */}
                        {results && (
                            <div className="max-w-6xl mx-auto space-y-8 pb-20">
                                {/* Summary Cards */}
                                {results.data.summary && (
                                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                                        <div className="bg-zinc-900/50 rounded-xl p-6 border border-white/5 backdrop-blur-sm">
                                            <div className="flex items-center gap-3">
                                                <div className="p-2 bg-green-500/10 rounded-lg">
                                                    <Target className="w-6 h-6 text-green-400" />
                                                </div>
                                                <div>
                                                    <p className="text-2xl font-bold text-white">
                                                        {results.data.summary.highOpportunityKeywords}
                                                    </p>
                                                    <div className="flex items-center gap-1 text-sm text-zinc-400">
                                                        High Opportunity
                                                        <Tooltip content="Easy to rank + high interest = great keyword potential.">
                                                            <Info className="w-3 z-50 h-3" />
                                                        </Tooltip>
                                                    </div>
                                                </div>
                                            </div>
                                        </div>

                                        <div className="bg-zinc-900/50 rounded-xl p-6 border border-white/5 backdrop-blur-sm">
                                            <div className="flex items-center gap-3">
                                                <div className="p-2 bg-blue-500/10 rounded-lg">
                                                    <TrendingUp className="w-6 h-6 text-blue-400" />
                                                </div>
                                                <div>
                                                    <p className="text-2xl font-bold text-white">
                                                        {results.data.summary.risingTrends}
                                                    </p>
                                                    <div className="flex items-center gap-1 text-sm text-zinc-400">
                                                        Rising Trends
                                                        <Tooltip content="These keywords are trending up on YouTube.">
                                                            <Info className="w-3 h-3" />
                                                        </Tooltip>
                                                    </div>
                                                </div>
                                            </div>
                                        </div>

                                        <div className="bg-zinc-900/50 rounded-xl p-6 border border-white/5 backdrop-blur-sm">
                                            <div className="flex items-center gap-3">
                                                <div className="p-2 bg-purple-500/10 rounded-lg">
                                                    <Eye className="w-6 h-6 text-purple-400" />
                                                </div>
                                                <div>
                                                    <p className="text-2xl font-bold text-white">
                                                        {results.data.summary.averageSearchVolume.toLocaleString()}
                                                    </p>
                                                    <div className="flex items-center gap-1 text-sm text-zinc-400">
                                                        Avg. Volume
                                                        <Tooltip content="How many people search these keywords monthly.">
                                                            <Info className="w-3 h-3" />
                                                        </Tooltip>
                                                    </div>
                                                </div>
                                            </div>
                                        </div>

                                        <div className="bg-zinc-900/50 rounded-xl p-6 border border-white/5 backdrop-blur-sm">
                                            <div className="flex items-center gap-3">
                                                <div className="p-2 bg-orange-500/10 rounded-lg">
                                                    <BarChart3 className="w-6 h-6 text-orange-400" />
                                                </div>
                                                <div>
                                                    <p className="text-2xl font-bold text-white">
                                                        {results.data.summary.averageDifficulty}%
                                                    </p>
                                                    <div className="flex items-center gap-1 text-sm text-zinc-400">
                                                        Avg. Difficulty
                                                        <Tooltip content="How hard it is to rank for these keywords.">
                                                            <Info className="w-3 h-3" />
                                                        </Tooltip>
                                                    </div>
                                                </div>
                                            </div>
                                        </div>
                                    </div>
                                )}

                                {/* Keywords Table */}
                                <div className="bg-zinc-900/50 rounded-2xl border border-white/5 overflow-hidden backdrop-blur-sm">
                                    <div className="px-6 py-4 border-b border-white/5">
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
                                            <thead className="bg-zinc-900/80">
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

                                {/* Additional Insights */}
                                <div className="bg-gradient-to-r from-blue-900/20 to-purple-900/20 rounded-xl p-6 border border-blue-500/20">
                                    <h3 className="text-lg font-bold text-white mb-3 flex items-center gap-2">
                                        <Sparkles className="w-4 h-4 text-yellow-400" />
                                        Quick Insights
                                    </h3>
                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm text-zinc-300">
                                        <div>
                                            <strong className="text-white">Best Opportunities:</strong> Focus on keywords with high opportunity scores and low competition for quick wins.
                                        </div>
                                        <div>
                                            <strong className="text-white">Rising Trends:</strong> Prioritize keywords with "Rising" trend indicators to catch momentum early.
                                        </div>
                                        <div>
                                            <strong className="text-white">Volume vs Difficulty:</strong> Balance high search volume with manageable difficulty scores for optimal results.
                                        </div>
                                        <div>
                                            <strong className="text-white">Long-tail Strategy:</strong> Consider longer, more specific keywords for better targeting and conversion.
                                        </div>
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