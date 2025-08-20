'use client'
import React, { useState, useEffect } from 'react';
import {
    Search, TrendingUp, BarChart3, Target, Eye, Download,
    RefreshCw, AlertCircle, Copy, Check, Info, SortAsc, SortDesc,
    Sparkles,
    Wand2
} from 'lucide-react';
import Sidebar from '@/components/Sidebar';
import {
    Breadcrumb,
    BreadcrumbItem,
    BreadcrumbLink,
    BreadcrumbList,
    BreadcrumbPage,
    BreadcrumbSeparator,
} from "@/components/ui/breadcrumb"
import Link from 'next/link';
import Image from 'next/image';
import { useSession } from 'next-auth/react';
import { Progress } from '@/components/ui/progress';
import LoginPopup from '@/components/LoginPopup';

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

// Tooltip Component
const Tooltip: React.FC<{ content: string; children: React.ReactNode }> = ({ content, children }) => {
    const [showTooltip, setShowTooltip] = useState(false);

    return (
        <span className="relative inline-block">
            <span
                onMouseEnter={() => setShowTooltip(true)}
                onMouseLeave={() => setShowTooltip(false)}
                className="cursor-help"
            >
                {children}
            </span>
            {showTooltip && (
                <span onMouseEnter={() => setShowTooltip(true)}
                    onMouseLeave={() => setShowTooltip(false)}
                    className="absolute z-50 px-3 py-2 text-sm bg-gray-900 dark:bg-gray-700 text-white rounded-lg shadow-lg  left-full -ml-1 whitespace-nowrap normal-case transform -translate-y-1/2">
                    {content}
                    {/* <div className="absolute top-full left-4 transform -translate-x-1/2">
            <div className="border-4 border-transparent border-t-gray-900 dark:border-t-gray-700"></div>
          </div> */}
                </span>
            )}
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
            className={`${padding} text-gray-500 hover:text-blue-600 dark:text-gray-400 dark:hover:text-blue-400 hover:bg-gray-100 dark:hover:bg-gray-700 rounded transition-colors`}
            title="Copy keyword"
        >
            {copied ? <Check className={`${iconSize} text-green-600`} /> : <Copy className={iconSize} />}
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

    const { data: session, status, update } = useSession()
    const [showAuthPopup, setShowAuthPopup] = useState(false)


    const handleSubmit = async () => {
        if (!(status === "authenticated")) {
            return;
        }

        if (!topic.trim()) return;
        setProgress(0)
        setLoading(true);
        setError(null);
        setResults(null);
        setSelectedKeywords(new Set());
        setSelectAll(false);

        let afterInterval;
        if (count === 10) {
            afterInterval = 230;
        }
        else if (count === 30) {
            afterInterval = 390;
        }
        else {
            afterInterval = 700;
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
        }, 300);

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
                return <TrendingUp className="w-4 h-4 text-green-600 dark:text-green-400" />;
            case 'Declining':
                return <TrendingUp className="w-4 h-4 text-red-600 dark:text-red-400 rotate-180" />;
            default:
                return <BarChart3 className="w-4 h-4 text-gray-600 dark:text-gray-400" />;
        }
    };

    const getCompetitionColor = (level: string) => {
        switch (level) {
            case 'Low':
                return 'text-green-700 bg-green-100 border-green-200 dark:text-green-400 dark:bg-green-900/20 dark:border-green-800';
            case 'Medium':
                return 'text-yellow-700 bg-yellow-100 border-yellow-200 dark:text-yellow-400 dark:bg-yellow-900/20 dark:border-yellow-800';
            case 'High':
                return 'text-red-700 bg-red-100 border-red-200 dark:text-red-400 dark:bg-red-900/20 dark:border-red-800';
            default:
                return 'text-gray-700 bg-gray-100 border-gray-200 dark:text-gray-400 dark:bg-gray-800 dark:border-gray-700';
        }
    };

    const getOpportunityColor = (score: number) => {
        if (score >= 80) return 'text-green-600 dark:text-green-400';
        if (score >= 60) return 'text-yellow-600 dark:text-yellow-400';
        return 'text-red-600 dark:text-red-400';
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
        <Sidebar>
            <div >
                <div className="min-h-screen bg-white dark:bg-black transition-colors duration-100">
                    <div className='mx-8' >
                        {/* Header */}
                        <div className='flex md:-mx-2 mx-3 py-3 justify-between items-center backdrop-blur-sm'>
                            <div className=" hidden md:flex items-center gap-4">
                                <Breadcrumb>
                                    <BreadcrumbList>
                                        <BreadcrumbItem>
                                            <BreadcrumbLink href="/dashboard" className="text-gray-600 dark:text-gray-400 hover:text-blue-600 dark:hover:text-blue-400">
                                                Dashboard
                                            </BreadcrumbLink>
                                        </BreadcrumbItem>
                                        <BreadcrumbSeparator />
                                        <BreadcrumbItem>
                                            <BreadcrumbPage className="text-gray-900 dark:text-white font-medium">Keyword Generator</BreadcrumbPage>
                                        </BreadcrumbItem>
                                    </BreadcrumbList>
                                </Breadcrumb>
                            </div>

                            <Link
                                href="/"
                                className="flex items-center md:hidden ml-10 gap-1 group transition-transform duration-200 hover:scale-105"
                                aria-label="NeamX - Go to homepage"
                            >
                                <h1 className="text-xl font-extrabold bg-gradient-to-r from-purple-600 to-blue-600 dark:from-purple-400 dark:to-blue-400 bg-clip-text text-transparent">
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
                                    <div className="absolute inset-0 rounded-full bg-gradient-to-r from-blue-400/20 to-purple-400/20 blur-sm opacity-0 group-hover:opacity-100 transition-opacity duration-200"></div>
                                </div>
                            </Link>

                            <Link href='/pricing'>
                                <button className='group relative overflow-hidden bg-gradient-to-br from-blue-700 to-blue-600  transition-all duration-300 text-white md:py-3 md:px-5 py-2 px-3 text-xs md:text-sm md:rounded-2xl rounded-xl flex items-center gap-3 shadow-lg hover:shadow-xl hover:scale-105 '>
                                    <div className="absolute inset-0 bg-gradient-to-r from-white/0 via-white/20 to-white/0 translate-x-[-100%] group-hover:translate-x-[100%] transition-transform duration-700"></div>
                                    <div className='flex items-center gap-2'>
                                        <Sparkles className="md:w-4 md:h-4 w-3 h-3" />
                                        <span className='font-semibold'>{session?.user.credits || 0}</span>
                                    </div>
                                    <div className='w-px h-4 bg-white/30'></div>
                                    <span className='font-medium'>Buy Credits</span>
                                </button>
                            </Link>
                        </div>

                        {/* <LoginPopup
                            isOpen={showAuthPopup}
                            onClose={() => setShowAuthPopup(false)}
                            title="Sign In Required"
                            message="Please sign in to access this premium feature."
                            redirectPath="/login"
                        /> */}




                        <div className="text-center my-12">
                            <div className="relative inline-flex items-center px-2 bg-gradient-to-r from-blue-500/15 via-purple-500/15 to-indigo-500/15 dark:from-blue-400/20 dark:via-purple-400/20 dark:to-indigo-400/20 border border-blue-400/30 dark:border-blue-300/40 rounded-md backdrop-blur-sm shadow-sm hover:shadow-md transition-all duration-200">
                                {/* Subtle inner highlight */}
                                <div className="absolute inset-0 bg-gradient-to-r from-white/10 to-transparent dark:from-white/5 rounded-md"></div>

                                <span className="relative text-sm font-semibold bg-gradient-to-r from-blue-600 via-purple-600 to-indigo-600 dark:from-blue-300 dark:via-purple-300 dark:to-indigo-300 bg-clip-text text-transparent tracking-wide">
                                    Powered by AI
                                </span>

                                {/* Subtle outer glow - only visible in dark mode */}
                                <div className="absolute inset-0 bg-gradient-to-r from-blue-400/10 via-purple-400/10 to-indigo-400/10 rounded-md blur-sm opacity-0 dark:opacity-100 -z-10"></div>
                            </div>
                            <h1 className='text-3xl mt-5 md:text-3xl font-bold bg-gradient-to-r from-gray-900 via-blue-900 to-purple-900 dark:from-white dark:via-blue-100 dark:to-purple-100 bg-clip-text text-transparent mb-4'>
                                Keyword Generator for YouTube
                            </h1>
                            <p className="md:text-lg text-sm text-gray-600 dark:text-gray-400 max-w-4xl mx-auto">
                                Generate trending YouTube keywords to boost views, rank higher, and grow your channel.
                            </p>
                        </div>

                        {/* Search Form */}
                        <div className="bg-white dark:bg-gray-900/90 rounded-2xl shadow-2xl backdrop-blur-xl border border-gray-200 dark:border-gray-700 p-6 mb-8 max-w-5xl justify-center mx-auto">
                            <div className="space-y-6">
                                <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                                    <div className="lg:col-span-2">
                                        <label htmlFor="topic" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                                            Search Topic
                                        </label>
                                        <div className="relative">
                                            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
                                            <input
                                                type="text"
                                                id="topic"
                                                value={topic}
                                                onChange={(e) => setTopic(e.target.value)}
                                                placeholder="e.g., how to make thumbnails, gaming tips, cooking recipes"
                                                className="w-full pl-10 pr-4 py-3 border border-gray-200 dark:border-gray-700/50 bg-white dark:bg-gray-800/80 text-gray-900 dark:text-white rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-colors"
                                                required
                                            />
                                        </div>
                                    </div>

                                    <div>
                                        <label htmlFor="count" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                                            Keywords Count
                                        </label>
                                        <select
                                            id="count"
                                            value={count}
                                            onChange={(e) => setCount(Number(e.target.value))}
                                            className="w-full px-3 py-3 border border-gray-200 dark:border-gray-700/50 bg-white dark:bg-gray-800/80 text-gray-900 dark:text-white rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-colors"
                                        >
                                            {/* <option value={5}>5 Keywords</option> */}
                                            <option value={10}>10 Keywords</option>
                                            {/* <option value={15}>15 Keywords</option> */}
                                            <option value={30}>30 Keywords</option>
                                            <option value={50}>50 Keywords</option>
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
                                            className="w-4 h-4 text-blue-600 border-gray-300 dark:border-gray-600 rounded focus:ring-blue-500 dark:bg-gray-700"
                                        />
                                        <label htmlFor="includeMetrics" className="ml-2 text-sm text-gray-700 dark:text-gray-300">
                                            Include detailed metrics and summary
                                        </label>
                                    </div>

                                    <button
                                        type="submit"
                                        disabled={loading}
                                        onClick={handleSubmit}
                                        className="group relative overflow-hidden font-semibold w-full md:w-fit mt-3 md:mt-0 text-lg px-8 py-4 rounded-2xl transition-all duration-300 bg-blue-700 text-white shadow-lg hover:shadow-xl hover:scale-105 hover:cursor-pointer hover:bg-blue-700/90 disabled:bg-gray-400 dark:disabled:bg-gray-600  flex items-center gap-2 min-w-[140px] justify-center"
                                    >
                                        {loading ? (
                                            <>
                                                <RefreshCw className="w-4 h-4 animate-spin" />
                                                Analyzing...
                                            </>
                                        ) : (
                                            <>
                                                {/* <Zap className="w-4 h-4" /> */}
                                                <Wand2 className="w-5 h-5" />
                                                Generate
                                                <span className='flex gap-1 items-center opacity-90 bg-white/20 text-sm rounded-lg px-2 py-1'>
                                                    <Sparkles className="w-4 h-4" />
                                                    Free
                                                </span>
                                            </>
                                        )}
                                    </button>
                                </div>
                            </div>

                        </div>
                        {loading && <div className=" max-w-5xl mx-auto text-center gap-y-6">
                            <Progress className='mb-3' value={progress} />
                            {progressText}
                        </div>}

                        {/* Error Message */}
                        {error && (
                            <div className="bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-lg p-4 mb-8">
                                <div className="flex items-center gap-2">
                                    <AlertCircle className="w-5 h-5 text-red-600 dark:text-red-400" />
                                    <span className="text-red-800 dark:text-red-400 font-medium">Error: {error}</span>
                                </div>
                            </div>
                        )}



                        {/* Results */}
                        {results && (
                            <div className="space-y-6 mt-20">
                                {/* Summary Cards */}
                                {results.data.summary && (
                                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                                        <div className="bg-white dark:bg-gray-900/90 rounded-xl p-6 border border-gray-200 dark:border-gray-700 shadow-sm">
                                            <div className="flex items-center gap-3">
                                                <div className="p-2 bg-green-100 dark:bg-green-900/20 rounded-lg">
                                                    <Target className="w-6 h-6 text-green-600 dark:text-green-400" />
                                                </div>
                                                <div>
                                                    <p className="text-2xl font-bold text-gray-900 dark:text-white">
                                                        {results.data.summary.highOpportunityKeywords}
                                                    </p>
                                                    <p className="text-sm text-gray-600 dark:text-gray-400">High Opportunity   <span className="ml-1 inline-block align-middle"> </span>
                                                        <Tooltip content="Easy to rank + high interest = great keyword potential.">
                                                            <Info className="w-3 h-3" />
                                                        </Tooltip></p>
                                                </div>
                                            </div>
                                        </div>

                                        <div className="bg-white dark:bg-gray-900/90 rounded-xl p-6 border border-gray-200 dark:border-gray-700 shadow-sm">
                                            <div className="flex items-center gap-3">
                                                <div className="p-2 bg-blue-100 dark:bg-blue-900/20 rounded-lg">
                                                    <TrendingUp className="w-6 h-6 text-blue-600 dark:text-blue-400" />
                                                </div>
                                                <div>
                                                    <p className="text-2xl font-bold text-gray-900 dark:text-white">
                                                        {results.data.summary.risingTrends}
                                                    </p>
                                                    <p className="text-sm text-gray-600 dark:text-gray-400">Rising Trends <span className="ml-1 inline-block align-middle"></span>
                                                        <Tooltip content="These keywords are trending up on YouTube.">
                                                            <Info className="w-3 h-3" />
                                                        </Tooltip></p>
                                                </div>
                                            </div>
                                        </div>

                                        <div className="bg-white dark:bg-gray-900/90 rounded-xl p-6 border border-gray-200 dark:border-gray-700 shadow-sm">
                                            <div className="flex items-center gap-3">
                                                <div className="p-2 bg-purple-100 dark:bg-purple-900/20 rounded-lg">
                                                    <Eye className="w-6 h-6 text-purple-600 dark:text-purple-400" />
                                                </div>
                                                <div>
                                                    <p className="text-2xl font-bold text-gray-900 dark:text-white">
                                                        {results.data.summary.averageSearchVolume.toLocaleString()}
                                                    </p>
                                                    <p className="text-sm text-gray-600 dark:text-gray-400">Avg. Volume
                                                        <span className="ml-3 inline-block align-middle"> </span>
                                                        <Tooltip content="How many people search these keywords monthly.">
                                                            <Info className="w-3 h-3" />
                                                        </Tooltip>
                                                    </p>
                                                </div>
                                            </div>
                                        </div>

                                        <div className="bg-white dark:bg-gray-900/90 rounded-xl p-6 border border-gray-200 dark:border-gray-700 shadow-sm">
                                            <div className="flex items-center gap-3">
                                                <div className="p-2 bg-orange-100 dark:bg-orange-900/20 rounded-lg">
                                                    <BarChart3 className="w-6 h-6 text-orange-600 dark:text-orange-400" />
                                                </div>
                                                <div>
                                                    <p className="text-2xl font-bold text-gray-900 dark:text-white">
                                                        {results.data.summary.averageDifficulty}%
                                                    </p>
                                                    <p className="text-sm text-gray-600 dark:text-gray-400">Avg. Difficulty
                                                        <span className="ml-3 inline-block align-middle"> </span>
                                                        <Tooltip content="How hard it is to rank for these keywords.">
                                                            <Info className="w-3 h-3" />
                                                        </Tooltip>
                                                    </p>
                                                </div>
                                            </div>
                                        </div>
                                    </div>
                                )}

                                {/* Keywords Table */}
                                <div className="bg-white dark:bg-gray-900/90 rounded-2xl shadow-sm border border-gray-200 dark:border-gray-700 overflow-hidden">
                                    <div className="px-6 py-4 border-b border-gray-200 dark:border-gray-700">
                                        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
                                            <div>
                                                <h2 className="text-xl font-semibold text-gray-900 dark:text-white">
                                                    Keyword Results
                                                </h2>
                                                <p className="text-sm text-gray-600 dark:text-gray-400">
                                                    Found {results.data.metadata.totalKeywords} keywords for "{results.data.metadata.topic}"
                                                </p>
                                            </div>
                                            <div className="flex items-center gap-3">
                                                {selectedKeywords.size > 0 && (
                                                    <button
                                                        onClick={copySelectedKeywords}
                                                        className="flex items-center gap-2 px-4 py-2 text-sm text-blue-700 dark:text-blue-400 bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800 rounded-lg hover:bg-blue-100 dark:hover:bg-blue-900/30 transition-colors"
                                                    >
                                                        <Copy className="w-4 h-4" />
                                                        Copy Selected ({selectedKeywords.size})
                                                    </button>
                                                )}
                                                <button
                                                    onClick={exportToCSV}
                                                    className="flex items-center gap-2 px-4 py-2 text-sm text-gray-700 dark:text-gray-300 hover:text-gray-900 dark:hover:text-white border border-gray-300 dark:border-gray-600 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors"
                                                >
                                                    <Download className="w-4 h-4" />
                                                    Export CSV
                                                </button>
                                            </div>
                                        </div>
                                    </div>

                                    <div className="overflow-x-auto">
                                        <table className="w-full">
                                            <thead className="bg-gray-50 dark:bg-gray-900/50">
                                                <tr>
                                                    <th className="px-6 py-3 text-left">
                                                        <div className="flex items-center gap-2">
                                                            <input
                                                                type="checkbox"
                                                                checked={selectAll}
                                                                onChange={handleSelectAll}
                                                                className="w-4 h-4 text-blue-600 border-gray-300 dark:border-gray-600 rounded focus:ring-blue-500 "
                                                            />
                                                            <span className="text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                                                                Keyword
                                                            </span>
                                                        </div>
                                                    </th>
                                                    <th className="px-6 py-3 text-left">
                                                        <button
                                                            onClick={() => sortKeywords('searchVolume')}
                                                            className="flex items-center gap-1 text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider hover:text-gray-700 dark:hover:text-gray-300"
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
                                                    <th className="px-6 py-3 text-left">
                                                        <button
                                                            onClick={() => sortKeywords('keywordDifficulty')}
                                                            className="flex items-center gap-1 text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider hover:text-gray-700 dark:hover:text-gray-300"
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
                                                    <th className="px-6 py-3 text-left">
                                                        <div className="flex items-center gap-1 text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                                                            Competition
                                                            <Tooltip content="Level of competition for this keyword">
                                                                <Info className="w-3 h-3" />
                                                            </Tooltip>
                                                        </div>
                                                    </th>
                                                    <th className="px-6 py-3 text-left">
                                                        <button
                                                            onClick={() => sortKeywords('overallOpportunityScore')}
                                                            className="flex items-center gap-1 text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider hover:text-gray-700 dark:hover:text-gray-300"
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
                                                    <th className="px-6 py-3 text-left">
                                                        <div className="flex items-center gap-1 text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                                                            Trend
                                                            <Tooltip content="Search trend direction over time">
                                                                <Info className="w-3 h-3" />
                                                            </Tooltip>
                                                        </div>
                                                    </th>
                                                    <th className="px-6 py-3 text-left">
                                                        <div className="flex items-center gap-1 text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                                                            Click Potential
                                                            <Tooltip content="Likelihood of getting clicks from this keyword">
                                                                <Info className="w-3 h-3" />
                                                            </Tooltip>
                                                        </div>
                                                    </th>
                                                    <th className="px-6 py-3 text-left">
                                                        <div className="flex items-center gap-1 text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                                                            Est. CTR
                                                            <Tooltip content="Estimated click-through rate percentage">
                                                                <Info className="w-3 h-3" />
                                                            </Tooltip>
                                                        </div>
                                                    </th>
                                                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                                                        Action
                                                    </th>
                                                </tr>
                                            </thead>
                                            <tbody className="bg-white dark:bg-gray-900/90 divide-y divide-gray-200 dark:divide-gray-700">
                                                {results.data.keywords.map((keyword, index) => (
                                                    <tr key={index} className="hover:bg-gray-50 dark:hover:bg-gray-700/50 transition-colors">
                                                        <td className="px-6 py-4">
                                                            <div className="flex items-center gap-3">
                                                                <input
                                                                    type="checkbox"
                                                                    checked={selectedKeywords.has(index)}
                                                                    onChange={() => handleKeywordSelect(index)}
                                                                    className="w-4 h-4 text-blue-600 border-gray-300 dark:border-gray-600 rounded focus:ring-blue-500 dark:bg-gray-700"
                                                                />
                                                                <div className="flex items-center gap-2">
                                                                    <span className="text-xs font-medium text-gray-500 dark:text-gray-400 bg-gray-100 dark:bg-gray-700 px-2 py-1 rounded">
                                                                        #{index + 1}
                                                                    </span>
                                                                    <span className="text-sm font-medium text-gray-900 dark:text-white max-w-xs truncate">
                                                                        {keyword.keyword}
                                                                    </span>
                                                                </div>
                                                            </div>
                                                        </td>
                                                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900 dark:text-white font-medium">
                                                            {keyword.searchVolume.toLocaleString()}
                                                        </td>
                                                        <td className="px-6 py-4 whitespace-nowrap">
                                                            <div className="flex items-center gap-2">
                                                                <div className="w-16 bg-gray-200 dark:bg-gray-700 rounded-full h-2">
                                                                    <div
                                                                        className="bg-blue-600 dark:bg-blue-500 h-2 rounded-full transition-all duration-300"
                                                                        style={{ width: `${keyword.keywordDifficulty}%` }}
                                                                    ></div>
                                                                </div>
                                                                <span className="text-sm text-gray-900 dark:text-white font-medium min-w-[35px]">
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
                                                                <div className="w-12 bg-gray-200 dark:bg-gray-700 rounded-full h-2">
                                                                    <div
                                                                        className={`h-2 rounded-full transition-all duration-300 ${keyword.overallOpportunityScore >= 80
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
                                                                <span className="text-sm text-gray-700 dark:text-gray-300">
                                                                    {keyword.trendIndicator}
                                                                </span>
                                                            </div>
                                                        </td>
                                                        <td className="px-6 py-4 whitespace-nowrap">
                                                            <span className={`inline-flex px-2 py-1 text-xs font-medium rounded-full ${keyword.clickPotential === 'High'
                                                                ? 'text-green-700 bg-green-100 dark:text-green-400 dark:bg-green-900/20'
                                                                : keyword.clickPotential === 'Medium'
                                                                    ? 'text-yellow-700 bg-yellow-100 dark:text-yellow-400 dark:bg-yellow-900/20'
                                                                    : 'text-red-700 bg-red-100 dark:text-red-400 dark:bg-red-900/20'
                                                                }`}>
                                                                {keyword.clickPotential}
                                                            </span>
                                                        </td>
                                                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900 dark:text-white font-medium">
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
                                <div className="bg-gradient-to-r from-blue-50 to-indigo-50 dark:from-blue-900/20 dark:to-indigo-900/20 rounded-xl my-10 p-6 border border-blue-200 dark:border-blue-800">
                                    <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-3">
                                        💡 Quick Insights
                                    </h3>
                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm text-gray-700 dark:text-gray-300">
                                        <div>
                                            <strong>Best Opportunities:</strong> Focus on keywords with high opportunity scores and low competition for quick wins.
                                        </div>
                                        <div>
                                            <strong>Rising Trends:</strong> Prioritize keywords with "Rising" trend indicators to catch momentum early.
                                        </div>
                                        <div>
                                            <strong>Volume vs Difficulty:</strong> Balance high search volume with manageable difficulty scores for optimal results.
                                        </div>
                                        <div>
                                            <strong>Long-tail Strategy:</strong> Consider longer, more specific keywords for better targeting and conversion.
                                        </div>
                                    </div>
                                </div>
                            </div>
                        )}
                    </div>
                </div>
            </div>
        </Sidebar>
    );
};

export default NeamXKeywordResearch;