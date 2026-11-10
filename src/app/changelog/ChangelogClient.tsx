'use client';

import React, { useState, useMemo } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useSession } from 'next-auth/react';
import {
  Sparkles,
  ArrowRight,
  Clock,
  Search,
  X,
  CheckCircle2,
  SlidersHorizontal,
  Calendar,
  Layers,
  Zap,
  Wrench,
  AlertCircle,
  Tag,
} from 'lucide-react';
import Sidebar from '@/components/Sidebar';
import DynamicBackground from '@/components/DynamicBackground';

/* ── Types ── */
export type ChangeType = 'new' | 'improved' | 'fixed' | 'removed';

export interface Change {
  type: ChangeType;
  text: string;
}

export interface Release {
  version: string;
  date: string;
  isLatest?: boolean;
  changes: Change[];
}

export const releases: Release[] = [
  {
    version: '4.2.3',
    date: 'November 10, 2026',
    isLatest: true,
    changes: [
      { type: 'new', text: 'Image Generation — Create images in a dedicated workspace with a choice of AI models, reference images, saved projects, and reusable prompts.' },
      { type: 'fixed', text: 'Image Sizing — Results and loading previews now fit the workspace across all supported aspect ratios, including 3:4 portraits.' },
    ],
  },
  {
    version: '4.2.0',
    date: 'November 1, 2026',
    changes: [
      { type: 'new', text: 'Saved Projects — Keep thumbnail drafts, generated images, and edits together. Reopen previous projects from the sidebar.' },
      { type: 'new', text: 'Uploads & Personas — Reuse uploaded images and saved face photos across thumbnails, edits, and custom styles.' },
      { type: 'new', text: 'Image Editing Tools — Add markup and comments, erase objects, remove backgrounds, and resize images from the thumbnail workspace.' },
      { type: 'improved', text: 'Thumbnail Workspace — Switch between Generate and Edit without losing your draft. Reuse prompts or regenerate from an earlier result.' },
      { type: 'improved', text: 'Sidebar Shortcuts — Start a New Thumbnail, New Title, New Keyword Search, or New Style. Use Download Another to reset the downloader.' },
      { type: 'improved', text: 'Image Previews — A compact, image-focused layout with clearer details, mobile-friendly controls, and preview loading and retry states.' },
      { type: 'improved', text: 'Credit Dialogs — See your available credits and the cost of your next action, with clearer options to choose a plan or add credits.' },
      { type: 'improved', text: 'Background Generation — Track running jobs across page navigation and find completed results in your project or library.' },
      { type: 'fixed', text: 'Draft Navigation — Save your thumbnail project before switching projects or leaving the workspace.' },
      { type: 'fixed', text: 'Credit Accounting — Prevent concurrent balance updates from overwriting each other, and return eligible credits when an image job fails.' },
      { type: 'fixed', text: 'Downloads & Checkout — Validate image download sources and prevent duplicate payment notifications from adding credits twice.' },
      { type: 'removed', text: 'Standalone Enhancement — Removed the separate image enhancement flow. Image editing is available in the thumbnail workspace.' },
    ],
  },
  {
    version: '4.1.22',
    date: 'October 22, 2026',
    changes: [
      { type: 'improved', text: 'Rendering Performance & Latency Overhaul' },
      { type: 'improved', text: 'Typewriter Animation Refactor' },
    ],
  },
  {
    version: '4.1.13',
    date: 'June 26, 2026',
    changes: [
      { type: 'new', text: 'Community Explore Search & Advanced Filters' },
      { type: 'new', text: 'Dynamic Style Name Resolution' },
      { type: 'improved', text: 'Homepage UI & UX Polish' },
      { type: 'improved', text: 'Generation & Edit Interface Polish' },
    ],
  },
  {
    version: '4.1.12',
    date: 'June 23, 2026',
    changes: [
      { type: 'removed', text: 'Free Generations Sunset — Disabled the free generation tier, restricting the use of thumbnail creation tools to paid packages or credited users' },
    ],
  },
  {
    version: '4.1.11',
    date: 'June 22, 2026',
    changes: [
      { type: 'improved', text: 'Virality Scanner & Title Generator — Refined the interface and optimized the backend analysis payload for the Thumbnail Virality Scanner and Video Title Generator' },
      { type: 'improved', text: 'Sidebar Navigation — Refined navigation structure and active tools in the primary dashboard sidebar' },
    ],
  },
  {
    version: '4.1.10',
    date: 'June 20, 2026',
    changes: [
      { type: 'fixed', text: 'Resolved a styling issue causing an unintended yellow background tint to appear on text output elements' },
    ],
  },
  {
    version: '4.1.9',
    date: 'June 19, 2026',
    changes: [
      { type: 'improved', text: 'SEO & UI Refinements — Applied general SEO metadata improvements and reverted the homepage hero headline to its previous layout style' },
    ],
  },
  {
    version: '4.1.8',
    date: 'June 2, 2026',
    changes: [
      { type: 'fixed', text: 'SEO Fixes — General index optimization warnings and metadata fixes applied' },
    ],
  },
  {
    version: '4.1.7',
    date: 'May 30, 2026',
    changes: [
      { type: 'improved', text: 'Pricing & Credit Updates — Overhauled pricing packages, updated plan tiers, and removed deprecated free credit messages' },
    ],
  },
  {
    version: '4.1.6',
    date: 'May 28, 2026',
    changes: [
      { type: 'new', text: 'V4 Mini Model — Added support for the new V4 Mini model and opened access to free tier users' },
    ],
  },
  {
    version: '4.1.5',
    date: 'May 27, 2026',
    changes: [
      { type: 'new', text: 'Thumbnail Downloader — Direct downloader tool at /thumbnail-downloader with automatic resolution options (HD MaxRes, HQ, MQ, Standard, Default) for any YouTube video or Shorts link' },
      { type: 'new', text: 'Custom Brand Styles — Brand new Styles generation feature allows creators to define, save, and apply consistent visual aesthetics across generated thumbnails' },
      { type: 'new', text: 'Free Credits Reward Page — Added dedicated rewards page enabling creators to earn free credits through simple, engaging actions' },
      { type: 'improved', text: 'V4 Reference Image Capacity — Upgraded the V4 AI model to accept up to 7 input reference images simultaneously (previously capped at 3) for highly customizable composition steering' },
      { type: 'improved', text: 'Unified Generation Workflow — Completely redesigned and unified the dashboard workflow for Thumbnail Generate and Edit modes' },
      { type: 'improved', text: 'Explore Community Page — Fully redesigned the public gallery layout for browsing community visual inspiration' },
      { type: 'improved', text: 'Sidebar default state — The Free Tools section in the navigation is now set to remain open by default' },
      { type: 'improved', text: 'Pricing & Credit tiers — Overhauled visual pricing card packages and updated credit plan deductions (creating styles set to 5 credits)' },
      { type: 'improved', text: 'Inngest Event Size pipeline fixed — optimized raw payload structures to resolve 400 event size limit failures' },
      { type: 'fixed', text: 'React rendering cycle error in ReferenceImageFieldSection resolved' },
      { type: 'fixed', text: 'SEO canonical URL mismatches corrected for keyword and title generators' },
      { type: 'fixed', text: 'Fixed client testimonial review avatars failing to render correctly' },
      { type: 'fixed', text: 'Resolved standard update popup alert rendering glitches' },
    ],
  },
  {
    version: '4.1.0',
    date: 'May 18, 2026',
    changes: [
      { type: 'new', text: 'Login page fully redesigned — split-screen layout' },
      { type: 'new', text: 'About page redesigned' },
      { type: 'new', text: 'Settings page redesigned' },
      { type: 'improved', text: 'Homepage — hero section, before/after comparison, how-it-works, and features sections all refreshed with updated copy and visuals' },
      { type: 'improved', text: 'Header made fully responsive with mobile menu and layout fixes' },
      { type: 'improved', text: 'Sidebar UI overhauled — cleaner navigation structure consistent across all dashboard pages' },
      { type: 'improved', text: 'Thumbnail generation page UI polished — better input layout and interaction states' },
      { type: 'fixed', text: 'Removed broken /dashboard route — users now land in the correct app flow on sign-in' },
    ],
  },
  {
    version: '4.0.5',
    date: 'May 9, 2026',
    changes: [
      { type: 'improved', text: 'Major security updates' },
    ],
  },
  {
    version: '4.0',
    date: 'May 9, 2026',
    changes: [
      { type: 'new', text: 'V4 AI model — reasons through your prompt using a thinking step before generating' },
      { type: 'new', text: 'Real-time web search integration — V4 fetches trending context for your topic before generating' },
      { type: 'new', text: 'Face generation upgraded — consistent face, outfit and expression rendering across V4 outputs' },
      { type: 'new', text: 'Multilingual text support — accurate Hindi, CJK (Chinese, Japanese, Korean) and Arabic text in thumbnails' },
      { type: 'new', text: 'Generating animation redesigned — V4 shows a live "Thinking…" ticker cycling through reasoning steps' },
      { type: 'new', text: 'Model picker redesigned — V4 pinned at top, older models (V3, V2, V2 Fast) collapse under "Show older models"' },
      { type: 'new', text: 'YouTube Title Generator — AI-powered title suggestions optimized for CTR' },
      { type: 'new', text: 'Changelog page added to the platform' },
      { type: 'improved', text: 'Keywords tool with more accurate real-time keyword data' },
      { type: 'improved', text: 'Security enhancements and minor UI refinements' },
    ],
  },
  {
    version: '3.1',
    date: 'April 7, 2026',
    changes: [
      { type: 'new', text: 'Discord and GitHub login options added alongside Google OAuth' },
    ],
  },
  {
    version: '2.8',
    date: 'February 5, 2026',
    changes: [
      { type: 'improved', text: 'Geographic Credit Policies — Segmented free credit allocations specifically for creators in India, Pakistan, and Bangladesh' },
      { type: 'fixed', text: 'Pricing & Redirects — Cleaned up pricing redirect loops and unified free access permissions' },
    ],
  },
  {
    version: '3.0',
    date: 'December 3, 2025',
    changes: [
      { type: 'new', text: 'V3 AI model — cleaner compositions, stronger visual hierarchy, and more accurate prompt following' },
      { type: 'new', text: 'Beta access rollout for V3 — staged release to early users' },
      { type: 'improved', text: 'Thumbnail generation pipeline rebuilt' },
    ],
  },
  {
    version: '2.5',
    date: 'December 9, 2025',
    changes: [
      { type: 'new', text: 'Subscription plans launched — Basic, Plus, and Pro tiers with monthly credits' },
      { type: 'new', text: 'Subscription credits tracked separately from one-time credits — both pools deducted in order' },
      { type: 'improved', text: 'Pricing page updated with new plan structure' },
      { type: 'improved', text: 'Payment flow migrated to Cashfree for Indian users' },
      { type: 'fixed', text: 'Credit cost calculation inconsistency between frontend display and backend deduction' },
    ],
  },
  {
    version: '2.3',
    date: 'September 28, 2025',
    changes: [
      { type: 'improved', text: 'All images compressed to WebP on upload — reduced storage and faster load times' },
      { type: 'fixed', text: 'Null date issue in My Media library causing sort errors' },
      { type: 'fixed', text: 'User auth edge case on session refresh' },
    ],
  },
  {
    version: '2.1',
    date: 'August 27, 2025',
    changes: [
      { type: 'new', text: 'SEO Keyword Generator — find top-ranking keywords for any YouTube topic' },
      { type: 'new', text: 'Keyword Generator with more accurate, search-aware suggestions' },
      { type: 'new', text: 'Featurebase feedback widget integrated' },
      { type: 'improved', text: 'Custom sidebar replaces the previous navigation — consistent across all dashboard pages' },
      { type: 'improved', text: 'Login UI fully redesigned' },
    ],
  },
  {
    version: '2.0',
    date: 'July 11, 2025',
    changes: [
      { type: 'new', text: 'V2 AI model — cinematic compositions with stronger color palettes' },
      { type: 'new', text: 'V2 Fast — speed-optimized variant for rapid iteration at lower credit cost' },
      { type: 'new', text: 'Face injection — upload your face and have it placed accurately in the generated thumbnail' },
      { type: 'new', text: 'Default dark mode enforced across the entire dashboard' },
      { type: 'improved', text: 'Thumbnail Edit feature launched — describe changes in plain text, AI applies them' },
    ],
  },
  {
    version: '1.0',
    date: 'June 16, 2025',
    changes: [
      { type: 'new', text: 'NeamX V1 launches publicly — generate YouTube thumbnails from a video title in seconds' },
      { type: 'new', text: 'Google OAuth authentication' },
      { type: 'new', text: 'Credit-based usage system — buy credits, pay only for what you generate' },
      { type: 'new', text: 'Explore page — browse and get inspiration from community-generated thumbnails' },
      { type: 'new', text: 'My Media library — save and manage all your generated images' },
      { type: 'new', text: 'Payment integration — one-time credit purchases via Cashfree' },
    ],
  },
];

const TYPE_CONFIG: Record<
  ChangeType,
  { label: string; badgeClasses: string; dotClass: string; icon: any }
> = {
  new: {
    label: 'New',
    badgeClasses: 'text-emerald-400 bg-emerald-500/10 border-emerald-500/25',
    dotClass: 'bg-emerald-400',
    icon: Sparkles,
  },
  improved: {
    label: 'Improved',
    badgeClasses: 'text-sky-400 bg-sky-500/10 border-sky-500/25',
    dotClass: 'bg-sky-400',
    icon: Zap,
  },
  fixed: {
    label: 'Fixed',
    badgeClasses: 'text-amber-400 bg-amber-500/10 border-amber-500/25',
    dotClass: 'bg-amber-400',
    icon: Wrench,
  },
  removed: {
    label: 'Sunset',
    badgeClasses: 'text-rose-400 bg-rose-500/10 border-rose-500/25',
    dotClass: 'bg-rose-400',
    icon: AlertCircle,
  },
};

type FilterCategory = 'all' | ChangeType;

export default function ChangelogClient() {
  const { data: session, status } = useSession();
  const router = useRouter();

  const [searchQuery, setSearchQuery] = useState('');
  const [selectedFilter, setSelectedFilter] = useState<FilterCategory>('all');

  // Client-side fallback if session unauthenticated
  React.useEffect(() => {
    if (status === 'unauthenticated') {
      router.replace('/login');
    }
  }, [status, router]);

  // Filter releases according to search query and selected filter
  const filteredReleases = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();

    return releases
      .map((rel) => {
        let matchingChanges = rel.changes;

        if (selectedFilter !== 'all') {
          matchingChanges = matchingChanges.filter((c) => c.type === selectedFilter);
        }

        if (q) {
          matchingChanges = matchingChanges.filter(
            (c) =>
              c.text.toLowerCase().includes(q) ||
              rel.version.toLowerCase().includes(q) ||
              rel.date.toLowerCase().includes(q)
          );
        }

        // If the query matched the version or date directly, retain all changes for that release if category matches
        if (
          q &&
          matchingChanges.length === 0 &&
          (rel.version.toLowerCase().includes(q) || rel.date.toLowerCase().includes(q))
        ) {
          matchingChanges =
            selectedFilter === 'all'
              ? rel.changes
              : rel.changes.filter((c) => c.type === selectedFilter);
        }

        return {
          ...rel,
          changes: matchingChanges,
        };
      })
      .filter((rel) => rel.changes.length > 0);
  }, [searchQuery, selectedFilter]);

  const totalChangesCount = useMemo(() => {
    return filteredReleases.reduce((acc, rel) => acc + rel.changes.length, 0);
  }, [filteredReleases]);

  return (
    <div className="relative flex min-h-screen bg-[#08080A] overflow-x-hidden text-sm w-screen">
      <DynamicBackground />

      <Sidebar>
        <div className="flex-1 flex flex-col min-w-0 relative mb-20 min-h-full">
          <div className="max-w-5xl mx-auto w-full px-4 sm:px-6 lg:px-8 py-8 md:py-12">
            {/* ─── Hero Header ─── */}
            <div className="text-center mb-10 md:mb-14 flex flex-col items-center">
              <h1 className="text-3xl sm:text-4xl md:text-5xl font-extrabold tracking-tight mb-3 text-transparent bg-clip-text bg-gradient-to-r from-white via-white to-zinc-400 px-2 leading-tight">
                Changelog
              </h1>

              <p className="text-zinc-400 text-xs sm:text-sm md:text-base max-w-xl mx-auto font-normal leading-relaxed">
                Stay in the loop with all the latest features, performance enhancements, and fixes shipped to NeamX.
              </p>
            </div>


            {/* ─── Releases Timeline / Cards ─── */}
            {filteredReleases.length === 0 ? (
              <div className="rounded-2xl border border-white/[0.08] bg-[#121214]/80 backdrop-blur-xl p-12 text-center shadow-xl shadow-black/40">
                <div className="w-12 h-12 rounded-2xl bg-white/[0.04] border border-white/[0.08] flex items-center justify-center mx-auto mb-4 text-zinc-500">
                  <Search className="w-6 h-6" />
                </div>
                <h3 className="text-base font-semibold text-white mb-1.5">No updates found</h3>
                <p className="text-xs sm:text-sm text-zinc-400 max-w-sm mx-auto mb-5">
                  We couldn't find any changelog entries matching your query. Try searching for a different keyword.
                </p>
                <button
                  onClick={() => {
                    setSearchQuery('');
                    setSelectedFilter('all');
                  }}
                  className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-white/[0.06] hover:bg-white/[0.1] border border-white/[0.08] text-xs font-semibold text-white transition-all"
                >
                  Clear search & filters
                </button>
              </div>
            ) : (
              <div className="space-y-6">
                {filteredReleases.map((release) => {
                  return (
                    <div
                      key={release.version}
                      className="group rounded-2xl border border-white/[0.08] bg-[#121214]/80 backdrop-blur-xl p-5 sm:p-7 shadow-xl shadow-black/40 hover:border-white/[0.14] transition-all duration-300"
                    >
                      {/* Release Header */}
                      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-5 border-b border-white/[0.06]">
                        <div className="flex items-center gap-3 flex-wrap">
                          <span className="text-xl sm:text-2xl font-bold tracking-tight text-white font-mono">
                            v{release.version}
                          </span>

                          {release.isLatest && (
                            <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-[#FF2D87]/15 text-[#FF4D9E] border border-[#FF2D87]/30 shadow-[0_0_12px_rgba(255,45,135,0.25)]">
                              <span className="relative flex h-2 w-2">
                                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-[#FF2D87] opacity-75" />
                                <span className="relative inline-flex rounded-full h-2 w-2 bg-[#FF2D87]" />
                              </span>
                              Latest Release
                            </span>
                          )}
                        </div>

                        {/* Date badge */}
                        <div className="flex items-center gap-2 text-xs text-zinc-400 font-mono">
                          <Calendar className="w-3.5 h-3.5 text-zinc-500" />
                          <span>{release.date}</span>
                        </div>
                      </div>

                      {/* Changes list */}
                      <div className="mt-5 space-y-3.5">
                        {release.changes.map((change, idx) => {
                          const config = TYPE_CONFIG[change.type];
                          const Icon = config.icon;

                          return (
                            <div
                              key={idx}
                              className="flex items-start gap-3.5 group/item p-2 -mx-2 rounded-xl hover:bg-white/[0.02] transition-colors"
                            >
                              {/* Type badge */}
                              <span
                                className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-md text-xs font-semibold uppercase tracking-wider shrink-0 border ${config.badgeClasses} mt-0.5`}
                              >
                                <Icon className="w-3 h-3" />
                                <span>{config.label}</span>
                              </span>

                              {/* Description text */}
                              <p className="text-xs sm:text-sm text-zinc-300 group-hover/item:text-white leading-relaxed transition-colors duration-150">
                                {change.text}
                              </p>
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  );
                })}
              </div>
            )}

            {/* ─── Bottom CTA ─── */}
            {/* <div className="mt-12 rounded-2xl border border-white/[0.08] bg-gradient-to-r from-[#121214]/90 via-[#18181c]/90 to-[#121214]/90 backdrop-blur-xl p-6 sm:p-8 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6 shadow-2xl shadow-black/50">
              <div>
                <div className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#FF4D9E] mb-1">
                  <Sparkles className="w-3.5 h-3.5" />
                  <span>Ready to create?</span>
                </div>
                <h3 className="text-lg sm:text-xl font-bold text-white tracking-tight">
                  Try the latest V4 reasoning engine
                </h3>
                <p className="text-sm sm:text-sm text-zinc-400 mt-1 max-w-md">
                  Experience lightning-fast rendering, style matching, and viral CTR thumbnails in seconds.
                </p>
              </div>

              <Link href="/thumbnail" className="shrink-0 w-full sm:w-auto">
                <button className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-3 rounded-xl bg-gradient-to-r from-[#FF2D87] to-[#FF4D9E] hover:from-[#FF4D9E] hover:to-[#FF2D87] text-white font-semibold text-sm sm:text-sm shadow-lg shadow-[#FF2D87]/25 hover:shadow-[#FF2D87]/40 active:scale-[0.98] transition-all">
                  <Sparkles className="w-4 h-4" />
                  <span>Launch Creator Studio</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </Link>
            </div> */}
          </div>
        </div>
      </Sidebar>
    </div>
  );
}
