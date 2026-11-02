'use client';

import { useEffect, useRef, useState, type MouseEvent } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { ArrowRight, Loader2, Lock, ShieldCheck } from 'lucide-react';
import { useProjectNavigation } from '@/context/ProjectNavigationContext';
import GeneratingImageAnimation from '@/components/GeneratingImageAnimation';
import studio from './thumbnail-generate/StudioComposer.module.css';
import { BASIC_PLAN_PRICING } from '@/lib/planPricing';

const PREVIEW_IMAGES = [
    ...Array.from({ length: 10 }, (_, index) => `/showcaseImg/down/${index + 1}.webp`),
    ...Array.from({ length: 10 }, (_, index) => `/showcaseImg/left/${index + 1}.webp`),
    ...Array.from({ length: 8 }, (_, index) => `/showcaseImg/demo/${index + 1}.webp`),
    ...['1.1', '2.1', '3.2', '4.1', '5.1', '6.1', '7.1', '8.1', '9.1'].map(name => `/showcaseImg/up/${name}.webp`),
];

interface InlineUpgradeWallProps {
    isVisible: boolean;
    isMockLoading?: boolean;
    prompt?: string;
    aspectRatio?: string;
}

export function InlineUpgradeWall({ isVisible, isMockLoading = false, prompt, aspectRatio = '16:9' }: InlineUpgradeWallProps) {
    const { navigate } = useProjectNavigation();
    const [pending, setPending] = useState(false);
    const [error, setError] = useState('');
    const inFlight = useRef(false);
    const [previewProgress, setPreviewProgress] = useState(5);
    const [previewImage, setPreviewImage] = useState(PREVIEW_IMAGES[0]);
    const previousImage = useRef<string | null>(null);
    const [isIndia, setIsIndia] = useState<boolean | null>(null);
    useEffect(() => {
        if (!isVisible) return;
        let country: string | null = null;
        try { country = localStorage.getItem('user-country'); } catch { /* Storage may be unavailable. */ }
        const timezone = Intl.DateTimeFormat().resolvedOptions().timeZone;
        const indianLocale = typeof navigator !== 'undefined' && (navigator.languages?.includes('en-IN') || navigator.language === 'en-IN');
        setIsIndia(country ? country === 'IN' : timezone === 'Asia/Kolkata' || timezone === 'Asia/Calcutta' || Boolean(indianLocale));
    }, [isVisible]);
    useEffect(() => {
        if (!isVisible || !isMockLoading) return;
        const availableImages = PREVIEW_IMAGES.filter(image => image !== previousImage.current);
        const image = availableImages[Math.floor(Math.random() * availableImages.length)];
        previousImage.current = image;
        setPreviewImage(image);
        setPreviewProgress(5);
        const timer = setInterval(() => setPreviewProgress(previous => Math.min(94, previous + 6)), 160);
        return () => clearInterval(timer);
    }, [isVisible, isMockLoading]);
    if (!isVisible) return null;
    const frameStyle = { aspectRatio: aspectRatio.replace(':', ' / '), maxWidth: aspectRatio === '9:16' ? 340 : aspectRatio === '1:1' ? 480 : undefined };
    const plansHref = isIndia ? '/pricing/in#pricing-plans' : '/pricing#pricing-plans';
    const price = isIndia === null ? null : isIndia ? `₹${BASIC_PLAN_PRICING.indiaOneTime.toLocaleString('en-IN')}` : `$${BASIC_PLAN_PRICING.monthlyUsd}/month`;

    const viewPlans = async (event: MouseEvent<HTMLAnchorElement>) => {
        if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
        event.preventDefault();
        if (inFlight.current) return;
        inFlight.current = true; setPending(true); setError('');
        try { await navigate(plansHref, { scroll: true }); }
        catch (err) { setError(err instanceof Error ? err.message : 'Couldn’t save your draft. Please try again.'); }
        finally { inFlight.current = false; setPending(false); }
    };

    return <section aria-label="Thumbnail preview" aria-busy={isMockLoading || pending} className={`${studio.resultCard} mb-6`}>
        <h2 className={`${studio.resultTitle} line-clamp-2`}>{prompt || 'Your thumbnail'}</h2>
        <div className={studio.resultFrame} style={frameStyle}>
            {isMockLoading ? <>
                <GeneratingImageAnimation loading embedded aspectRatio={aspectRatio} progress={previewProgress} />
                <p role="status" className="sr-only">Preparing a sample preview…</p>
            </> : <>
                <Image src={previewImage} alt="" fill sizes="(max-width: 820px) 100vw, 756px" className="pointer-events-none scale-125 object-cover opacity-60 blur-[48px]" />
                <div aria-hidden="true" className="absolute inset-0 bg-linear-to-b from-black/10 via-black/20 to-black/45" />
                <div className="absolute inset-0 flex items-center justify-center px-4">
                    <span className="inline-flex min-h-11 items-center gap-2.5 rounded-full border border-white/15 bg-[#101014]/75 px-5 py-3 text-sm font-medium text-white/85 shadow-xl shadow-black/20 backdrop-blur-xl">
                        <Lock size={17} className="text-pink-300" aria-hidden="true" />
                        Thumbnail Generated
                    </span>
                </div>
            </>}
        </div>
        {!isMockLoading && <div className="flex flex-col items-center gap-5 px-2 pb-2 pt-3 text-center sm:pt-4">
            <p className="text-sm font-semibold leading-relaxed text-white/60 sm:text-base">Buy a plan to see your thumbnail{price ? ` — starting from ${price}` : '.'}</p>
            {error && <p role="alert" className="w-full max-w-sm rounded-lg bg-red-400/5 px-3 py-2 text-xs leading-relaxed text-red-200">{error}</p>}
            <Link href={plansHref} onClick={event => { void viewPlans(event); }} aria-disabled={pending || undefined} aria-busy={pending} className={`inline-flex min-h-12 w-full max-w-xs items-center justify-center gap-2 rounded-2xl bg-white px-5 text-sm font-semibold text-[#141417] hover:bg-white/90 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-pink-400 ${pending ? 'pointer-events-none opacity-60' : ''}`}>
                {pending ? <><Loader2 size={15} className="animate-spin" aria-hidden="true" />Saving your draft…</> : <>See plans<ArrowRight size={16} aria-hidden="true" /></>}
            </Link>
            <div className="grid gap-2 text-[11px] leading-relaxed text-white/40">
                <p className="inline-flex items-center justify-center gap-1.5"><ShieldCheck size={13} aria-hidden="true" />Secure checkout{isIndia === null ? '.' : isIndia ? ' · One-time payment.' : ' · Monthly billing.'}</p>
            </div>
        </div>}
    </section>;
}
