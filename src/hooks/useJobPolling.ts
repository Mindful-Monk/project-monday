import { useCallback, useEffect, useMemo, useRef } from 'react';
import { useJobTracker, useTrackedJobs } from '@/context/JobProvider';
import type { JobState, JobError, JobType } from '@/lib/jobs/tracker';
export type { JobState, JobError } from '@/lib/jobs/tracker';
interface Options {
    type: JobType;
    onCompleted?: (id: string, image?: JobState['result']) => void | Promise<void>;
    onFailed?: (id: string, message: string, details?: JobError) => void;
}
/** A tool subscribes only to jobs it submitted. The provider owns monitoring. */
export function useJobPolling({ type, onCompleted, onFailed }: Options) {
    const { tracker, userId } = useJobTracker();
    const tracked = useTrackedJobs();
    const owned = useRef(new Set<string>()), handled = useRef(new Set<string>()), account = useRef(userId);
    const callbacks = useRef({ onCompleted, onFailed });
    useEffect(() => { callbacks.current = { onCompleted, onFailed }; });
    useEffect(() => {
        if (account.current !== userId) { owned.current.clear(); handled.current.clear(); account.current = userId; }
        for (const job of tracked) {
            if (!owned.current.has(job.jobId) || handled.current.has(job.jobId) || job.type !== type || job.status === 'polling') continue;
            handled.current.add(job.jobId); tracker.acknowledge(job.jobId);
            try {
                if (job.status === 'completed') void Promise.resolve(callbacks.current.onCompleted?.(job.jobId, job.result)).catch(() => console.error('Result is available in your library.'));
                else callbacks.current.onFailed?.(job.jobId, job.error?.message || 'Job failed', job.error);
            } catch { console.error('Could not display job update. Check your library.'); }
        }
    }, [tracked, tracker, type, userId]);
    const startPolling = useCallback((id: string) => { owned.current.add(id); tracker.track(id, type, userId); }, [tracker, type, userId]);
    const stopPolling = useCallback((id: string) => { owned.current.delete(id); }, []);
    const clearJob = useCallback((id: string) => { owned.current.delete(id); handled.current.delete(id); tracker.dismiss(id); }, [tracker]);
    const jobs = useMemo(() => new Map(tracked.filter(job => owned.current.has(job.jobId) && job.type === type).map(job => [job.jobId, job])), [tracked, type]);
    const getJob = useCallback((id: string) => jobs.get(id), [jobs]);
    return { jobs, getJob, startPolling, stopPolling, clearJob, hasActiveJobs: [...jobs.values()].some(job => job.status === 'polling') };
}
