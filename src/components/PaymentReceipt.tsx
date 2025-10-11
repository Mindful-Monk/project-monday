'use client';

import React, { useState } from 'react';
import { Receipt, Loader2, AlertCircle } from 'lucide-react';

const PaymentReceipt = () => {
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleBillingClick = async () => {
    setIsLoading(true);
    setError(null);

    try {
      const response = await fetch('/api/billing/redirect', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || 'Failed to get billing URL');
      }

      if (data.success && data.billingUrl) {
        window.open(data.billingUrl, '_blank');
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
    <div className="w-full max-w-4xl mx-auto p-4 sm:p-6">
      {error && (
        <div className="mb-4 p-3 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 text-red-700 dark:text-red-400 rounded-lg text-sm flex items-start gap-2 animate-slide-down">
          <AlertCircle className="w-4 h-4 mt-0.5 flex-shrink-0" />
          <span>{error}</span>
        </div>
      )}

      <div className="space-y-3 sm:space-y-4">
        <button
          className={`bg-white w-full dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 p-4 sm:p-6 transition-all duration-200 group ${isLoading
              ? 'opacity-60 cursor-not-allowed'
              : 'cursor-pointer hover:shadow-lg hover:border-blue-500 dark:hover:border-blue-400'
            }`}
          onClick={handleBillingClick}
          disabled={isLoading}
          aria-busy={isLoading}
          aria-label="View payment history"
        >
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 sm:gap-4">
            <div className="flex items-start gap-3 sm:gap-4 flex-1">
              <div className="bg-gradient-to-br from-blue-500 to-purple-600 rounded-lg p-2.5 sm:p-3 flex-shrink-0">
                <Receipt className="w-5 h-5 sm:w-6 sm:h-6 text-white" />
              </div>

              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2 mb-1">
                  <h3 className="font-semibold text-gray-900 dark:text-white text-sm sm:text-base truncate">
                    Payment History
                  </h3>
                </div>

                <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs sm:text-sm text-gray-600 dark:text-gray-400">
                  <span className="flex items-center gap-1">
                    View your invoices and payment history
                  </span>
                </div>
              </div>
            </div>

            <div className="flex items-center justify-between sm:justify-end gap-4 sm:flex-col sm:items-end sm:gap-1">
              <span className={`text-xs sm:text-sm font-medium flex-shrink-0 flex items-center gap-1.5 ${isLoading
                  ? 'text-gray-500 dark:text-gray-400'
                  : 'text-blue-600 dark:text-blue-400 group-hover:underline'
                }`}>
                {isLoading && <Loader2 className="w-4 h-4 animate-spin" />}
                {isLoading ? 'Loading...' : 'View Billing Portal'}
              </span>
            </div>
          </div>
        </button>
      </div>

      <style jsx>{`
        @keyframes slide-down {
          from {
            transform: translateY(-10px);
            opacity: 0;
          }
          to {
            transform: translateY(0);
            opacity: 1;
          }
        }

        .animate-slide-down {
          animation: slide-down 0.3s ease-out;
        }
      `}</style>
    </div>
  );
};

export default PaymentReceipt;