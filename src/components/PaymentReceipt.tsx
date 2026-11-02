'use client';

import React, { useState } from 'react';
import { Receipt, Loader2, AlertCircle, ArrowUpRight } from 'lucide-react';
import axios from 'axios';

const PaymentReceipt = () => {
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [billingLink, setBillingLink] = useState<string | null>(null);

  const handleBillingClick = async () => {
    if (isLoading) return;
    setIsLoading(true);
    setError(null);
    setBillingLink(null);

    try {
      const response = await axios.post(`${process.env.NEXT_PUBLIC_API_URL}/api/billing/redirect`);
      const data = response.data;

      if (!data.success || typeof data.link !== 'string' || new URL(data.link).protocol !== 'https:') {
        throw new Error('The billing portal is unavailable. Please try again.');
      }

      const portal = window.open(data.link, '_blank');
      if (portal) {
        portal.opener = null;
      } else {
        setBillingLink(data.link);
      }
    } catch (err: unknown) {
      const message = axios.isAxiosError(err) ? err.response?.data?.message : undefined;
      setError(typeof message === 'string' ? message : 'We could not open the billing portal. Please try again or contact support.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="p-5 sm:p-6">
      <div className="flex flex-col items-start gap-4 sm:flex-row sm:items-center sm:gap-6">
        <div className="flex min-w-0 flex-1 items-start gap-3">
          <Receipt className="mt-0.5 h-4 w-4 shrink-0 text-zinc-500" aria-hidden="true" />
          <div>
            <h3 className="text-sm font-medium text-zinc-100">Billing portal</h3>
            <p id="billing-description" className="mt-1 text-xs leading-relaxed text-zinc-400">Manage your subscription and payment history in a new tab.</p>
          </div>
        </div>
        <button
          type="button"
          onClick={handleBillingClick}
          disabled={isLoading}
          aria-busy={isLoading}
          aria-describedby="billing-description"
          className="inline-flex min-h-10 shrink-0 cursor-pointer items-center justify-center gap-2 rounded-full border border-white/10 px-4 text-sm font-medium text-zinc-200 transition-colors hover:text-[#FF79B3] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#FF2D87] disabled:cursor-wait disabled:opacity-50"
        >
          {isLoading ? 'Opening...' : error ? 'Try again' : 'Open portal'}
          {isLoading ? <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden="true" /> : <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />}
        </button>
      </div>
      {error && (
        <div role="alert" className="mt-4 flex items-start gap-2 rounded-xl border border-red-400/20 bg-red-400/[0.06] p-3 text-sm text-red-300">
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
          <p>{error}</p>
        </div>
      )}
      {billingLink && (
        <p role="status" className="mt-4 rounded-xl border border-white/10 bg-white/[0.025] p-3 text-sm leading-relaxed text-zinc-300">
          The billing tab did not open.{' '}
          <a href={billingLink} target="_blank" rel="noopener noreferrer" className="rounded-sm font-medium text-[#FF79B3] underline underline-offset-4 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#FF2D87]">
            Open your billing portal<span className="sr-only"> in a new tab</span>
          </a>
        </p>
      )}
    </div>
  );
};

export default PaymentReceipt;
