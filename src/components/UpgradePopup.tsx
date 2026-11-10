'use client';
import { useEffect, useRef, useState, type MouseEvent, type ReactNode } from 'react';
import Link from 'next/link';
import { useSession } from 'next-auth/react';
import { ArrowRight, Check, CreditCard, Layers3, Loader2, Lock, RefreshCw, BookmarkCheck } from 'lucide-react';
import { useProjectNavigation } from '@/context/ProjectNavigationContext';
import { upgradeFeature, type UpgradeFeature } from '@/lib/upgradeFeatures';
import PlanDialog from './PlanDialog';
import ReferenceUpgradePreview from './ReferenceUpgradePreview';
import { addCredits, creditShortfall, formatCredits, isCreditAmount, toCreditUnits } from '@/lib/credits';

interface Props {
    isOpen: boolean; onClose: () => void; title?: string; description?: ReactNode;
    feature?: UpgradeFeature; kind?: 'feature' | 'credits' | 'expired';
    requiredCredits?: number; openInNewTab?: boolean; restoreFocus?: () => void;
}

export const UpgradePopup = ({ isOpen, onClose, title, description, feature, kind = 'feature', requiredCredits, openInNewTab = false, restoreFocus }: Props) => {
    const { data: session, status } = useSession();
    const { navigate, save } = useProjectNavigation();
    const [pending, setPending] = useState(false), [error, setError] = useState('');
    const navigating = useRef(false);
    useEffect(() => { if (isOpen) setError(''); }, [isOpen]);
    if (!isOpen) return null;
    const plan = session?.user.subscriptionPlan || 'Free';
    const info = feature ? upgradeFeature(feature, plan) : undefined;
    const balance = addCredits(session?.user.credits || 0, session?.user.subscriptionCredits || 0);
    const cost = requiredCredits && isCreditAmount(requiredCredits) && requiredCredits > 0 ? requiredCredits : undefined;
    const checking = status === 'loading' && !session;
    const shortfall = cost && !checking ? creditShortfall(cost, balance) : 0;
    const credits = kind === 'credits', expired = kind === 'expired' || (kind === 'feature' && session?.user.subscriptionStatus === 'expired');
    const included = kind === 'feature' && !expired && Boolean(feature && (feature === 'formats' ? ['Plus', 'Pro'].includes(plan) : feature === 'models' ? ['Basic', 'Plus', 'Pro'].includes(plan) : plan === 'Pro'));
    const enoughCredits = credits && cost !== undefined && !checking && toCreditUnits(balance) >= toCreditUnits(cost);
    const ready = included || enoughCredits;
    const referencePreview = feature === 'references' && kind === 'feature' && !expired && !included;
    const heading = included ? `Included in your ${plan} plan` : title || (expired ? 'Renew your plan to keep creating' : info?.title || 'More room for your next idea');
    const copy = included ? 'This feature is ready to use. Return to your workspace to keep creating.' : expired ? 'Your subscription has expired. Renew a plan before starting another generation or edit. Your saved projects remain available.' : description || info?.description || 'Compare plans to find the features and limits that fit your workflow.';
    const primaryHref = expired || !credits || plan === 'Free' ? '/pricing#pricing-plans' : '/pricing#credit-packs';
    const primaryLabel = expired ? 'View renewal plans' : credits ? plan === 'Free' ? 'Choose a plan' : 'Add credits' : 'Compare plans';
    const go = async (event: MouseEvent<HTMLAnchorElement>, href: string) => {
        if (credits && checking) { event.preventDefault(); return; }
        if (openInNewTab) { onClose(); return; }
        if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
        event.preventDefault(); if (navigating.current) return;
        navigating.current = true;
        setPending(true); setError('');
        try { await navigate(href, { scroll: true }); onClose(); }
        catch (err) { setError(err instanceof Error ? err.message : 'Couldn’t save your project. Please try again.'); }
        finally { navigating.current = false; setPending(false); }
    };
    const linkClass = `inline-flex min-h-11 ${referencePreview ? 'flex-1' : 'w-full'} items-center justify-center gap-2 rounded-xl bg-[#ff2d87] px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#f74b98] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-pink-400 motion-reduce:transition-none`;
    const linkProps = openInNewTab ? { target: '_blank', rel: 'noopener noreferrer' } : {};
    if (credits) {
        const free = plan === 'Free';
        const creditTitle = enoughCredits ? 'You’re ready to continue' : title || (checking ? 'Checking your credits…' : free ? 'Choose a plan to keep creating' : shortfall ? `You’re ${formatCredits(shortfall)} ${shortfall === 1 ? 'credit' : 'credits'} away` : 'Add credits to keep creating');
        const creditCopy = enoughCredits ? 'Your balance now covers this action. Head back to your draft and try again.' : description || (checking ? 'Your balance will appear in a moment.' : free ? 'Get credits to generate and edit thumbnails with a plan that fits your workflow.' : 'Top up to finish this action, or explore a plan with more credits.');
        const alternateHref = free ? '/pricing#credit-packs' : '/pricing#pricing-plans';
        const alternateLabel = free ? 'View credit packs' : 'Compare plans';
        return <PlanDialog open={isOpen} onClose={onClose} closeDisabled={pending} restoreFocus={restoreFocus} compact icon={enoughCredits ? Check : CreditCard}
            eyebrow={checking ? 'Credit balance' : `${plan} plan`} title={creditTitle} description={creditCopy}
            footer={<>
                {error && <p role="alert" className="mb-3 rounded-lg border border-red-400/10 bg-red-400/5 px-3 py-2.5 text-xs leading-relaxed text-red-200">{error}</p>}
                {enoughCredits ? <button type="button" disabled={pending} onClick={onClose} className={`${linkClass} disabled:opacity-40`}>Back to workspace<ArrowRight size={15} aria-hidden="true" /></button> : <>
                    <div className="flex flex-col gap-2 min-[380px]:flex-row-reverse">
                        <Link href={primaryHref} {...linkProps} onClick={event => { void go(event, primaryHref); }} aria-disabled={pending || checking || undefined} aria-busy={pending} tabIndex={pending || checking ? -1 : undefined}
                            className={`${linkClass} min-[380px]:flex-[1.3] ${pending || checking ? 'pointer-events-none opacity-60' : ''}`}>
                            {pending ? <><Loader2 size={15} className="animate-spin" aria-hidden="true" />{save.current ? 'Saving draft…' : 'Opening plans…'}</> : <>{primaryLabel}<ArrowRight size={15} aria-hidden="true" /></>}
                        </Link>
                        <button type="button" disabled={pending} onClick={onClose} className="inline-flex min-h-11 shrink-0 items-center justify-center rounded-xl border border-white/10 px-4 py-2.5 text-xs font-medium text-white/70 transition-colors hover:border-white/20 hover:bg-white/5 hover:text-white disabled:opacity-40 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-pink-400 min-[380px]:flex-1">Back to workspace</button>
                    </div>
                    <p className="mt-4 text-center text-xs text-white/50">{free ? 'Already know what you need? ' : 'Need more room to create? '}<Link href={alternateHref} {...linkProps} onClick={event => { void go(event, alternateHref); }} aria-disabled={pending || checking || undefined} tabIndex={pending || checking ? -1 : undefined} className={`rounded-sm text-white/75 underline decoration-white/25 underline-offset-4 hover:text-white focus-visible:outline-2 focus-visible:outline-pink-400 ${pending || checking ? 'pointer-events-none opacity-50' : ''}`}>{alternateLabel}</Link></p>
                </>}
                {!enoughCredits && <p className="mt-4 flex items-center justify-center gap-1.5 text-center text-[11px] leading-relaxed text-white/50"><BookmarkCheck size={13} className="shrink-0 text-white/45" aria-hidden="true" />{openInNewTab ? 'Plans open in a new tab. Your draft stays here.' : save.current ? 'We’ll save your draft before you leave.' : 'Your draft stays open until you’re ready.'}</p>}
            </>}>
            <div className="mt-5 overflow-hidden rounded-xl border border-white/10 bg-white/[0.025]">
                <dl aria-live="polite" aria-busy={checking} className="grid grid-cols-2 divide-x divide-white/[0.08] px-1 py-4">
                    <div className="px-4"><dt className="text-xs text-white/55">Available credits</dt><dd className="mt-1.5 text-[28px] font-semibold leading-none tracking-tight tabular-nums text-white">{checking ? '—' : formatCredits(balance)}</dd></div>
                    <div className="px-4"><dt className="text-xs text-white/55">Needed for this action</dt><dd className="mt-1.5 text-[28px] font-semibold leading-none tracking-tight tabular-nums text-white">{cost === undefined ? '—' : formatCredits(cost)}</dd></div>
                </dl>
                {!checking && shortfall > 0 && <p className="border-t border-white/[0.06] bg-pink-400/[0.04] px-5 py-2.5 text-xs text-pink-200/90">{formatCredits(shortfall)} more {shortfall === 1 ? 'credit' : 'credits'} needed to continue</p>}
            </div>
        </PlanDialog>;
    }

    return <PlanDialog open={isOpen} onClose={onClose} closeDisabled={pending} restoreFocus={restoreFocus} icon={expired ? RefreshCw : Layers3} eyebrow={expired ? 'Subscription renewal' : 'A little more creative freedom'} title={referencePreview ? plan === 'Plus' ? 'Room for more inspiration.' : 'Make it your own.' : heading} description={referencePreview ? plan === 'Plus' ? 'Combine up to 3 reference images with Pro.' : 'Turn a reference into a thumbnail with your own style.' : copy} visual={referencePreview ? <ReferenceUpgradePreview /> : undefined}
        footer={<>
            {error && <p role="alert" className="mb-3 rounded-lg bg-red-400/5 px-3 py-2 text-xs leading-relaxed text-red-200">{error}</p>}
            <div className={referencePreview ? 'flex items-center gap-2' : undefined}>
            {ready ? <button type="button" onClick={onClose} className={linkClass}>Back to workspace</button> : <Link href={primaryHref} {...linkProps} onClick={event => { void go(event, primaryHref); }} aria-disabled={pending || undefined} className={`${linkClass} ${pending ? 'pointer-events-none opacity-60' : ''}`}>{pending ? <><Loader2 size={15} className="animate-spin" aria-hidden="true" />{save.current ? 'Saving your project…' : 'Opening plans…'}</> : <>{primaryLabel}<ArrowRight size={15} aria-hidden="true" /></>}</Link>}
            {!ready && <button type="button" disabled={pending} onClick={onClose} className={`${referencePreview ? 'min-h-11 shrink-0 px-4' : 'mt-2 min-h-9 w-full'} rounded-lg text-xs text-white/55 hover:bg-white/[0.03] hover:text-white/80 disabled:opacity-30 focus-visible:outline-2 focus-visible:outline-pink-400`}>{referencePreview ? 'Not now' : expired ? 'Back to workspace' : 'Keep creating'}</button>}
            </div>
            {!referencePreview && <p className="mt-2 text-center text-[11px] leading-relaxed text-white/35">{included ? 'This feature is available with your current plan.' : openInNewTab ? 'Plans open in a new tab so you can keep this draft.' : save.current ? 'Your project is saved before you leave this workspace.' : 'Review prices and billing details before continuing.'}</p>}
        </>}>
        <div className={`${referencePreview ? 'mb-3' : 'mt-5'} flex flex-wrap items-center gap-2 text-[11px]`}>{!referencePreview && <span className="rounded-full border border-white/10 px-2.5 py-1 text-white/50">{checking ? 'Checking your plan…' : `Current plan: ${plan}`}</span>}{info && !expired && <span className="inline-flex items-center gap-1 rounded-full bg-pink-400/10 px-2.5 py-1 font-medium text-pink-300">{included ? <Check size={10} aria-hidden="true" /> : <Lock size={10} aria-hidden="true" />}{included ? 'Available now' : referencePreview ? checking ? 'Checking your plan…' : plan === 'Plus' ? 'Available on Pro' : 'Available on Plus & Pro' : info.plan === 'Plus' ? 'Plus & Pro' : info.plan}</span>}</div>
        {info && !expired && !referencePreview && <ul className="mt-5 grid gap-3">{info.benefits.map(benefit => <li key={benefit} className="flex items-start gap-2.5 text-xs leading-relaxed text-white/70"><Check size={14} className="mt-0.5 shrink-0 text-pink-300" aria-hidden="true" /><span>{benefit}</span></li>)}</ul>}
    </PlanDialog>;
};
