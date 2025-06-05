'use client';

import { useEffect, useState } from 'react';

interface OfferTimerProps {
  expiryDate: string; // ISO format string, e.g., '2025-06-10T23:59:59'
}

const OfferTimer = ({ expiryDate }: OfferTimerProps) => {
  const [timeLeft, setTimeLeft] = useState('');
  const [expired, setExpired] = useState(false);

  useEffect(() => {
    const savedExpiry = localStorage.getItem('offer_expiry');
    const target = savedExpiry ? parseInt(savedExpiry) : new Date(expiryDate).getTime();

    if (!savedExpiry) localStorage.setItem('offer_expiry', target.toString());

    const updateTimer = () => {
      const now = new Date().getTime();
      const distance = target - now;

      if (distance <= 0) {
        setExpired(true);
        setTimeLeft('');
        return;
      }

      const hours = Math.floor((distance % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
      const minutes = Math.floor((distance % (1000 * 60 * 60)) / (1000 * 60));
      const seconds = Math.floor((distance % (1000 * 60)) / 1000);

      setTimeLeft(`${hours}h ${minutes}m ${seconds}s`);
    };

    const interval = setInterval(updateTimer, 1000);
    updateTimer();

    return () => clearInterval(interval);
  }, [expiryDate]);

  if (expired) return null;

  return (
    <div className="mb-8 p-4 bg-yellow-400 text-black rounded-xl text-center font-semibold shadow-md animate-pulse">
          🔥 Limited Time Offer: 50% OFF! Ends in {timeLeft}
        </div>
  );
};

export default OfferTimer;
