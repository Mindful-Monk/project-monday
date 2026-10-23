'use client';

import { FormEvent, ReactNode, useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { signIn, useSession } from 'next-auth/react';
import * as Dialog from '@radix-ui/react-dialog';
import {
  ArrowUp,
  ArrowUpRight,
  Check,
  ChevronLeft,
  ChevronRight,
  Lightbulb,
  Loader2,
  MessageSquare,
  Plus,
  Search,
  ShieldCheck,
  Star,
  Trash2,
  X,
  Sparkles,
} from 'lucide-react';
import Sidebar from '@/components/Sidebar';
import HeaderDashboard from '@/components/HeaderDashboard';
import DynamicBackground from '@/components/DynamicBackground';
import { categories, CommunityPost, featureStatuses, feedbackStatuses } from '@/lib/community';

const inputStyle = 'w-full rounded-xl border border-white/[0.08] bg-white/[0.03] px-3.5 py-2.5 text-sm text-white placeholder:text-zinc-600 outline-none transition focus:border-[#FF2D87]/60 focus:ring-2 focus:ring-[#FF2D87]/15';
const primaryBtn = 'inline-flex items-center justify-center gap-2 rounded-xl bg-[#FF2D87] hover:bg-[#FF4D9E] px-4 py-2.5 text-xs md:text-sm font-semibold text-white transition-all duration-200 shadow-lg shadow-[#FF2D87]/25 hover:shadow-[#FF2D87]/40 active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-50';
const secondaryBtn = 'inline-flex items-center justify-center gap-2 rounded-xl border border-white/[0.08] bg-white/[0.03] hover:bg-white/[0.07] px-3.5 py-2 text-xs md:text-sm font-medium text-zinc-300 transition-all duration-200 disabled:opacity-40';
const panelCard = 'rounded-2xl border border-white/[0.08] bg-[#121214]/80 backdrop-blur-xl shadow-xl shadow-black/40';

async function api(path: string, method = 'GET', body?: unknown) {
  const response = await fetch(`/api/community${path}`, {
    method,
    headers: body ? { 'Content-Type': 'application/json' } : undefined,
    body: body ? JSON.stringify(body) : undefined,
    cache: 'no-store',
  });
  const data = await response.json();
  if (!response.ok) throw new Error(data.message || 'Something went wrong. Please try again.');
  return data;
}

function Status({ status }: { status: string }) {
  const colorMap: Record<string, string> = {
    Completed: 'text-emerald-400 bg-emerald-500/10 border-emerald-500/20',
    Resolved: 'text-emerald-400 bg-emerald-500/10 border-emerald-500/20',
    'In progress': 'text-amber-400 bg-amber-500/10 border-amber-500/20',
    Planned: 'text-purple-400 bg-purple-500/10 border-purple-500/20',
  };
  const classes = colorMap[status] || 'text-zinc-400 bg-white/[0.04] border-white/[0.08]';

  return (
    <span className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-[10px] font-semibold uppercase tracking-wider ${classes}`}>
      <span className="h-1.5 w-1.5 rounded-full bg-current" />
      {status}
    </span>
  );
}

function Modal({ open, onClose, title, description, children }: { open: boolean; onClose: () => void; title: string; description: string; children: ReactNode }) {
  return (
    <Dialog.Root open={open} onOpenChange={val => { if (!val) onClose(); }}>
      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 z-50 bg-black/80 backdrop-blur-md animate-in fade-in duration-200" />
        <Dialog.Content className="fixed left-1/2 top-1/2 z-50 max-h-[90dvh] w-[calc(100%_-_2rem)] max-w-xl -translate-x-1/2 -translate-y-1/2 overflow-y-auto rounded-2xl border border-white/[0.1] bg-[#121214] p-6 text-white shadow-2xl animate-in zoom-in-95 duration-200 sm:p-7">
          <Dialog.Title className="pr-8 text-xl font-bold tracking-tight text-white">{title}</Dialog.Title>
          <Dialog.Description className="mt-1.5 text-xs text-zinc-400 leading-relaxed">{description}</Dialog.Description>
          <Dialog.Close className="absolute right-4 top-4 rounded-lg p-2 text-zinc-400 hover:text-white hover:bg-white/[0.06] transition" aria-label="Close dialog">
            <X size={18} />
          </Dialog.Close>
          {children}
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}

function Rating({ value, onChange }: { value: number; onChange?: (rating: number) => void }) {
  return (
    <div className="flex gap-1.5" role={onChange ? 'group' : undefined} aria-label={onChange ? 'Choose your rating' : `${value} out of 5 stars`}>
      {[1, 2, 3, 4, 5].map(star =>
        onChange ? (
          <button
            type="button"
            key={star}
            onClick={() => onChange(star)}
            aria-label={`Rate ${star} out of 5 stars`}
            aria-pressed={value === star}
            className={`rounded-xl border p-2.5 transition-all ${star <= value
              ? 'border-amber-400/30 bg-amber-400/10 text-amber-400 shadow-sm shadow-amber-400/15'
              : 'border-white/[0.08] text-zinc-600 hover:border-white/[0.15] hover:text-zinc-400'
              }`}
          >
            <Star size={20} fill={star <= value ? 'currentColor' : 'none'} />
          </button>
        ) : (
          <Star key={star} size={14} className={star <= value ? 'text-amber-400' : 'text-zinc-700'} fill={star <= value ? 'currentColor' : 'none'} />
        )
      )}
    </div>
  );
}

export default function CommunityBoard({ kind }: { kind: 'feature' | 'feedback' }) {
  const feature = kind === 'feature';
  const { status: authStatus } = useSession();
  const authenticated = authStatus === 'authenticated';
  const [isAdmin, setIsAdmin] = useState(false);
  const [posts, setPosts] = useState<CommunityPost[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState('');
  const [sort, setSort] = useState(feature ? 'votes' : 'newest');
  const [page, setPage] = useState(1);
  const [pages, setPages] = useState(0);
  const [total, setTotal] = useState(0);
  const [refresh, setRefresh] = useState(0);
  const [compose, setCompose] = useState(false);
  const [selected, setSelected] = useState<CommunityPost | null>(null);
  const [detailLoading, setDetailLoading] = useState(false);
  const [detailError, setDetailError] = useState('');
  const [formError, setFormError] = useState('');
  const [busy, setBusy] = useState(false);
  const [voting, setVoting] = useState<string | null>(null);
  const [rating, setRating] = useState(0);
  const [comment, setComment] = useState('');
  const [editing, setEditing] = useState(false);
  const [editStatus, setEditStatus] = useState('');
  const [confirmDelete, setConfirmDelete] = useState(false);
  const selection = useRef<string | null>(null);
  const statuses = feature ? featureStatuses : feedbackStatuses;

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    setError('');
    if (authStatus === 'loading') return;
    if (!feature && !authenticated) {
      setPosts([]);
      setLoading(false);
      setIsAdmin(false);
      return;
    }
    const timer = setTimeout(async () => {
      try {
        const params = new URLSearchParams({ kind, search, status: filter, sort, page: String(page) });
        const data = await api(`?${params}`);
        if (!cancelled) {
          setPosts(data.posts);
          setPages(data.pages);
          setTotal(data.total);
          setIsAdmin(data.isAdmin);
          if (page > Math.max(1, data.pages)) setPage(Math.max(1, data.pages));
        }
      } catch (err) {
        if (!cancelled) setError((err as Error).message);
      } finally {
        if (!cancelled) setLoading(false);
      }
    }, 200);
    return () => {
      cancelled = true;
      clearTimeout(timer);
    };
  }, [kind, feature, authenticated, authStatus, search, filter, sort, page, refresh]);

  async function loadDetail(id: string) {
    setDetailLoading(true);
    setDetailError('');
    try {
      const data = await api(`/${id}`);
      if (selection.current === id) setSelected(data);
    } catch (err) {
      if (selection.current === id) setDetailError((err as Error).message);
    } finally {
      if (selection.current === id) setDetailLoading(false);
    }
  }

  function openPost(post: CommunityPost) {
    selection.current = post._id;
    setSelected(post);
    setEditing(false);
    setConfirmDelete(false);
    setComment('');
    void loadDetail(post._id);
  }

  async function vote(post: CommunityPost) {
    setVoting(post._id);
    setError('');
    try {
      await api(`/${post._id}`, 'PATCH', { action: 'vote', voted: !post.hasVoted });
      setRefresh(v => v + 1);
      if (selection.current === post._id) await loadDetail(post._id);
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setVoting(null);
    }
  }

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setBusy(true);
    setFormError('');
    const data = new FormData(event.currentTarget);
    try {
      await api('', 'POST', {
        kind,
        title: data.get('title'),
        description: data.get('description'),
        category: data.get('category'),
        ...(feature ? {} : { rating }),
      });
      setCompose(false);
      setRating(0);
      setSearch('');
      setFilter('');
      setPage(1);
      setSort('newest');
      setRefresh(v => v + 1);
      setNotice(
        feature
          ? 'Your idea is on the board. Thanks for helping shape NeamX!'
          : 'Thanks for your feedback. Your rating and message have been saved.'
      );
    } catch (err) {
      setFormError((err as Error).message);
    } finally {
      setBusy(false);
    }
  }

  async function mutate(body?: unknown, method = 'PATCH') {
    if (!selected) return false;
    setBusy(true);
    setDetailError('');
    try {
      await api(`/${selected._id}`, method, body);
      setRefresh(v => v + 1);
      if (method === 'DELETE') {
        setSelected(null);
        selection.current = null;
      } else {
        await loadDetail(selected._id);
      }
      return true;
    } catch (err) {
      setDetailError((err as Error).message);
      return false;
    } finally {
      setBusy(false);
    }
  }

  async function saveEdit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    if (
      await mutate({
        action: 'edit',
        title: data.get('title'),
        description: data.get('description'),
        category: data.get('category'),
        status: editStatus,
        progress: Number(data.get('progress') || 0),
        adminNote: data.get('adminNote'),
      })
    ) {
      setEditing(false);
    }
  }

  const signInButton = (
    <button
      onClick={() => signIn(undefined, { callbackUrl: feature ? '/feature-requests' : '/settings/feedback' })}
      className={primaryBtn}
    >
      Sign in to {feature ? 'participate' : 'give feedback'} <ArrowUpRight size={15} />
    </button>
  );

  return (
    <div className="relative flex min-h-screen bg-[#08080A] overflow-x-hidden text-sm w-screen">
      <DynamicBackground />

      <Sidebar>
        <div className="flex-1 flex flex-col min-w-0 relative mb-20 min-h-screen">
          <HeaderDashboard />

          <div className="mx-auto w-full max-w-6xl px-4 md:px-8 py-8 md:py-12">
            {/* ── Page Header ── */}
            <div className="text-center mt-4 md:mt-8 mb-8 md:mb-12 flex flex-col items-center">

              <h1 className="text-2xl sm:text-3xl md:text-5xl font-extrabold tracking-tight mb-3 text-transparent bg-clip-text bg-gradient-to-r from-white via-white to-gray-400 px-2 leading-tight">
                {feature ? 'Big ideas start here.' : 'Your experience matters.'}
              </h1>

              <p className="text-zinc-400 text-xs sm:text-sm md:text-base max-w-xl mx-auto font-medium leading-relaxed">
                {feature
                  ? 'Suggest a feature, back the ideas you love, and follow what we’re building next.'
                  : 'Tell us what’s working and what could be better. Help us shape the future of NeamX.'}
              </p>

              {/* Action Button */}
              <div className="mt-6">
                {authenticated ? (
                  <button
                    className={primaryBtn}
                    onClick={() => {
                      setCompose(true);
                      setFormError('');
                      setRating(0);
                    }}
                  >
                    <Plus size={16} />
                    {feature ? 'Suggest a feature' : 'Write feedback'}
                  </button>
                ) : (
                  signInButton
                )}
              </div>
            </div>

            {/* ── Tabs (Feature requests vs Feedback) ── */}
            <div className="mb-8 flex items-center justify-between border-b border-white/[0.06] pb-4 flex-wrap gap-4">
              <div className="flex items-center gap-1 p-1 rounded-xl bg-white/[0.04] border border-white/[0.06] w-fit">
                <Link
                  href="/feature-requests"
                  className={`flex items-center gap-2 px-4 py-2 rounded-lg text-xs font-semibold transition-all duration-200 ${feature
                    ? 'bg-white/[0.08] text-white border border-white/[0.1] shadow-sm'
                    : 'text-zinc-500 hover:text-zinc-300'
                    }`}
                >
                  <Lightbulb size={14} className={feature ? 'text-[#FF2D87]' : ''} />
                  <span>Feature requests</span>
                </Link>
                <Link
                  href="/settings/feedback"
                  className={`flex items-center gap-2 px-4 py-2 rounded-lg text-xs font-semibold transition-all duration-200 ${!feature
                    ? 'bg-white/[0.08] text-white border border-white/[0.1] shadow-sm'
                    : 'text-zinc-500 hover:text-zinc-300'
                    }`}
                >
                  <MessageSquare size={14} className={!feature ? 'text-[#FF2D87]' : ''} />
                  <span>Feedback</span>
                </Link>
              </div>

              {!loading && (
                <span className="text-xs text-zinc-500 font-mono">
                  {total} {feature ? 'ideas' : isAdmin ? 'submissions' : 'your posts'}
                </span>
              )}
            </div>

            {/* Notification alert */}
            {notice && (
              <div
                role="status"
                className="mb-6 flex items-center justify-between gap-3 rounded-2xl border border-emerald-400/20 bg-emerald-400/[0.08] p-4 text-sm text-emerald-300"
              >
                <span>{notice}</span>
                <button
                  aria-label="Dismiss notification"
                  onClick={() => setNotice('')}
                  className="rounded-lg p-1 text-emerald-300 hover:bg-emerald-400/10 transition"
                >
                  <X size={16} />
                </button>
              </div>
            )}

            {/* ── Main Layout: Posts & Aside ── */}
            <div className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_300px]">
              <section className="min-w-0" aria-label={feature ? 'Feature request board' : 'Feedback submissions'}>
                {(feature || authenticated) && (
                  <>
                    {/* Search & Sort Controls */}
                    <div className="mb-4 flex flex-wrap gap-3">
                      <div className="relative min-w-40 flex-1">
                        <Search size={15} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-zinc-500" />
                        <input
                          aria-label="Search submissions"
                          placeholder={feature ? 'Search ideas…' : 'Search feedback…'}
                          className={`${inputStyle} pl-10`}
                          value={search}
                          onChange={event => {
                            setSearch(event.target.value);
                            setPage(1);
                          }}
                        />
                      </div>
                      <select
                        aria-label="Sort submissions"
                        className={`${inputStyle} w-auto cursor-pointer font-medium text-xs`}
                        value={sort}
                        onChange={event => {
                          setSort(event.target.value);
                          setPage(1);
                        }}
                      >
                        {feature && <option value="votes">Most voted</option>}
                        <option value="newest">Newest first</option>
                      </select>
                    </div>

                    {/* Filter Status Pills */}
                    <div className="mb-6 flex flex-wrap gap-2">
                      {['', ...statuses].map(value => (
                        <button
                          key={value}
                          onClick={() => {
                            setFilter(value);
                            setPage(1);
                          }}
                          aria-pressed={filter === value}
                          className={`rounded-xl px-3 py-1.5 text-xs font-medium transition-all duration-200 border ${filter === value
                            ? 'bg-white/[0.1] text-white border-white/[0.15] shadow-sm'
                            : 'bg-white/[0.02] border-white/[0.05] text-zinc-500 hover:bg-white/[0.05] hover:text-zinc-200'
                            }`}
                        >
                          {value || 'All posts'}
                        </button>
                      ))}
                    </div>
                  </>
                )}

                {/* State: Error */}
                {error ? (
                  <div role="alert" className={`${panelCard} p-8 text-center text-sm text-red-300`}>
                    <p>{error}</p>
                    <button className={`${secondaryBtn} mt-4`} onClick={() => setRefresh(v => v + 1)}>
                      Try again
                    </button>
                  </div>
                ) : loading ? (
                  /* State: Loading */
                  <div className={`${panelCard} flex flex-col items-center justify-center gap-3 p-20 text-sm text-zinc-400`} role="status">
                    <Loader2 className="animate-spin text-[#FF2D87]" size={22} />
                    <span>Loading {feature ? 'ideas' : 'feedback'}…</span>
                  </div>
                ) : !feature && !authenticated ? (
                  /* State: Feedback unauthenticated */
                  <div className={`${panelCard} p-12 text-center`}>
                    <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-[#FF2D87]/10 text-[#FF2D87] border border-[#FF2D87]/20">
                      <MessageSquare size={26} />
                    </div>
                    <h2 className="text-lg font-bold text-white">Let’s hear your thoughts</h2>
                    <p className="mx-auto mb-6 mt-2 max-w-sm text-xs md:text-sm text-zinc-400 leading-relaxed">
                      Sign in to send feedback and keep track of our direct team responses.
                    </p>
                    {signInButton}
                  </div>
                ) : posts.length === 0 ? (
                  /* State: Empty */
                  <div className={`${panelCard} px-6 py-20 text-center`}>
                    <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-white/[0.04] text-zinc-500 border border-white/[0.06]">
                      <Lightbulb size={26} />
                    </div>
                    <h2 className="text-base font-bold text-white">
                      {search || filter
                        ? 'No matching posts'
                        : feature
                          ? 'Make room for your next big idea'
                          : 'A fresh space for your feedback'}
                    </h2>
                    <p className="mx-auto mt-2 max-w-sm text-xs text-zinc-500 leading-relaxed">
                      {search || filter
                        ? 'Try another search term or clear your active filters.'
                        : feature
                          ? 'Be the first to suggest something you’d love to see in NeamX.'
                          : 'Share your experience, rate the site, and follow the team’s response right here.'}
                    </p>
                    {(search || filter) && (
                      <button
                        className={`${secondaryBtn} mt-5`}
                        onClick={() => {
                          setSearch('');
                          setFilter('');
                          setPage(1);
                        }}
                      >
                        Clear filters
                      </button>
                    )}
                  </div>
                ) : (
                  /* State: Post list */
                  <>
                    <div className="space-y-3.5">
                      {posts.map(post => (
                        <article
                          key={post._id}
                          className={`${panelCard} flex gap-4 p-5 transition-all duration-200 hover:border-white/[0.15] hover:bg-[#121214]/95 group`}
                        >
                          {/* Vote Button */}
                          {feature && (
                            <button
                              disabled={!authenticated || voting !== null}
                              onClick={() => vote(post)}
                              aria-label={`${post.hasVoted ? 'Remove vote from' : 'Vote for'} ${post.title}`}
                              aria-pressed={post.hasVoted}
                              title={authenticated ? 'Support this idea' : 'Sign in to vote'}
                              className={`flex h-16 w-12 shrink-0 flex-col items-center justify-center gap-1 rounded-xl border text-xs font-bold transition-all duration-200 disabled:cursor-not-allowed ${post.hasVoted
                                ? 'border-[#FF2D87]/40 bg-[#FF2D87]/15 text-[#FF2D87] shadow-[0_0_15px_rgba(255,45,135,0.15)]'
                                : 'border-white/[0.08] bg-white/[0.02] text-zinc-400 hover:border-[#FF2D87]/40 hover:bg-[#FF2D87]/10 hover:text-white'
                                }`}
                            >
                              {voting === post._id ? (
                                <Loader2 size={16} className="animate-spin" />
                              ) : (
                                <ArrowUp size={16} className={post.hasVoted ? 'text-[#FF2D87]' : ''} />
                              )}
                              <span>{post.voteCount}</span>
                            </button>
                          )}

                          {/* Post Details */}
                          <button onClick={() => openPost(post)} className="min-w-0 flex-1 text-left focus:outline-none">
                            <div className="mb-2 flex flex-wrap items-center gap-2">
                              <Status status={post.status} />
                              <span className="text-[11px] font-medium text-zinc-500">{post.category}</span>
                            </div>

                            <h2 className="break-words text-[15px] font-bold text-white/90 group-hover:text-white transition-colors">
                              {post.title}
                            </h2>

                            <p className="mt-1.5 line-clamp-2 break-words text-xs leading-relaxed text-zinc-400">
                              {post.description}
                            </p>

                            {!feature && (
                              <div className="mt-3">
                                <Rating value={post.rating || 0} />
                              </div>
                            )}

                            <div className="mt-4 flex flex-wrap items-center gap-3 text-[11px] text-zinc-500 font-medium">
                              <span className="max-w-40 truncate text-zinc-400">{post.authorName}</span>
                              <span>·</span>
                              <time dateTime={post.createdAt}>
                                {new Date(post.createdAt).toLocaleDateString('en', { month: 'short', day: 'numeric' })}
                              </time>
                              <span className="ml-auto flex items-center gap-1.5 text-zinc-400">
                                <MessageSquare size={13} />
                                {post.commentCount}
                              </span>
                            </div>
                          </button>
                        </article>
                      ))}
                    </div>

                    {/* Pagination */}
                    {pages > 1 && (
                      <div className="mt-8 flex items-center justify-between">
                        <button
                          className={secondaryBtn}
                          disabled={page <= 1}
                          onClick={() => setPage(v => v - 1)}
                        >
                          <ChevronLeft size={16} />
                          Previous
                        </button>
                        <span className="text-xs text-zinc-500 font-mono">
                          {page} / {pages}
                        </span>
                        <button
                          className={secondaryBtn}
                          disabled={page >= pages}
                          onClick={() => setPage(v => v + 1)}
                        >
                          Next
                          <ChevronRight size={16} />
                        </button>
                      </div>
                    )}
                  </>
                )}
              </section>

              {/* ── Sidebar Column ── */}
              <aside className="space-y-6">

                {/* Trustpilot Review Box */}
                <div className="rounded-2xl border border-emerald-500/20 bg-gradient-to-br from-emerald-500/[0.08] via-emerald-500/[0.02] to-transparent p-6 shadow-xl">
                  <Star className="mb-3 text-[#00b67a]" size={24} fill="currentColor" />
                  <h2 className="text-sm font-bold text-white">Share Your Review</h2>
                  <p className="mt-1.5 text-xs leading-relaxed text-zinc-400">
                    Tell other creators about your experience using NeamX on Trustpilot.
                  </p>
                  <a
                    href="https://www.trustpilot.com/review/neamx.com"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="mt-4 flex items-center justify-center gap-2 rounded-xl border border-emerald-400/30 bg-emerald-400/10 py-2.5 text-xs font-semibold text-emerald-300 hover:bg-emerald-400/20 transition"
                  >
                    Rate us on Trustpilot <ArrowUpRight size={14} />
                  </a>
                  <p className="mt-2.5 text-[10px] text-zinc-500">Opens Trustpilot in a new tab.</p>
                </div>

                {/* Support Contact */}
                <div className="px-2">
                  <p className="text-xs leading-relaxed text-zinc-500">
                    Need help with your account?
                    <br />
                    <a href="mailto:support@neamx.com" className="text-zinc-300 hover:text-white transition">
                      support@neamx.com <span aria-hidden="true">↗</span>
                    </a>
                  </p>
                </div>
              </aside>
            </div>
          </div>

          {/* ── Modal: Compose ── */}
          <Modal
            open={compose}
            onClose={() => {
              if (!busy) setCompose(false);
            }}
            title={feature ? 'What should we build next?' : 'Tell us about your experience'}
            description={
              feature
                ? 'Your request will be public on the board. Give creators a clear reason to upvote it.'
                : 'Your feedback and star rating are private and shared directly with the NeamX team.'
            }
          >
            <form onSubmit={submit} className="mt-6 space-y-5">
              <fieldset disabled={busy} className="space-y-4">
                {!feature && (
                  <div>
                    <p className="mb-2 text-xs font-semibold text-zinc-300">How would you rate NeamX?</p>
                    <Rating value={rating} onChange={setRating} />
                    <p className="mt-1.5 text-[11px] text-zinc-500">
                      {rating ? `${rating} out of 5 stars — thank you!` : 'Select a rating from 1 to 5.'}
                    </p>
                  </div>
                )}
                <PostFields />
                <p className="text-[11px] text-zinc-500">
                  Please do not include passwords, personal info, or sensitive payment details.
                </p>
              </fieldset>

              {formError && <p role="alert" className="text-xs text-red-400">{formError}</p>}

              <button
                disabled={busy || (!feature && !rating)}
                className={`${primaryBtn} w-full py-3`}
              >
                {busy && <Loader2 size={16} className="animate-spin" />}
                {feature ? 'Post feature request' : 'Send feedback'}
              </button>
            </form>
          </Modal>

          {/* ── Modal: Post Details & Discussion ── */}
          <Modal
            open={Boolean(selected)}
            onClose={() => {
              if (!busy) {
                setSelected(null);
                selection.current = null;
              }
            }}
            title={editing ? 'Manage Submission' : selected?.title || 'Submission'}
            description={
              selected
                ? `${selected.authorName} · ${new Date(selected.createdAt).toLocaleDateString('en', { dateStyle: 'medium' })}`
                : ''
            }
          >
            {selected && (
              <div className="mt-6 space-y-6">
                {detailError && (
                  <p role="alert" className="text-xs text-red-400">
                    {detailError}{' '}
                    <button className="underline font-semibold" onClick={() => loadDetail(selected._id)}>
                      Reload
                    </button>
                  </p>
                )}

                {editing ? (
                  <form onSubmit={saveEdit} className="space-y-4">
                    <fieldset disabled={busy} className="space-y-4">
                      <PostFields post={selected} />
                      <label className="block text-xs font-semibold text-zinc-300">
                        Status
                        <select
                          className={`${inputStyle} mt-1.5`}
                          value={editStatus}
                          onChange={event => setEditStatus(event.target.value)}
                        >
                          {statuses.map(value => (
                            <option key={value}>{value}</option>
                          ))}
                        </select>
                      </label>

                      {feature && editStatus === 'In progress' && (
                        <label className="block text-xs font-semibold text-zinc-300">
                          Progress (%)
                          <input
                            name="progress"
                            type="number"
                            min={0}
                            max={99}
                            required
                            defaultValue={Math.min(selected.progress, 99)}
                            className={`${inputStyle} mt-1.5`}
                          />
                        </label>
                      )}

                      <label className="block text-xs font-semibold text-zinc-300">
                        Team update
                        <textarea
                          name="adminNote"
                          maxLength={2000}
                          rows={3}
                          defaultValue={selected.adminNote}
                          placeholder="Share an official update about this submission…"
                          className={`${inputStyle} mt-1.5`}
                        />
                      </label>
                    </fieldset>

                    <div className="flex gap-3 pt-2">
                      <button disabled={busy} className={primaryBtn}>
                        Save changes
                      </button>
                      <button
                        type="button"
                        disabled={busy}
                        className={secondaryBtn}
                        onClick={() => setEditing(false)}
                      >
                        Cancel
                      </button>
                    </div>
                  </form>
                ) : (
                  <>
                    <div className="flex flex-wrap items-center gap-3">
                      <Status status={selected.status} />
                      <span className="text-xs font-medium text-zinc-500">{selected.category}</span>
                      {!feature && <Rating value={selected.rating || 0} />}
                    </div>

                    <p className="whitespace-pre-wrap break-words text-sm leading-relaxed text-zinc-300">
                      {selected.description}
                    </p>

                    {feature && (
                      <p className="text-xs text-zinc-500 font-mono">
                        {selected.voteCount} votes
                      </p>
                    )}

                    {selected.adminNote && (
                      <div className="rounded-xl border border-[#FF2D87]/20 bg-[#FF2D87]/[0.06] p-4">
                        <p className="mb-1.5 flex items-center gap-2 text-xs font-bold text-[#FF2D87]">
                          <ShieldCheck size={14} /> Official Team Update
                        </p>
                        <p className="whitespace-pre-wrap break-words text-xs leading-relaxed text-zinc-300">
                          {selected.adminNote}
                        </p>
                      </div>
                    )}

                    {isAdmin && (
                      <div className="flex flex-wrap gap-2 border-y border-white/[0.08] py-4">
                        <button
                          className={secondaryBtn}
                          onClick={() => {
                            setEditing(true);
                            setEditStatus(selected.status);
                          }}
                        >
                          Edit & update status
                        </button>
                        <button
                          className={`${secondaryBtn} text-red-400 hover:text-red-300 hover:bg-red-500/10`}
                          onClick={() => setConfirmDelete(true)}
                        >
                          <Trash2 size={14} />
                          Delete post
                        </button>

                        {confirmDelete && (
                          <div className="w-full rounded-xl bg-red-500/10 border border-red-500/20 p-4 text-xs text-red-200 mt-2">
                            <p>Delete this post and all comments? This cannot be undone.</p>
                            <div className="mt-3 flex gap-3">
                              <button
                                disabled={busy}
                                className={`${secondaryBtn} bg-red-600 hover:bg-red-700 text-white`}
                                onClick={() => mutate(undefined, 'DELETE')}
                              >
                                Delete permanently
                              </button>
                              <button
                                disabled={busy}
                                className={secondaryBtn}
                                onClick={() => setConfirmDelete(false)}
                              >
                                Cancel
                              </button>
                            </div>
                          </div>
                        )}
                      </div>
                    )}

                    {/* Comments Section */}
                    <div>
                      <h3 className="mb-4 text-xs font-bold uppercase tracking-wider text-zinc-400">
                        Discussion ({selected.commentCount})
                      </h3>

                      {detailLoading ? (
                        <p className="text-xs text-zinc-500" role="status">
                          Loading conversation…
                        </p>
                      ) : (
                        <div className="space-y-3">
                          {selected.comments?.length === 0 && (
                            <p className="text-xs text-zinc-500">No comments yet. Start the conversation.</p>
                          )}
                          {selected.comments?.map(item => (
                            <div key={item._id} className="rounded-xl border border-white/[0.06] bg-white/[0.02] p-4">
                              <div className="mb-2 flex flex-wrap items-center gap-2 text-xs">
                                <span className="font-semibold text-zinc-200">{item.authorName}</span>
                                {item.isAdmin && (
                                  <span className="rounded bg-[#FF2D87]/20 px-1.5 py-0.5 text-[9px] font-bold text-[#FF2D87]">
                                    Team
                                  </span>
                                )}
                                <time className="text-zinc-600" dateTime={item.createdAt}>
                                  {new Date(item.createdAt).toLocaleDateString('en', {
                                    month: 'short',
                                    day: 'numeric',
                                  })}
                                </time>
                                {isAdmin && (
                                  <button
                                    disabled={busy}
                                    aria-label={`Delete comment by ${item.authorName}`}
                                    className="ml-auto p-1 text-zinc-500 hover:text-red-400"
                                    onClick={() => {
                                      if (window.confirm('Delete this comment?')) {
                                        void mutate({ action: 'deleteComment', commentId: item._id });
                                      }
                                    }}
                                  >
                                    <Trash2 size={13} />
                                  </button>
                                )}
                              </div>
                              <p className="whitespace-pre-wrap break-words text-xs leading-relaxed text-zinc-400">
                                {item.body}
                              </p>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>

                    {/* New Comment Input */}
                    {authenticated ? (
                      <form
                        onSubmit={async event => {
                          event.preventDefault();
                          if (await mutate({ action: 'comment', body: comment })) setComment('');
                        }}
                        className="space-y-3"
                      >
                        <label className="sr-only" htmlFor="community-comment">
                          Add a comment
                        </label>
                        <textarea
                          id="community-comment"
                          className={inputStyle}
                          rows={3}
                          required
                          maxLength={2000}
                          value={comment}
                          onChange={event => setComment(event.target.value)}
                          placeholder={isAdmin ? 'Reply as the NeamX team…' : 'Add to the conversation…'}
                          disabled={busy}
                        />
                        <button
                          className={primaryBtn}
                          disabled={busy || !comment.trim() || detailLoading}
                        >
                          {busy && <Loader2 className="animate-spin" size={15} />}
                          Post comment
                        </button>
                      </form>
                    ) : (
                      signInButton
                    )}
                  </>
                )}
              </div>
            )}
          </Modal>
        </div>
      </Sidebar>
    </div>
  );
}

function PostFields({ post }: { post?: CommunityPost }) {
  return (
    <>
      <label className="block text-xs font-semibold text-zinc-300">
        Title
        <input
          name="title"
          required
          minLength={5}
          maxLength={120}
          defaultValue={post?.title}
          placeholder="A short, clear summary"
          className={`${inputStyle} mt-1.5`}
        />
      </label>
      <label className="block text-xs font-semibold text-zinc-300">
        Category
        <select
          name="category"
          defaultValue={post?.category || 'General'}
          className={`${inputStyle} mt-1.5 cursor-pointer`}
        >
          {categories.map(category => (
            <option key={category}>{category}</option>
          ))}
        </select>
      </label>
      <label className="block text-xs font-semibold text-zinc-300">
        Details
        <textarea
          name="description"
          required
          minLength={10}
          maxLength={5000}
          rows={5}
          defaultValue={post?.description}
          placeholder="Tell us more. What would help, or what has your experience been like?"
          className={`${inputStyle} mt-1.5`}
        />
      </label>
    </>
  );
}
