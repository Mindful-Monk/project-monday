'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';

interface BillingButtonProps {
  className?: string;
  children?: React.ReactNode;
}

export default function BillingButton({ className = '', children = 'Billing' }: BillingButtonProps) {
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const router = useRouter();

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
        // Redirect to Creem.io billing page
        window.open(data.billingUrl, '_blank');
      } else {
        throw new Error('No billing URL received');
      }

    } catch (err: any) {
      console.error('Billing redirect error:', err);
      setError(err.message || 'Something went wrong');

      // Clear error after 5 seconds
      setTimeout(() => setError(null), 5000);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="flex flex-col items-center">
      <button
        onClick={handleBillingClick}
        disabled={isLoading}
        className={`
           transition-all cursor-pointer duration-200 text-blue-600 dark:text-blue-400 text-xs sm:text-sm font-medium group-hover:underline flex-shrink-0
          ${isLoading
            ? 'bg-gray-400 cursor-not-allowed text-gray-600'
            : ' text-white '
          }
          ${className}
        `}
      >
        {isLoading ? (
          <div className="flex items-center space-x-2">
            <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
            <span>Loading...</span>
          </div>
        ) : (
          children
        )}
      </button>

      {error && (
        <div className="mt-2 p-2 bg-red-100 border border-red-300 text-red-700 rounded-md text-sm max-w-xs text-center">
          {error}
        </div>
      )}
    </div>
  );
}