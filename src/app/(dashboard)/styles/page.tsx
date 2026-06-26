"use client"
import React, { useState, useEffect, useCallback } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Plus, Palette, Users, Sparkles, Search, Heart, Lock, Globe, X, Calendar, Tag, Wand2, Trash2 } from 'lucide-react'
import Image from 'next/image'
import Link from 'next/link'
import { useSession } from 'next-auth/react'
import { useRouter } from 'next/navigation'
import Sidebar from '@/components/Sidebar'
import HeaderDashboard from '@/components/HeaderDashboard'
import { CreateStyleModal } from '@/components/styles/CreateStyleModal'
import { Skeleton } from '@/components/ui/skeleton'

// ─── Types ──────────────────────────────────────────────────────────────────────

interface StyleDoc {
    _id: string
    name: string
    description: string
    allImages: string[]    // all uploaded images; first 3 = AI refs
    previewUrl: string
    isPublic: boolean
    tags: string[]
    category: string
    likeCount: number
    isFavorited: boolean
    createdAt: string
    creatorId: string
}

interface PaginationInfo {
    currentPage: number
    totalPages: number
    totalItems: number
}

type Tab = 'mine' | 'community'

// ─── Skeleton card (shadcn) ─────────────────────────────────────────────────────

const SkeletonCard = () => (
    <div className="rounded-2xl overflow-hidden border border-white/[0.06] bg-white/[0.01] backdrop-blur-md">
        <Skeleton className="aspect-video w-full bg-white/[0.04] rounded-none" />
        <div className="p-4 space-y-3">
            <Skeleton className="h-4 w-1/2 bg-white/[0.05] rounded-md" />
            <div className="flex justify-between items-center">
                <Skeleton className="h-3.5 w-16 bg-white/[0.04] rounded-md" />
                <Skeleton className="h-3 w-20 bg-white/[0.03] rounded-md" />
            </div>
        </div>
    </div>
)

// ─── Style card ─────────────────────────────────────────────────────────────────

const StyleCard = ({
    style,
    onClick,
    onUseStyle,
    onDelete,
    isOwner,
}: {
    style: StyleDoc
    onClick: () => void
    onUseStyle: (e: React.MouseEvent) => void
    onDelete?: (e: React.MouseEvent) => void
    isOwner?: boolean
}) => {
    const allImages = style.allImages?.length > 0 ? style.allImages : [style.previewUrl]
    const refCount = allImages.length

    return (
        <motion.div
            layout
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95 }}
            transition={{ duration: 0.2 }}
            onClick={onClick}
            className="group relative rounded-2xl overflow-hidden border border-white/[0.06] bg-[#0D0D11]/60 backdrop-blur-md hover:border-[#FF2D87]/30 hover:shadow-[0_0_30px_rgba(255,45,135,0.12)] transition-all duration-300 cursor-pointer flex flex-col justify-between"
        >
            {/* Preview image container */}
            <div className="relative aspect-video bg-white/[0.02] overflow-hidden flex-shrink-0">
                <Image
                    src={style.previewUrl}
                    alt={style.name}
                    fill
                    sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
                    className="object-cover transition-transform duration-500 ease-out group-hover:scale-105"
                />

                {/* Dark gradient overlay at the bottom for readability */}
                <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-black/20 pointer-events-none" />

                {/* Public/Private badge */}
                {/* <div className="absolute top-3 left-3 z-10">
                    <div className={`flex items-center gap-1 px-2.5 py-1 rounded-lg text-[10px] font-bold backdrop-blur-md border ${style.isPublic
                        ? 'bg-emerald-500/10 border-emerald-500/25 text-emerald-400'
                        : 'bg-zinc-900/70 border-white/10 text-zinc-400'
                        }`}>
                        {style.isPublic ? <Globe className="w-3 h-3" /> : <Lock className="w-3 h-3" />}
                        {style.isPublic ? 'Public' : 'Private'}
                    </div>
                </div> */}

                {/* Favorited indicator */}
                {style.isFavorited && (
                    <div className="absolute top-3 right-3 z-10">
                        <div className="p-1.5 rounded-lg bg-black/40 backdrop-blur-md border border-white/10 flex items-center justify-center">
                            <Heart className="w-3.5 h-3.5 fill-[#FF2D87] text-[#FF2D87]" />
                        </div>
                    </div>
                )}


                {/* Hover overlay with elegant action buttons */}
                <div className="absolute inset-0 bg-black/60 backdrop-blur-[2px] opacity-0 group-hover:opacity-100 transition-all duration-300 flex flex-col items-center justify-center gap-2.5 z-20 pointer-events-none group-hover:pointer-events-auto">
                    <button
                        onClick={(e) => {
                            e.stopPropagation()
                            onUseStyle(e)
                        }}
                        className="flex items-center gap-2 px-4 py-2 rounded-xl bg-gradient-to-r from-[#FF2D87] to-[#FF4D9E] text-white text-xs font-bold hover:shadow-[0_0_20px_rgba(255,45,135,0.4)] hover:scale-105 active:scale-95 transition-all"
                    >
                        <Wand2 className="w-3.5 h-3.5" />
                        <span>Use Style</span>
                    </button>

                    {isOwner && onDelete && (
                        <button
                            onClick={(e) => {
                                e.stopPropagation()
                                onDelete(e)
                            }}
                            className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-red-500/10 hover:bg-red-500/20 border border-red-500/20 hover:border-red-500/40 text-red-400 text-[10px] font-bold transition-all hover:scale-105 active:scale-95"
                        >
                            <Trash2 className="w-3.5 h-3.5" />
                            <span>Delete</span>
                        </button>
                    )}
                </div>
            </div>

            {/* Info section below image */}
            <div className="p-4 flex flex-col gap-2 bg-gradient-to-b from-transparent to-white/[0.01]">
                <h3 className="text-sm font-bold text-white tracking-tight leading-snug group-hover:text-[#FF2D87] transition-colors line-clamp-1">
                    {style.name}
                </h3>
            </div>
        </motion.div>
    )
}

// ─── Style detail modal ──────────────────────────────────────────────────────────

const StyleDetailModal = ({
    style,
    onClose,
    onFavoriteToggle,
    onUseStyle,
    onDelete,
}: {
    style: StyleDoc
    onClose: () => void
    onFavoriteToggle: (styleId: string, isFavorited: boolean) => void
    onUseStyle: () => void
    onDelete?: () => void
}) => {
    const [activeImg, setActiveImg] = useState(0)
    const [isFav, setIsFav] = useState(style.isFavorited)
    const [favLoading, setFavLoading] = useState(false)
    const [deleteConfirm, setDeleteConfirm] = useState(false)
    const [deleting, setDeleting] = useState(false)
    const allImages = style.allImages?.length > 0 ? style.allImages : [style.previewUrl]

    // Escape key + body lock
    useEffect(() => {
        const handler = (e: KeyboardEvent) => { if (e.key === 'Escape') onClose() }
        document.addEventListener('keydown', handler)
        document.body.style.overflow = 'hidden'
        return () => {
            document.removeEventListener('keydown', handler)
            document.body.style.overflow = ''
        }
    }, [onClose])

    const toggleFavorite = async () => {
        if (favLoading) return
        // Optimistic update
        const newFav = !isFav
        setIsFav(newFav)
        setFavLoading(true)
        try {
            const res = await fetch(`/api/styles/${style._id}/favorite`, { method: 'POST' })
            const json = await res.json()
            if (json.success) {
                setIsFav(json.isFavorited)
                onFavoriteToggle(style._id, json.isFavorited)
            } else {
                // Revert on error
                setIsFav(!newFav)
            }
        } catch {
            setIsFav(!newFav)
        } finally {
            setFavLoading(false)
        }
    }

    const formatDate = (iso: string) => new Date(iso).toLocaleDateString('en-US', {
        year: 'numeric', month: 'long', day: 'numeric',
    })

    return (
        <AnimatePresence>
            <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="fixed inset-0 z-[80] flex items-center justify-center p-4"
                style={{ background: 'rgba(0,0,0,0.88)', backdropFilter: 'blur(20px)' }}
                onClick={onClose}
            >
                <motion.div
                    initial={{ opacity: 0, scale: 0.94, y: 16 }}
                    animate={{ opacity: 1, scale: 1, y: 0 }}
                    exit={{ opacity: 0, scale: 0.96 }}
                    transition={{ type: 'spring', stiffness: 380, damping: 30 }}
                    className="relative flex flex-col md:flex-row w-full max-w-[940px] max-h-[90vh] rounded-2xl overflow-hidden border border-white/[0.08]"
                    style={{ background: 'rgba(10,10,15,0.98)', boxShadow: '0 40px 120px rgba(0,0,0,0.9), 0 0 60px rgba(255,45,135,0.08)' }}
                    onClick={e => e.stopPropagation()}
                >
                    {/* Close button */}
                    <button
                        onClick={onClose}
                        className="absolute top-4 right-4 z-20 w-8 h-8 flex items-center justify-center rounded-full border border-white/[0.12] text-white/70 hover:text-red-400 hover:bg-red-500/15 bg-black/50 backdrop-blur-md transition-all"
                    >
                        <X size={15} />
                    </button>

                    {/* ── Left: Image gallery ── */}
                    <div className="md:w-[56%] flex-shrink-0 bg-black/50 flex flex-col p-4 gap-3 min-h-[240px] md:min-h-0 md:overflow-y-auto">
                        {/* Main image */}
                        <div className="relative w-full aspect-video rounded-xl overflow-hidden bg-white/[0.04] flex-shrink-0">
                            <AnimatePresence mode="wait">
                                <motion.div
                                    key={activeImg}
                                    initial={{ opacity: 0 }}
                                    animate={{ opacity: 1 }}
                                    exit={{ opacity: 0 }}
                                    transition={{ duration: 0.2 }}
                                    className="absolute inset-0"
                                >
                                    <Image
                                        src={allImages[activeImg]}
                                        alt={`${style.name} — image ${activeImg + 1}`}
                                        fill
                                        sizes="(max-width: 768px) 100vw, 530px"
                                        className="object-cover"
                                    />
                                </motion.div>
                            </AnimatePresence>
                            {/* Image counter badge */}
                            {allImages.length > 1 && (
                                <span className="absolute bottom-2 right-2 px-2 py-0.5 rounded-md bg-black/60 backdrop-blur-sm text-white/60 text-[10px] font-medium">
                                    {activeImg + 1} / {allImages.length}
                                </span>
                            )}
                        </div>

                        {/* Image strip — all images visible below, sparks curiosity */}
                        {allImages.length > 1 && (
                            <div className="flex gap-2 overflow-x-auto pb-1 scrollbar-hide flex-shrink-0">
                                {allImages.map((url, i) => (
                                    <button
                                        key={i}
                                        onClick={() => setActiveImg(i)}
                                        className={`relative flex-shrink-0 w-24 h-16 rounded-lg overflow-hidden border-2 transition-all duration-200 ${i === activeImg
                                            ? 'border-[#FF2D87] opacity-100 shadow-[0_0_12px_rgba(255,45,135,0.4)]'
                                            : 'border-white/[0.08] opacity-60 hover:opacity-90 hover:border-white/30'
                                            }`}
                                    >
                                        <Image src={url} alt="" fill sizes="(max-width: 768px) 30vw, 20vw" className="object-cover" />
                                    </button>
                                ))}
                            </div>
                        )}
                    </div>

                    {/* ── Right: Details ── */}
                    <div className="flex flex-col flex-1 overflow-y-auto border-t md:border-t-0 md:border-l border-white/[0.06]">
                        <div className="flex-1 p-6 space-y-5">
                            {/* Name + badges */}
                            <div>
                                <div className="flex items-center gap-2 mb-2">
                                    <div className={`flex items-center gap-1 px-2 py-0.5 rounded-full text-[9px] font-semibold border ${style.isPublic
                                        ? 'bg-emerald-500/15 border-emerald-500/25 text-emerald-400'
                                        : 'bg-zinc-800/60 border-white/10 text-zinc-500'
                                        }`}>
                                        {style.isPublic ? <Globe className="w-2.5 h-2.5" /> : <Lock className="w-2.5 h-2.5" />}
                                        {style.isPublic ? 'Public' : 'Private'}
                                    </div>
                                    {style.category && (
                                        <span className="text-[9px] font-semibold text-zinc-500 uppercase tracking-wider px-2 py-0.5 rounded-full bg-white/[0.04] border border-white/[0.06]">
                                            {style.category}
                                        </span>
                                    )}
                                </div>
                                <h2 className="text-xl font-bold text-white leading-tight">{style.name}</h2>
                            </div>

                            <hr className="border-white/[0.06]" />

                            {/* Tags */}
                            {style.tags.length > 0 && (
                                <div>
                                    <p className="text-[10px] font-semibold text-zinc-600 uppercase tracking-wider mb-2 flex items-center gap-1">
                                        <Tag size={10} /> Tags
                                    </p>
                                    <div className="flex flex-wrap gap-1.5">
                                        {style.tags.map(tag => (
                                            <span key={tag} className="px-2 py-1 rounded-lg bg-white/[0.04] border border-white/[0.07] text-xs text-zinc-400">
                                                {tag}
                                            </span>
                                        ))}
                                    </div>
                                </div>
                            )}

                            {/* Favorite toggle */}
                            <div className="flex items-center justify-between">
                                <p className="text-[10px] font-semibold text-zinc-600 uppercase tracking-wider flex items-center gap-1">
                                    <Heart size={10} /> Favorite
                                </p>
                                <button
                                    onClick={toggleFavorite}
                                    disabled={favLoading}
                                    title={isFav ? 'Remove from favorites' : 'Add to favorites'}
                                    className={`w-9 h-9 flex items-center justify-center rounded-xl border transition-all duration-200 ${isFav
                                        ? 'bg-[#FF2D87]/15 border-[#FF2D87]/30 text-[#FF2D87] hover:bg-[#FF2D87]/25'
                                        : 'bg-white/[0.04] border-white/[0.08] text-zinc-500 hover:text-white hover:bg-white/[0.08]'
                                        } ${favLoading ? 'opacity-50 cursor-not-allowed' : 'active:scale-90'}`}
                                >
                                    <Heart
                                        size={16}
                                        className={`transition-all duration-200 ${isFav ? 'fill-[#FF2D87]' : ''
                                            }`}
                                    />
                                </button>
                            </div>

                            {/* Created at */}
                            <div>
                                <p className="text-[10px] font-semibold text-zinc-600 uppercase tracking-wider mb-1 flex items-center gap-1">
                                    <Calendar size={10} /> Created
                                </p>
                                <p className="text-sm text-zinc-300">{formatDate(style.createdAt)}</p>
                            </div>
                        </div>

                        {/* Use Style + Delete CTAs */}
                        <div className="p-4 border-t border-white/[0.06] flex-shrink-0 flex flex-col gap-2">
                            <button
                                onClick={onUseStyle}
                                className="w-full flex items-center justify-center gap-2 py-3 rounded-xl bg-[#FF2D87] hover:bg-[#FF4D9E] active:scale-[0.98] text-white font-bold text-sm transition-all shadow-lg shadow-[#FF2D87]/25"
                            >
                                Use This Style
                            </button>
                            {onDelete && (
                                deleteConfirm ? (
                                    <div className="flex gap-2">
                                        <button
                                            onClick={async () => {
                                                setDeleting(true)
                                                await onDelete()
                                                setDeleting(false)
                                            }}
                                            disabled={deleting}
                                            className="flex-1 flex items-center justify-center gap-1.5 py-2 rounded-xl bg-red-500/15 hover:bg-red-500/25 border border-red-500/30 text-red-400 text-xs font-bold transition-all"
                                        >
                                            {deleting ? <span className="w-3 h-3 border border-red-400 border-t-transparent rounded-full animate-spin" /> : <Trash2 size={12} />}
                                            {deleting ? 'Deleting…' : 'Confirm delete'}
                                        </button>
                                        <button
                                            onClick={() => setDeleteConfirm(false)}
                                            className="px-3 py-2 rounded-xl bg-white/[0.04] border border-white/[0.08] text-zinc-400 text-xs font-semibold hover:text-white transition-colors"
                                        >
                                            Cancel
                                        </button>
                                    </div>
                                ) : (
                                    <button
                                        onClick={() => setDeleteConfirm(true)}
                                        className="w-full flex items-center justify-center gap-1.5 py-2 rounded-xl bg-white/[0.03] hover:bg-red-500/10 border border-white/[0.07] hover:border-red-500/25 text-zinc-500 hover:text-red-400 text-xs font-semibold transition-all"
                                    >
                                        <Trash2 size={12} />
                                        Delete style
                                    </button>
                                )
                            )}
                        </div>
                    </div>
                </motion.div>
            </motion.div>
        </AnimatePresence>
    )
}

// ─── Empty state ────────────────────────────────────────────────────────────────

const EmptyState = ({ tab, onCreateClick }: { tab: Tab; onCreateClick: () => void }) => (
    <motion.div
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        className="col-span-full flex flex-col items-center justify-center py-24 text-center"
    >
        <div className="p-5 rounded-2xl bg-white/[0.04] border border-white/[0.07] mb-5">
            {tab === 'mine' ? (
                <Palette className="w-8 h-8 text-zinc-600" />
            ) : (
                <Users className="w-8 h-8 text-zinc-600" />
            )}
        </div>
        {tab === 'mine' ? (
            <>
                <h3 className="text-base font-semibold text-white/70 mb-2">No styles yet</h3>
                <p className="text-sm text-zinc-600 max-w-xs mb-6">
                    Create your first custom style to define a visual identity for your thumbnails.
                </p>
                <button
                    onClick={onCreateClick}
                    className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#FF2D87] text-white text-sm font-bold hover:bg-[#FF4D9E] transition-colors shadow-lg shadow-[#FF2D87]/20"
                >
                    <Plus className="w-4 h-4" />
                    Create your first style
                </button>
            </>
        ) : (
            <>
                <h3 className="text-base font-semibold text-white/70 mb-2">No community styles yet</h3>
                <p className="text-sm text-zinc-600 max-w-xs">
                    Be the first to publish a style and share your visual identity with the community.
                </p>
            </>
        )}
    </motion.div>
)

// ─── Page ────────────────────────────────────────────────────────────────────────

const StylesPage = () => {
    const { data: session } = useSession()
    const router = useRouter()
    const [showCreateModal, setShowCreateModal] = useState(false)
    const [activeTab, setActiveTab] = useState<Tab>('mine')
    const [searchQuery, setSearchQuery] = useState('')
    const [styles, setStyles] = useState<StyleDoc[]>([])
    const [pagination, setPagination] = useState<PaginationInfo | null>(null)
    const [loading, setLoading] = useState(true)
    const [page, setPage] = useState(1)
    const [selectedStyle, setSelectedStyle] = useState<StyleDoc | null>(null)

    // Only auto-switch once on initial load, not on manual tab changes
    const autoSwitched = React.useRef(false)

    // Build the URL to navigate to /thumbnail with style pre-selected
    const buildUseStyleUrl = (style: StyleDoc) => {
        const params = new URLSearchParams({
            styleId: style._id,
            styleName: style.name,
            styleImages: style.allImages.slice(0, 3).join(','),
            styleDescription: style.description,
        })
        return `/thumbnail?${params.toString()}`
    }

    // Update a single style in the list after favorite toggle
    const handleFavoriteToggle = (styleId: string, isFavorited: boolean) => {
        setStyles(prev => prev.map(s =>
            s._id === styleId ? { ...s, isFavorited } : s
        ))
        if (selectedStyle?._id === styleId) {
            setSelectedStyle(prev => prev ? { ...prev, isFavorited } : prev)
        }
    }

    const fetchStyles = useCallback(async (tab: Tab, p: number) => {
        setLoading(true)
        try {
            const res = await fetch(`/api/styles?tab=${tab}&page=${p}`)
            const json = await res.json()
            if (json.success) {
                setStyles(p === 1 ? json.data : (prev: StyleDoc[]) => [...prev, ...json.data])
                setPagination(json.pagination)
                // Auto-switch to community on first load if user has no own styles
                if (tab === 'mine' && p === 1 && !autoSwitched.current && json.pagination.totalItems === 0) {
                    autoSwitched.current = true
                    setSearchQuery('')
                    setStyles([])
                    setPage(1)
                    setActiveTab('community')
                }
            }
        } catch (e) {
            console.error('Failed to fetch styles', e)
        } finally {
            setLoading(false)
        }
    }, [])

    useEffect(() => {
        setStyles([])
        setPage(1)
        fetchStyles(activeTab, 1)
    }, [activeTab, fetchStyles])

    const handleTabChange = (tab: Tab) => {
        if (tab === activeTab) return
        setSearchQuery('')
        setActiveTab(tab)
    }

    const handleLoadMore = () => {
        const next = page + 1
        setPage(next)
        fetchStyles(activeTab, next)
    }

    const handleCreateClick = () => setShowCreateModal(true)

    const handleStyleCreated = () => {
        // Refresh my styles tab after creation
        setActiveTab('mine')
        setStyles([])
        setPage(1)
        fetchStyles('mine', 1)
    }

    const handleDeleteStyle = async (styleId: string) => {
        try {
            const res = await fetch(`/api/styles/${styleId}`, { method: 'DELETE' })
            const json = await res.json()
            if (json.success) {
                setStyles(prev => prev.filter(s => s._id !== styleId))
                if (selectedStyle?._id === styleId) setSelectedStyle(null)
                if (pagination) setPagination(p => p ? { ...p, totalItems: Math.max(0, p.totalItems - 1) } : p)
            }
        } catch (e) {
            console.error('Delete style failed', e)
        }
    }

    const filteredStyles = searchQuery.trim()
        ? styles.filter(s =>
            s.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
            s.tags.some(t => t.toLowerCase().includes(searchQuery.toLowerCase()))
        )
        : styles

    const hasMore = pagination ? pagination.currentPage < pagination.totalPages : false

    const TAB_CONFIG: { key: Tab; label: string; icon: any }[] = [
        { key: 'mine', label: 'My Styles', icon: Palette },
        { key: 'community', label: 'Community', icon: Users },
    ]

    return (
        <div className="relative flex min-h-screen bg-[#08080A] overflow-x-hidden text-sm w-screen">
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
                <CreateStyleModal
                    open={showCreateModal}
                    onClose={() => setShowCreateModal(false)}
                    onCreated={handleStyleCreated}
                />

                <div className="flex-1 flex flex-col min-w-0">
                    <HeaderDashboard />

                    <main className="flex-1 px-4 md:px-8 py-8 max-w-7xl mx-auto w-full">

                        {/* ── Page header ─────────────────────────────────────────── */}
                        <div className="flex items-start justify-between gap-4 mb-8">
                            <div>
                                <h1 className="text-2xl font-bold text-white mb-1.5 flex items-center gap-2">
                                    <Palette className="w-5 h-5 text-[#FF2D87]" />
                                    Styles
                                </h1>
                                <p className="text-sm text-zinc-500">
                                    Define visual identities for your thumbnails. Select a style to apply it during generation.
                                </p>
                            </div>

                            <button
                                onClick={handleCreateClick}
                                className="flex-shrink-0 inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#FF2D87] text-white text-sm font-bold hover:bg-[#FF4D9E] active:scale-95 transition-all shadow-lg shadow-[#FF2D87]/20"
                            >
                                <Plus className="w-4 h-4" />
                                Create Style
                            </button>
                        </div>

                        {/* ── Tabs + Search ────────────────────────────────────────── */}
                        <div className="flex flex-col sm:flex-row sm:items-center gap-3 mb-6">
                            {/* Tabs */}
                            <div className="flex items-center gap-1 p-1 rounded-xl bg-white/[0.04] border border-white/[0.06] w-fit">
                                {TAB_CONFIG.map(({ key, label, icon: Icon }) => (
                                    <button
                                        key={key}
                                        onClick={() => handleTabChange(key)}
                                        className={`relative flex items-center gap-1.5 px-4 py-1.5 rounded-lg text-xs font-semibold transition-all duration-200 ${activeTab === key
                                            ? 'text-white'
                                            : 'text-zinc-500 hover:text-zinc-300'
                                            }`}
                                    >
                                        {activeTab === key && (
                                            <motion.div
                                                layoutId="styles-tab-pill"
                                                className="absolute inset-0 rounded-lg bg-white/[0.08] border border-white/[0.1]"
                                                transition={{ type: 'spring', stiffness: 400, damping: 30 }}
                                            />
                                        )}
                                        <Icon className="w-3.5 h-3.5 relative z-10" />
                                        <span className="relative z-10">{label}</span>
                                    </button>
                                ))}
                            </div>

                            {/* Search */}
                            <div className="relative flex-1 max-w-xs sm:ml-auto">
                                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-zinc-600" />
                                <input
                                    type="text"
                                    placeholder="Search styles…"
                                    value={searchQuery}
                                    onChange={e => setSearchQuery(e.target.value)}
                                    className="w-full pl-9 pr-4 py-2 rounded-xl bg-white/[0.04] border border-white/[0.07] text-sm text-white placeholder:text-zinc-600 focus:outline-none focus:border-white/[0.15] transition-colors"
                                />
                            </div>
                        </div>

                        {/* ── Count ────────────────────────────────────────────────── */}
                        {!loading && pagination && (
                            <p className="text-[11px] text-zinc-600 mb-4">
                                {pagination.totalItems} {pagination.totalItems === 1 ? 'style' : 'styles'}
                            </p>
                        )}

                        {/* ── Grid ─────────────────────────────────────────────────── */}
                        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
                            <AnimatePresence mode="popLayout">
                                {loading && styles.length === 0 ? (
                                    Array.from({ length: 10 }).map((_, i) => <SkeletonCard key={i} />)
                                ) : filteredStyles.length === 0 ? (
                                    <EmptyState tab={activeTab} onCreateClick={handleCreateClick} />
                                ) : (
                                    filteredStyles.map(style => (
                                        <StyleCard
                                            key={style._id}
                                            style={style}
                                            onClick={() => setSelectedStyle(style)}
                                            onUseStyle={(e) => {
                                                e.stopPropagation()
                                                router.push(buildUseStyleUrl(style))
                                            }}
                                            isOwner={activeTab === 'mine'}
                                            onDelete={activeTab === 'mine' ? (e) => {
                                                e.stopPropagation()
                                                handleDeleteStyle(style._id)
                                            } : undefined}
                                        />
                                    ))
                                )}
                            </AnimatePresence>
                        </div>

                        {/* ── Load more ────────────────────────────────────────────── */}
                        {hasMore && !loading && (
                            <div className="flex justify-center mt-8">
                                <button
                                    onClick={handleLoadMore}
                                    className="px-6 py-2.5 rounded-xl bg-white/[0.05] border border-white/[0.08] text-sm text-white/60 hover:text-white hover:bg-white/[0.08] transition-all"
                                >
                                    Load more
                                </button>
                            </div>
                        )}

                        {loading && styles.length > 0 && (
                            <div className="flex justify-center mt-8">
                                <div className="w-5 h-5 rounded-full border-2 border-[#FF2D87]/30 border-t-[#FF2D87] animate-spin" />
                            </div>
                        )}
                    </main>
                </div>

            </Sidebar>

            {/* Style detail modal */}
            {selectedStyle && (
                <StyleDetailModal
                    style={selectedStyle}
                    onClose={() => setSelectedStyle(null)}
                    onFavoriteToggle={handleFavoriteToggle}
                    onUseStyle={() => {
                        setSelectedStyle(null)
                        router.push(buildUseStyleUrl(selectedStyle))
                    }}
                    onDelete={selectedStyle.creatorId === session?.user?.id ? () => handleDeleteStyle(selectedStyle._id) : undefined}
                />
            )}
        </div>
    )
}

export default StylesPage

// ─── Portal: detail modal rendered at page level so it covers sidebar ────────────
// (rendered inside StylesPage return, after Sidebar close tag)
