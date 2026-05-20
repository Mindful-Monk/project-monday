/**
 * Universal job polling hook.
 * Works for generate, edit, and enhance jobs.
 * Handles persistence (localStorage), timeouts, error tracking, and retry.
 */

import { useState, useRef, useCallback, useEffect } from 'react';
import { checkJobStatus, JobStatusResponse } from '@/lib/api/thumbnailGenerateApi';

const POLL_INTERVAL_MS = 2500;
const POLL_TIMEOUT_MS = 4 * 60 * 1000; // 4 minutes
const MAX_CONSECUTIVE_ERRORS = 5;
const STORAGE_KEY = 'activeJobs'; // localStorage key for persistence

export interface JobError {
    message: string;
    canRetry: boolean;
    variant?: 'error' | 'warning';
}

export interface JobState {
    jobId: string;
    status: 'polling' | 'completed' | 'failed';
    error?: JobError;
    result?: JobStatusResponse['image'];
}

interface UseJobPollingProps {
    onCompleted?: (jobId: string, image?: JobStatusResponse['image']) => void;
    onFailed?: (jobId: string, error: string) => void;
}

/**
 * Save active jobs to localStorage for persistence across page refreshes.
 */
function saveActiveJobs(jobs: { jobId: string; aspectRatio?: string; startedAt: number }[]) {
    try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(jobs));
    } catch { /* localStorage may be unavailable */ }
}

function loadActiveJobs(): { jobId: string; aspectRatio?: string; startedAt: number }[] {
    try {
        const raw = localStorage.getItem(STORAGE_KEY);
        if (!raw) return [];
        return JSON.parse(raw);
    } catch {
        return [];
    }
}

function removeActiveJob(jobId: string) {
    try {
        const jobs = loadActiveJobs().filter(j => j.jobId !== jobId);
        if (jobs.length > 0) {
            localStorage.setItem(STORAGE_KEY, JSON.stringify(jobs));
        } else {
            localStorage.removeItem(STORAGE_KEY);
        }
    } catch { /* noop */ }
}

export function useJobPolling({ onCompleted, onFailed }: UseJobPollingProps = {}) {
    const [jobs, setJobs] = useState<Map<string, JobState>>(new Map());
    const abortRefs = useRef<Map<string, boolean>>(new Map());
    const pollStarted = useRef<Set<string>>(new Set());

    /**
     * Internal polling loop for a single job.
     */
    const pollJob = useCallback(async (jobId: string) => {
        const startTime = Date.now();
        let consecutiveErrors = 0;

        while (!abortRefs.current.get(jobId)) {
            // Timeout check
            if (Date.now() - startTime > POLL_TIMEOUT_MS) {
                const timeoutMsg = "Generation is taking longer than expected. Your image may still be processing — check your library in a few minutes.";
                setJobs(prev => {
                    const next = new Map(prev);
                    next.set(jobId, { jobId, status: 'failed', error: { message: timeoutMsg, canRetry: true } });
                    return next;
                });
                removeActiveJob(jobId);
                onFailed?.(jobId, timeoutMsg);
                return;
            }

            await new Promise(r => setTimeout(r, POLL_INTERVAL_MS));
            if (abortRefs.current.get(jobId)) return;

            try {
                const res = await checkJobStatus(jobId);
                consecutiveErrors = 0;

                if (res.status === 'completed') {
                    setJobs(prev => {
                        const next = new Map(prev);
                        next.set(jobId, { jobId, status: 'completed', result: res.image });
                        return next;
                    });
                    removeActiveJob(jobId);
                    onCompleted?.(jobId, res.image);
                    return;
                }

                if (res.status === 'failed') {
                    const errorMsg = res.error || 'Job failed. Please try again.';
                    setJobs(prev => {
                        const next = new Map(prev);
                        next.set(jobId, { jobId, status: 'failed', error: { message: errorMsg, canRetry: true } });
                        return next;
                    });
                    removeActiveJob(jobId);
                    onFailed?.(jobId, errorMsg);
                    return;
                }

                // Still processing/queued — continue
            } catch (err: any) {
                consecutiveErrors++;
                console.error(`Poll error (${consecutiveErrors}/${MAX_CONSECUTIVE_ERRORS}):`, err);

                if (consecutiveErrors >= MAX_CONSECUTIVE_ERRORS) {
                    const errorMsg = "Lost connection while checking generation status. Your image may still be processing — check your library.";
                    setJobs(prev => {
                        const next = new Map(prev);
                        next.set(jobId, { jobId, status: 'failed', error: { message: errorMsg, canRetry: true } });
                        return next;
                    });
                    removeActiveJob(jobId);
                    onFailed?.(jobId, errorMsg);
                    return;
                }
            }
        }
    }, [onCompleted, onFailed]);

    /**
     * Start polling a new job.
     */
    const startPolling = useCallback((jobId: string, aspectRatio?: string) => {
        if (pollStarted.current.has(jobId)) return; // Prevent duplicate polling
        pollStarted.current.add(jobId);

        abortRefs.current.set(jobId, false);
        setJobs(prev => {
            const next = new Map(prev);
            next.set(jobId, { jobId, status: 'polling' });
            return next;
        });

        // Persist to localStorage
        const activeJobs = loadActiveJobs();
        if (!activeJobs.find(j => j.jobId === jobId)) {
            activeJobs.push({ jobId, aspectRatio, startedAt: Date.now() });
            saveActiveJobs(activeJobs);
        }

        pollJob(jobId);
    }, [pollJob]);

    /**
     * Stop polling a job.
     */
    const stopPolling = useCallback((jobId: string) => {
        abortRefs.current.set(jobId, true);
        pollStarted.current.delete(jobId);
    }, []);

    /**
     * Clear a job from state (dismiss error, etc).
     */
    const clearJob = useCallback((jobId: string) => {
        stopPolling(jobId);
        removeActiveJob(jobId);
        setJobs(prev => {
            const next = new Map(prev);
            next.delete(jobId);
            return next;
        });
    }, [stopPolling]);

    /**
     * Resume polling for any persisted jobs on mount.
     */
    useEffect(() => {
        const savedJobs = loadActiveJobs();
        const staleThreshold = Date.now() - POLL_TIMEOUT_MS;

        for (const saved of savedJobs) {
            if (saved.startedAt < staleThreshold) {
                // Job is too old — clean up
                removeActiveJob(saved.jobId);
                continue;
            }
            startPolling(saved.jobId, saved.aspectRatio);
        }
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []);

    /**
     * Cleanup on unmount.
     */
    useEffect(() => {
        return () => {
            abortRefs.current.forEach((_, key) => {
                abortRefs.current.set(key, true);
            });
        };
    }, []);

    // Helper: is any job currently polling?
    const hasActiveJobs = Array.from(jobs.values()).some(j => j.status === 'polling');

    // Helper: get a specific job's state
    const getJob = useCallback((jobId: string) => jobs.get(jobId), [jobs]);

    return {
        jobs,
        hasActiveJobs,
        getJob,
        startPolling,
        stopPolling,
        clearJob,
    };
}
