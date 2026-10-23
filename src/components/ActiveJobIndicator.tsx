"use client";

import React, { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Loader2 } from 'lucide-react';
import Link from 'next/link';

const STORAGE_KEY = 'activeJobs';
const CHECK_INTERVAL = 2000;
const MAX_JOB_AGE_MS = 3 * 60 * 1000; // 5 minutes

/**
 * Floating indicator that shows when there are active generation jobs.
 * Reads from the same localStorage key used by useJobPolling.
 * Mounted in the root layout so it's visible on every page.
 */
export default function ActiveJobIndicator() {
    const [activeCount, setActiveCount] = useState(0);

    useEffect(() => {
        const checkJobs = () => {
            try {
                const raw = localStorage.getItem(STORAGE_KEY);
                if (!raw) {
                    setActiveCount(0);
                    return;
                }
                const jobs = JSON.parse(raw);
                // Filter out stale jobs (older than 5 minutes)
                const fresh = Array.isArray(jobs)
                    ? jobs.filter(
                        (j: { startedAt: number }) => Date.now() - j.startedAt < MAX_JOB_AGE_MS
                    )
                    : [];
                setActiveCount(fresh.length);
            } catch {
                setActiveCount(0);
            }
        };

        checkJobs();
        const interval = setInterval(checkJobs, CHECK_INTERVAL);
        return () => clearInterval(interval);
    }, []);

    return (
        <AnimatePresence>
            {activeCount > 0 && (
                <motion.div
                    initial={{ opacity: 0, y: 20, scale: 0.9 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, y: 20, scale: 0.9 }}
                    transition={{ duration: 0.3, ease: 'easeOut' }}
                    className="fixed bottom-6 right-20 z-[100]"
                >
                    <Link href="/thumbnail">
                        <div className="
                            flex items-center gap-2.5 px-4 py-2.5
                            bg-[#1a1a1a]/95 backdrop-blur-xl
                            border border-[#FF2D87]/30
                            rounded-full shadow-lg shadow-[#FF2D87]/10
                            cursor-pointer
                            hover:border-[#FF2D87]/50 hover:shadow-[#FF2D87]/20
                            transition-all duration-300
                            group
                        ">
                            {/* Pulsing dot */}
                            <div className="relative flex items-center justify-center">
                                <span className="absolute w-2.5 h-2.5 rounded-full bg-[#FF2D87]/40 animate-ping" />
                                <span className="relative w-2 h-2 rounded-full bg-[#FF2D87]" />
                            </div>

                            {/* Icon */}
                            <Loader2 className="w-3.5 h-3.5 text-[#FF2D87] animate-spin" />

                            {/* Text */}
                            <span className="text-xs font-medium text-white/80 group-hover:text-white transition-colors">
                                {activeCount === 1 ? 'Generating...' : `${activeCount} jobs running...`}
                            </span>

                            {/* Badge count */}
                            {activeCount > 1 && (
                                <span className="flex items-center justify-center w-5 h-5 rounded-full bg-[#FF2D87]/20 text-[10px] font-bold text-[#FF2D87]">
                                    {activeCount}
                                </span>
                            )}
                        </div>
                    </Link>
                </motion.div>
            )}
        </AnimatePresence>
    );
}
