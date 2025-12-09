'use client';

import { motion, AnimatePresence } from 'framer-motion';
import { X, Check, ArrowRight, Wallet, Calendar, ShieldCheck, Loader2 } from 'lucide-react';
import { useState } from 'react';

// --- INTERFACES ---

interface ChargeSummary {
    tax: number;
    total_amount: number; // This is the 2042 value
    currency: string;
    settlement_tax: number;
    settlement_amount: number;
    settlement_currency: string;
    customer_credits: number;
}

// Matches the "immediate_charge" object from your JSON
export interface ImmediateChargeResponse {
    summary: ChargeSummary;
    line_items: any[];
}

// Matches the "new_plan" object from your JSON
export interface NewPlanDetails {
    subscription_id: string;
    recurring_pre_tax_amount: number; // This is 3900
    tax_inclusive: boolean;
    currency: string;
    status: string;
    product_id: string;
    quantity: number;
    subscription_period_interval: string;
    next_billing_date: string;
}

interface SubscriptionUpgradeModalProps {
    isOpen: boolean;
    onClose: () => void;
    onConfirm: () => Promise<void>;
    immediateCharge: ImmediateChargeResponse;
    newPlanDetails: NewPlanDetails;
    planName?: string;
    gradient?: string;
}

const SubscriptionUpgradeModal = ({
    isOpen,
    onClose,
    onConfirm,
    immediateCharge,
    newPlanDetails,
    planName = "Pro Plan",
    gradient = "from-purple-400 to-blue-500" // Default gradient
}: SubscriptionUpgradeModalProps) => {
    const [isConfirming, setIsConfirming] = useState(false);

    const handleConfirm = async () => {
        setIsConfirming(true);
        try {
            await onConfirm();
        } catch (error) {
            console.error("Confirmation failed", error);
        } finally {
            setIsConfirming(false);
        }
    };

    // Helper to format currency (Handles cents conversion automatically)
    const formatMoney = (amount: number, currency: string = 'USD') => {
        if (!currency) currency = 'USD';
        // Your API returns amounts in cents (e.g., 2042 = $20.42), so we divide by 100
        const value = amount / 100;

        try {
            return new Intl.NumberFormat('en-US', {
                style: 'currency',
                currency: currency,
            }).format(value);
        } catch (e) {
            return `$${value.toFixed(2)}`;
        }
    };

    // Helper to format date
    const formatDate = (dateString: string) => {
        if (!dateString) return 'Next billing cycle';
        return new Date(dateString).toLocaleDateString('en-US', {
            year: 'numeric',
            month: 'long',
            day: 'numeric'
        });
    };

    // Extract colors for custom styling based on gradient string
    const accentColorClass = gradient.includes('amber') ? 'text-amber-400' :
        gradient.includes('purple') ? 'text-purple-400' :
            gradient.includes('gray') ? 'text-gray-200' : 'text-blue-400';

    const borderColorClass = gradient.includes('amber') ? 'border-amber-500/20' :
        gradient.includes('purple') ? 'border-purple-500/20' :
            'border-white/10';

    return (
        <AnimatePresence>
            {isOpen && (
                <>
                    {/* Backdrop */}
                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        onClick={onClose}
                        className="fixed inset-0 bg-black/30 backdrop-blur-md z-50 flex items-center justify-center p-4"
                    >
                        {/* Modal Container */}
                        <motion.div
                            initial={{ opacity: 0, scale: 0.95, y: 20 }}
                            animate={{ opacity: 1, scale: 1, y: 0 }}
                            exit={{ opacity: 0, scale: 0.95, y: 20 }}
                            onClick={(e) => e.stopPropagation()}
                            className="w-full max-w-md bg-[#09090b] border border-white/10 rounded-[32px] shadow-2xl overflow-hidden relative"
                        >
                            {/* Ambient Glow */}
                            <div className={`absolute -top-24 -right-24 w-64 h-64 bg-gradient-to-br ${gradient} opacity-20 blur-[80px] rounded-full pointer-events-none`} />

                            <div className="p-8 relative z-10">
                                {/* Header */}
                                <div className="flex justify-between items-start mb-6">
                                    <div>
                                        <h3 className="text-2xl font-bold text-white mb-1">
                                            Switch to <span className={`text-transparent bg-clip-text bg-gradient-to-r ${gradient}`}>{planName}</span>
                                        </h3>
                                        <p className="text-zinc-400 text-sm">Review the prorated charges.</p>
                                    </div>
                                    <button
                                        onClick={onClose}
                                        className="p-2 -mr-2 -mt-2 text-zinc-500 hover:text-white rounded-full hover:bg-white/10 transition-colors"
                                    >
                                        <X className="w-5 h-5" />
                                    </button>
                                </div>

                                {/* Main Card */}
                                <div className={`bg-zinc-900/50 rounded-2xl border ${borderColorClass} p-5 mb-6`}>

                                    {/* Pay Today Section */}
                                    <div className="flex justify-between items-end mb-2">
                                        <div className="flex items-center gap-2 text-zinc-300">
                                            <Wallet className={`w-4 h-4 ${accentColorClass}`} />
                                            <span className="text-sm font-medium">Pay Today</span>
                                        </div>
                                        <div className="text-right">
                                            <p className={`text-3xl font-bold tracking-tight text-transparent bg-clip-text bg-gradient-to-r ${gradient}`}>
                                                {formatMoney(immediateCharge?.summary?.total_amount || 0, immediateCharge?.summary?.currency)}
                                            </p>
                                        </div>
                                    </div>

                                    {/* Original Price */}
                                    {immediateCharge?.summary?.customer_credits > 0 && (
                                        <div className="flex justify-end items-center gap-2 mb-4">
                                            <span className="text-[10px] uppercase tracking-wider text-zinc-500 font-medium">Credit Balance Used</span>
                                            <span className="text-xs text-zinc-400">{formatMoney(immediateCharge.summary.customer_credits, immediateCharge.summary.currency)}</span>
                                        </div>
                                    )}

                                    <div className="h-px w-full bg-white/5 my-4" />

                                    {/* New Plan Rate */}
                                    <div className="flex justify-between items-center text-sm">
                                        <span className="text-zinc-500">New Renewal Rate</span>
                                        <div className="flex items-baseline gap-1">
                                            <span className="text-white font-medium">
                                                {formatMoney(newPlanDetails?.recurring_pre_tax_amount || 0, newPlanDetails?.currency)}
                                            </span>
                                            <span className="text-zinc-500 text-xs text-normal">
                                                /{newPlanDetails?.subscription_period_interval?.toLowerCase() || 'month'}
                                            </span>
                                        </div>
                                    </div>
                                </div>

                                {/* Info Footer */}
                                <div className="space-y-3 mb-8">
                                    <div className="flex items-start gap-3 text-xs text-zinc-500">
                                        <Calendar className="w-3.5 h-3.5 mt-0.5 text-zinc-600" />
                                        <span>Your next billing date will be <span className="text-zinc-300">{formatDate(newPlanDetails?.next_billing_date)}</span>.</span>
                                    </div>
                                    <div className="flex items-center gap-3 text-xs text-zinc-500">
                                        <ShieldCheck className="w-3.5 h-3.5 text-zinc-600" />
                                        <span>Secure prorated upgrade via DodoPayments.</span>
                                    </div>
                                </div>

                                {/* Actions */}
                                <div className="space-y-3">
                                    <button
                                        onClick={handleConfirm}
                                        disabled={isConfirming}
                                        className={`w-full h-12 rounded-xl font-bold text-white transition-all transform active:scale-95 flex items-center justify-center gap-2 shadow-lg disabled:opacity-70 disabled:cursor-not-allowed bg-gradient-to-r ${gradient} hover:opacity-90`}
                                    >
                                        {isConfirming ? (
                                            <>
                                                <Loader2 className="w-4 h-4 animate-spin" />
                                                Processing...
                                            </>
                                        ) : (
                                            <>
                                                Confirm Upgrade <ArrowRight className="w-4 h-4" />
                                            </>
                                        )}
                                    </button>
                                </div>

                            </div>
                        </motion.div>
                    </motion.div>
                </>
            )}
        </AnimatePresence>
    );
};

export default SubscriptionUpgradeModal;