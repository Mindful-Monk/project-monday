'use client';
import { useEffect, useRef, useState } from 'react';
import { ArrowRight, Calendar, Loader2, Wallet } from 'lucide-react';
import PlanDialog from './PlanDialog';

interface ChargeSummary {
    tax: number; total_amount: number; currency: string;
    settlement_tax: number; settlement_amount: number; settlement_currency: string; customer_credits: number;
}
export interface ImmediateChargeResponse { summary: ChargeSummary; line_items: any[]; }
export interface NewPlanDetails {
    subscription_id: string; recurring_pre_tax_amount: number; tax_inclusive: boolean; currency: string;
    status: string; product_id: string; quantity: number; subscription_period_interval: string; next_billing_date: string;
}
interface Props {
    isOpen: boolean; onClose: () => void; onConfirm: () => Promise<void>;
    immediateCharge: ImmediateChargeResponse; newPlanDetails: NewPlanDetails; planName?: string; gradient?: string;
}
const money = (amount: number, currency: string) => {
    try { return new Intl.NumberFormat('en-US', { style: 'currency', currency }).format(amount / 100); }
    catch { return `${currency || ''} ${(amount / 100).toFixed(2)}`.trim(); }
};
const billingDate = (value: string) => {
    const date = new Date(value);
    return Number.isNaN(date.getTime()) ? 'Shown in your billing details' : date.toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' });
};

export default function SubscriptionUpgradeModal({ isOpen, onClose, onConfirm, immediateCharge, newPlanDetails, planName = 'Pro Plan' }: Props) {
    const [confirming, setConfirming] = useState(false), [error, setError] = useState('');
    const inFlight = useRef(false);
    useEffect(() => { if (isOpen) setError(''); }, [isOpen]);
    const summary = immediateCharge?.summary;
    const validQuote = Boolean(summary && typeof summary.total_amount === 'number' && Number.isFinite(summary.total_amount) && summary.total_amount >= 0 && summary.currency && typeof newPlanDetails?.recurring_pre_tax_amount === 'number' && Number.isFinite(newPlanDetails.recurring_pre_tax_amount) && newPlanDetails.recurring_pre_tax_amount >= 0 && newPlanDetails.currency && newPlanDetails.product_id);
    const dueToday = validQuote ? money(summary.total_amount, summary.currency) : '—';
    const confirm = async () => {
        if (!validQuote || inFlight.current) return;
        inFlight.current = true; setConfirming(true); setError('');
        try { await onConfirm(); }
        catch (err) { setError(err instanceof Error ? err.message : 'Couldn’t update your plan. Please try again.'); }
        finally { inFlight.current = false; setConfirming(false); }
    };
    return <PlanDialog open={isOpen} onClose={onClose} closeDisabled={confirming} icon={Wallet} eyebrow="Review your plan change" title={`Switch to ${planName}`} description="Review the charge and renewal details before confirming."
        footer={<>
            {error && <p role="alert" className="mb-3 rounded-lg bg-red-400/5 px-3 py-2 text-xs leading-relaxed text-red-200">{error}</p>}
            <button type="button" onClick={() => { void confirm(); }} disabled={confirming || !validQuote} className="inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-xl bg-[#ff2d87] px-4 py-2.5 text-sm font-semibold text-white hover:bg-[#f74b98] disabled:cursor-default disabled:opacity-40 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-pink-400">{confirming ? <><Loader2 size={15} className="animate-spin" aria-hidden="true" />Confirming upgrade…</> : <>Confirm upgrade · {dueToday}<ArrowRight size={15} aria-hidden="true" /></>}</button>
            <button type="button" disabled={confirming} onClick={onClose} className="mt-2 min-h-10 w-full rounded-lg text-xs font-medium text-white/55 hover:bg-white/5 hover:text-white disabled:opacity-30 focus-visible:outline-2 focus-visible:outline-pink-400">Keep current plan</button>
        </>}>
        {validQuote ? <div className="mt-5 grid gap-3">
            <div className="rounded-xl border border-white/10 bg-white/[0.025] p-4"><div className="flex items-center justify-between gap-3"><span className="text-sm text-white/65">Due today</span><strong className="text-2xl font-semibold tabular-nums tracking-tight">{dueToday}</strong></div>
                <p className="mt-2 text-xs leading-relaxed text-white/40">Prorated amount for switching your current plan.</p>
                {summary.tax > 0 && <div className="mt-3 flex justify-between gap-3 text-xs text-white/50"><span>Tax included in today’s total</span><span className="tabular-nums">{money(summary.tax, summary.currency)}</span></div>}
                {summary.customer_credits > 0 && <div className="mt-2 flex justify-between gap-3 text-xs text-white/50"><span>Billing balance applied</span><span className="tabular-nums">{money(summary.customer_credits, summary.currency)}</span></div>}
            </div>
            <div className="rounded-xl border border-white/[0.07] p-4"><div className="flex items-start justify-between gap-3"><span className="text-xs text-white/50">Renewal amount</span><div className="text-right"><strong className="text-sm font-medium tabular-nums">{money(newPlanDetails.recurring_pre_tax_amount, newPlanDetails.currency)}</strong><span className="ml-1 text-xs text-white/40">/{newPlanDetails.subscription_period_interval?.toLowerCase() || 'billing cycle'}</span><p className="mt-1 text-[11px] text-white/40">Before applicable tax</p></div></div>
                <div className="mt-4 flex items-start gap-2 border-t border-white/[0.06] pt-3 text-xs text-white/50"><Calendar size={14} className="mt-0.5 shrink-0" aria-hidden="true" /><span>Next billing date: <span className="text-white/75">{billingDate(newPlanDetails.next_billing_date)}</span></span></div>
            </div>
        </div> : <p role="alert" className="mt-5 rounded-xl border border-amber-400/15 bg-amber-400/5 p-4 text-xs leading-relaxed text-amber-200">The upgrade quote is incomplete. Close this dialog and choose the plan again to refresh the billing details.</p>}
    </PlanDialog>;
}
