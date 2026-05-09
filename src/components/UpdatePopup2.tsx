'use client'

import React, { useState, useEffect, useRef } from 'react';
import { X, Zap, Brain, Globe, Palette, Users } from 'lucide-react';
import Link from 'next/link';

const CURRENT_VERSION = '4.0.0';
const STORAGE_KEY = 'neamx_update_v4.0.3';

const features = [
  { icon: Brain, text: 'Thinks through your prompt before generating' },
  { icon: Globe, text: 'Real-time web search during generation' },
  { icon: Palette, text: 'Accurate brand colours & multilingual text (CJK)' },
  { icon: Users, text: 'Consistent faces, outfits & expressions' },
];

const UpdatePopup2 = () => {
  const [isVisible, setIsVisible] = useState(false);
  const popupRef = useRef<HTMLDivElement>(null);

  /* ── Visibility logic ── */
  useEffect(() => {
    try {
      const seen = localStorage.getItem(STORAGE_KEY);
      if (seen) return;
    } catch { }
    const t = setTimeout(() => setIsVisible(true), 900);
    return () => clearTimeout(t);
  }, []);

  /* ── Click-outside ── */
  useEffect(() => {
    if (!isVisible) return;
    const handler = (e: MouseEvent) => {
      if (popupRef.current && !popupRef.current.contains(e.target as Node)) close();
    };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, [isVisible]);

  /* ── Escape key ── */
  useEffect(() => {
    if (!isVisible) return;
    const handler = (e: KeyboardEvent) => { if (e.key === 'Escape') close(); };
    document.addEventListener('keydown', handler);
    return () => document.removeEventListener('keydown', handler);
  }, [isVisible]);

  const close = () => {
    setIsVisible(false);
    try { localStorage.setItem(STORAGE_KEY, '1'); } catch { }
  };

  if (!isVisible) return null;

  return (
    <>
      {/* ── Backdrop ── */}
      <div
        className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm"
        style={{ animation: 'v4FadeIn 0.3s ease-out' }}
      />

      {/* ── Modal wrapper ── */}
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
        <div
          ref={popupRef}
          className="relative flex w-full max-w-[780px] overflow-hidden rounded-2xl shadow-2xl"
          style={{ animation: 'v4SlideUp 0.4s cubic-bezier(0.22,1,0.36,1)' }}
        >

          {/* ════════════════════════════════
              LEFT — text panel
          ════════════════════════════════ */}
          <div className="relative flex flex-col justify-between bg-[#111113] px-8 py-8 w-[45%] shrink-0">

            {/* Close button */}
            <button
              onClick={close}
              aria-label="Close"
              className="absolute top-4 right-4 p-1.5 rounded-full text-white/40 hover:text-white hover:bg-white/10 transition-colors"
            >
              <X size={18} />
            </button>

            <div className="flex flex-col gap-6">
              {/* Badge */}
              <span className="w-fit px-2.5 py-0.5 rounded-full bg-purple-500/20 border border-purple-500/40 text-purple-300 text-xs font-semibold tracking-widest uppercase">
                New
              </span>

              {/* Headline */}
              <div>
                <h2 className="text-[1.75rem] leading-tight font-bold text-white">
                  Introducing<br />
                  <span className="text-transparent bg-clip-text bg-gradient-to-r from-purple-400 to-blue-400">
                    NeamX V4
                  </span>
                </h2>
                <p className="mt-2 text-sm text-white/50 leading-relaxed">
                  The first thumbnail AI that <em>thinks</em> before it creates —
                  reasoning through intent, layout, and visual logic before a single
                  pixel is generated.
                </p>
              </div>

              {/* Feature bullets */}
              <ul className="flex flex-col gap-3">
                {features.map(({ icon: Icon, text }) => (
                  <li key={text} className="flex items-start gap-3">
                    <span className="mt-0.5 flex-shrink-0 w-5 h-5 rounded-full bg-purple-500/20 flex items-center justify-center">
                      <Icon size={11} className="text-purple-400" />
                    </span>
                    <span className="text-sm text-white/70 leading-snug">{text}</span>
                  </li>
                ))}
              </ul>
            </div>

            {/* CTAs */}
            <div className="flex flex-col gap-2 mt-8">
              <Link
                href="/dashboard/thumbnail-generate"
                onClick={close}
                className="w-full py-3 rounded-xl bg-white text-black text-sm font-semibold text-center hover:bg-white/90 transition-colors"
              >
                Try V4 Now
              </Link>
              <button
                onClick={close}
                className="w-full py-3 rounded-xl text-white/50 text-sm hover:text-white/80 transition-colors"
              >
                Maybe later
              </button>
            </div>
          </div>

          {/* ════════════════════════════════
              RIGHT — visual panel
          ════════════════════════════════ */}
          <div className="relative flex-1 bg-gradient-to-br from-purple-900 via-indigo-900 to-[#0d0d1a] overflow-hidden">

            {/* Ambient glow */}
            <div className="absolute inset-0 pointer-events-none">
              <div className="absolute top-1/4 left-1/4 w-64 h-64 rounded-full bg-purple-500/30 blur-[80px]" />
              <div className="absolute bottom-1/4 right-1/4 w-48 h-48 rounded-full bg-blue-500/20 blur-[60px]" />
            </div>

            {/* Full-bleed image */}
            <img
              src="/demoVdo/neamx-v4-popup-image.webp"
              alt="NeamX V4 — AI generated thumbnail example"
              className="absolute inset-0 w-full h-full object-cover z-10"
            />

            {/* Floating pill */}
            {/* <div className="absolute bottom-5 left-1/2 -translate-x-1/2 z-20 flex items-center gap-2 px-4 py-2 rounded-full bg-black/50 border border-white/10 backdrop-blur-md">
              <Zap size={13} className="text-purple-400" />
              <span className="text-xs text-white/70 font-medium">Powered by reasoning AI</span>
            </div> */}
          </div>

        </div>
      </div>

      <style>{`
        @keyframes v4FadeIn {
          from { opacity: 0; }
          to   { opacity: 1; }
        }
        @keyframes v4SlideUp {
          from { opacity: 0; transform: translateY(24px) scale(0.97); }
          to   { opacity: 1; transform: translateY(0)    scale(1);    }
        }
      `}</style>
    </>
  );
};

export default UpdatePopup2;