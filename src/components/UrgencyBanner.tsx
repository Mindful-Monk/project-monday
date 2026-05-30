'use client';

import { useEffect, useState } from 'react';
import { Zap } from 'lucide-react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';

function get24hEnd() {
  const now = new Date();
  const end = new Date(now);
  end.setHours(24, 0, 0, 0); // midnight tonight — resets daily
  return end;
}

function pad(n: number) {
  return String(n).padStart(2, '0');
}

const VARIANTS = {
  inr: {
    href: '/pricing/in',
    badge: '🇮🇳 India Offer',
    badgeClass: 'text-orange-400',
    line1: 'Pay once, no subscription —',
    highlight: '₹999 for 100 credits',
    line2: 'Limited time offer.',
    glowClass: 'via-orange-500/60',
    glowFaintClass: 'via-orange-500/30',
    shimmerClass: 'via-orange-500/[0.04]',
    dotClass: 'bg-orange-400',
    zapClass: 'text-orange-400 fill-orange-400',
    arrowClass: 'text-orange-400/60 group-hover:text-orange-400',
  },
  usd: {
    href: '/pricing',
    badge: 'Limited-time offer:',
    badgeClass: 'text-pink-400',
    line1: 'Get 2 months free — from',
    highlight: '$7/mo',
    line2: 'Switch to yearly.',
    glowClass: 'via-pink-500/60',
    glowFaintClass: 'via-pink-500/30',
    shimmerClass: 'via-pink-500/[0.04]',
    dotClass: 'bg-pink-500',
    zapClass: 'text-pink-400 fill-pink-400',
    arrowClass: 'text-pink-400/60 group-hover:text-pink-400',
  },
};

export default function UrgencyBanner() {
  const [timeLeft, setTimeLeft] = useState({ h: 0, m: 0, s: 0 });
  const pathname = usePathname();
  const isIndia = pathname?.startsWith('/pricing/in');
  const v = isIndia ? VARIANTS.inr : VARIANTS.usd;

  useEffect(() => {
    function tick() {
      const diff = get24hEnd().getTime() - Date.now();
      if (diff <= 0) {
        setTimeLeft({ h: 0, m: 0, s: 0 });
        return;
      }
      setTimeLeft({
        h: Math.floor((diff % 86_400_000) / 3_600_000),
        m: Math.floor((diff % 3_600_000) / 60_000),
        s: Math.floor((diff % 60_000) / 1_000),
      });
    }
    tick();
    const id = setInterval(tick, 1_000);
    return () => clearInterval(id);
  }, []);

  return (
    <Link
      href={v.href}
      className="group w-full bg-gradient-to-r from-[#1a0a10] via-[#1f0813] to-[#0f0a1a] hover:from-[#240d15] hover:via-[#2a0a1a] hover:to-[#150d22] transition-colors duration-300 text-white h-8 md:h-9 flex items-center justify-center gap-2 md:gap-3 px-3 md:px-4 cursor-pointer relative z-[60] overflow-hidden"
    >
      {/* Glow lines */}
      <div className={`absolute bottom-0 left-0 right-0 h-[1px] bg-gradient-to-r from-transparent ${v.glowClass} to-transparent`} />
      <div className={`absolute top-0 left-0 right-0 h-[1px] bg-gradient-to-r from-transparent ${v.glowFaintClass} to-transparent`} />

      {/* Shimmer */}
      <div className={`pointer-events-none absolute inset-0 bg-gradient-to-r from-transparent ${v.shimmerClass} to-transparent -translate-x-full group-hover:translate-x-full transition-transform duration-[1200ms] ease-in-out`} />

      {/* Pulsing dot */}
      <span className="relative flex h-1.5 w-1.5 shrink-0">
        <span className={`animate-ping absolute inline-flex h-full w-full rounded-full ${v.dotClass} opacity-75`} />
        <span className={`relative inline-flex rounded-full h-1.5 w-1.5 ${v.dotClass}`} />
      </span>

      {/* Zap */}
      <Zap className={`w-3 h-3 shrink-0 hidden sm:block ${v.zapClass}`} />

      {/* Copy */}
      <p className="text-[11px] md:text-[12.5px] font-semibold tracking-tight whitespace-nowrap">
        <span className={`font-bold ${v.badgeClass}`}>{v.badge}</span>
        <span className="text-white/80"> {v.line1} </span>
        <span className="text-white font-black">{v.highlight}</span>
        <span className="text-white/40 hidden sm:inline"> · </span>
        <span className="text-zinc-400 font-normal hidden sm:inline">{v.line2}</span>
      </p>

      {/* Countdown tiles */}
      <div className="flex items-center gap-0.5 shrink-0">
        {[
          { v: timeLeft.h, l: 'h' },
          { v: timeLeft.m, l: 'm' },
          { v: timeLeft.s, l: 's' },
        ].map(({ v: val, l }, i) => (
          <div key={l} className="flex items-center gap-0.5">
            {i > 0 && <span className="text-zinc-600 text-[10px] font-bold mx-0.5">:</span>}
            <div className="flex flex-col items-center min-w-[22px] bg-white/[0.06] border border-white/[0.08] rounded px-1 py-0.5">
              <span className="text-[11px] md:text-[12px] font-black text-white tabular-nums leading-none">
                {pad(val)}
              </span>
              <span className="text-[7px] uppercase tracking-widest text-zinc-500 leading-none mt-0.5">{l}</span>
            </div>
          </div>
        ))}
      </div>

      {/* Arrow */}
      <span className={`text-[11px] transition-colors hidden md:inline ${v.arrowClass}`}>→</span>
    </Link>
  );
}
