import React from 'react';
import { Metadata } from 'next';
import { ArrowRight, Sparkles } from 'lucide-react';
import Header from '@/components/Header';
import Footer from '@/components/Footer';
import Link from 'next/link';

export const metadata: Metadata = {
  title: "NeamX Changelog — Latest Features & Updates",
  description: "See what's new at NeamX. Latest AI thumbnail features, improvements, and product updates.",
  alternates: { canonical: "https://neamx.com/changelog" },
};

/* ── Types ── */
type ChangeType = 'new' | 'improved' | 'fixed' | 'removed';

interface Change {
  type: ChangeType;
  text: string;
}

interface Release {
  version: string;
  date: string;         // Exact date: "May 9, 2026"
  isLatest?: boolean;
  changes: Change[];
}

/* ── Accurate data from git history ── */
const releases: Release[] = [
  {
    version: '4.1.13',
    date: 'June 26, 2026',
    isLatest: true,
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
      { type: 'improved', text: 'Unified Generation Workflow — Completely redesigned and unified the dashboard workflow for Thumbnail Edit, Generate, and Image Enhance modes' },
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
      { type: 'improved', text: 'Image Enhance with better upscaling and detail recovery' },
      { type: 'new', text: 'Discord and GitHub login options added alongside Google OAuth' },
      { type: 'fixed', text: 'Image enhance endpoint returning 500 on certain input sizes — resolved' },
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
      { type: 'improved', text: 'Image Enhance feature launched — upscale and recover detail from existing thumbnails' },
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

/* ── Change type pill ── */
const TYPE_STYLES: Record<ChangeType, string> = {
  new: 'text-emerald-400',
  improved: 'text-blue-400',
  fixed: 'text-amber-400',
  removed: 'text-red-400',
};

const TYPE_LABELS: Record<ChangeType, string> = {
  new: 'New',
  improved: 'Improved',
  fixed: 'Fixed',
  removed: 'Removed',
};

export default function ChangelogPage() {
  return (
    <div className="min-h-screen bg-[#0a0a0a] text-white font-sans antialiased">
      <Header />

      {/* Subtle top glow */}
      <div className="fixed top-0 left-1/2 -translate-x-1/2 w-[600px] h-[300px] bg-purple-900/10 rounded-full blur-[120px] pointer-events-none z-0" />

      <main className="relative z-10 max-w-5xl mx-auto px-6 pt-32 pb-40">

        {/* ── Page header ── */}
        <div className="my-20 border-b border-white/[0.06] pb-12">
          <p className="text-xs font-mono text-white/30 uppercase tracking-widest mb-4">Updates</p>
          <h1 className="text-4xl md:text-5xl font-bold tracking-tight text-white mb-4">
            Changelog
          </h1>
          <p className="text-base text-white/40 max-w-lg">
            All notable changes to NeamX are documented here.
            {/* Subscribe to our{' '}
            <a href="mailto:support@neamx.com" className="text-white/60 underline underline-offset-4 hover:text-white transition-colors">
              email updates
            </a>
            {' '}for new releases. */}
          </p>
        </div>

        {/* ── Release list ── */}
        <div className="space-y-0">
          {releases.map((release, i) => (
            <div
              key={release.version}
              className={`grid grid-cols-1 md:grid-cols-[200px_1fr] gap-x-16 ${i !== releases.length - 1 ? 'border-b border-white/[0.06] pb-14 mb-14' : ''}`}
            >
              {/* Left: date + version */}
              <div className="mb-6 md:mb-0 md:pt-1">
                <div className="md:sticky md:top-8">
                  <p className="text-xs text-white/30 font-mono mb-1.5">{release.date}</p>
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="text-sm font-bold text-white">v{release.version}</span>
                    {release.isLatest && (
                      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-semibold bg-purple-500/15 text-purple-300 border border-purple-500/20">
                        <span className="w-1 h-1 rounded-full bg-purple-400 animate-pulse inline-block" />
                        Latest
                      </span>
                    )}
                  </div>
                </div>
              </div>

              {/* Right: changes */}
              <div className="space-y-3">
                {release.changes.map((change, j) => (
                  <div key={j} className="flex items-start gap-3 group">
                    {/* Type label */}
                    <span className={`text-[11px] font-semibold shrink-0 w-[60px] text-right mt-[3px] font-mono ${TYPE_STYLES[change.type]}`}>
                      {TYPE_LABELS[change.type]}
                    </span>

                    {/* Divider */}
                    <span className="text-white/10 mt-[3px] shrink-0">—</span>

                    {/* Text */}
                    <p className="text-sm text-white/60 leading-relaxed group-hover:text-white/80 transition-colors duration-200">
                      {change.text}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>

        {/* ── Footer CTA ── */}
        <div className="mt-20 pt-12 border-t border-white/[0.06] flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6">
          <div>
            <p className="text-sm font-semibold text-white mb-1">Ready to try V4?</p>
            <p className="text-sm text-white/40">The AI that thinks before it creates — live now.</p>
          </div>
          <Link href="/thumbnail">
            <button className="inline-flex items-center gap-2 px-5 py-2.5 bg-white text-black rounded-lg font-semibold text-sm hover:bg-white/90 transition-all hover:scale-[1.02]">
              <Sparkles className="w-4 h-4" />
              Try V4
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </Link>
        </div>

      </main>

      <Footer />
    </div>
  );
}
