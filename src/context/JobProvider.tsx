'use client';
import { createContext, useContext, useEffect, useMemo, useState, useSyncExternalStore } from 'react';
import { useSession } from 'next-auth/react';
import { EMPTY_JOBS, JobTracker, type JobResponse } from '@/lib/jobs/tracker';
const Context = createContext<{ tracker: JobTracker; userId: string | null } | null>(null);
export function JobProvider({ children }: { children: React.ReactNode }) {
    const { data: session } = useSession();
    const userId = session?.user?.id ?? null;
    const [tracker] = useState(() => new JobTracker({
        storage: () => window.localStorage, hidden: () => document.hidden,
        check: async (id, signal) => {
            const request = new AbortController();
            const abort = () => request.abort();
            signal.addEventListener('abort', abort, { once: true });
            const timeout = setTimeout(abort, 15000);
            try {
                const response = await fetch(`/api/jobs/${encodeURIComponent(id)}`, { signal: request.signal, credentials: 'same-origin', cache: 'no-store' });
                if (!response.ok) throw Object.assign(new Error('Status request failed'), { status: response.status });
                return await response.json() as JobResponse;
            } finally { clearTimeout(timeout); signal.removeEventListener('abort', abort); }
        },
    }));
    useEffect(() => {
        tracker.connect(userId);
        const refresh = () => { if (!document.hidden) tracker.refresh(); };
        document.addEventListener('visibilitychange', refresh); window.addEventListener('online', refresh);
        return () => { document.removeEventListener('visibilitychange', refresh); window.removeEventListener('online', refresh); tracker.disconnect(); };
    }, [tracker, userId]);
    const value = useMemo(() => ({ tracker, userId }), [tracker, userId]);
    return <Context.Provider value={value}>{children}</Context.Provider>;
}
export function useJobTracker() {
    const value = useContext(Context);
    if (!value) throw new Error('Job hooks require JobProvider');
    return value;
}
export function useTrackedJobs() {
    const { tracker, userId } = useJobTracker();
    const jobs = useSyncExternalStore(tracker.subscribe, tracker.getSnapshot, () => EMPTY_JOBS);
    return userId && tracker.getUserId() === userId ? jobs : EMPTY_JOBS;
}
