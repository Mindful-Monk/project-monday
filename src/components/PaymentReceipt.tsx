'use client';

import React, { useState } from 'react';
import { Receipt, Loader2, AlertCircle, ArrowUpRight } from 'lucide-react';
import axios from 'axios';

const PaymentReceipt = () => {
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleBillingClick = async () => {
    setIsLoading(true);
    setError(null);

    try {
      const response = await axios.post(`${process.env.NEXT_PUBLIC_API_URL}/api/billing/redirect`);
      const data = response.data;

      if (data.success && data.link) {
        window.open(data.link, '_blank');
      } else {
        throw new Error('No billing URL received');
      }
    } catch (err: any) {
      console.error('Billing redirect error:', err);
      setError(err.message || 'Something went wrong');
      setTimeout(() => setError(null), 5000);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="p-4 sm:p-5">
      {error && (
        <div className="mb-3 p-3 bg-red-500/10 border border-red-500/20 text-red-400 rounded-xl text-xs flex items-start gap-2">
          <AlertCircle className="w-3.5 h-3.5 mt-0.5 flex-shrink-0" />
          <span>{error}</span>
        </div>
      )}

      <button
        onClick={handleBillingClick}
        disabled={isLoading}
        aria-busy={isLoading}
        aria-label="Manage Subscriptions"
        className={`w-full flex items-center gap-4 group text-left transition-all duration-200 ${isLoading ? 'opacity-50 cursor-not-allowed' : 'cursor-pointer'}`}
      >
        {/* Icon */}
        <div className="p-2.5 bg-[#FF2D87]/10 border border-[#FF2D87]/15 rounded-xl flex-shrink-0 group-hover:bg-[#FF2D87]/20 transition-colors duration-200">
          <Receipt className="w-5 h-5 text-[#FF2D87]" />
        </div>

        {/* Text */}
        <div className="flex-1 min-w-0">
          <p className="text-sm font-semibold text-white mb-0.5">Manage Subscriptions</p>
          <p className="text-xs text-white/35">View subscriptions and payment history</p>
        </div>

        {/* Action */}
        <div className="flex-shrink-0 flex items-center gap-1.5 text-[#FF2D87]/60 group-hover:text-[#FF2D87] transition-colors duration-200">
          {isLoading
            ? <Loader2 className="w-4 h-4 animate-spin" />
            : <ArrowUpRight className="w-4 h-4" />
          }
        </div>
      </button>
    </div>
  );
};

export default PaymentReceipt;