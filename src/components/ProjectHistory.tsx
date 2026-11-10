'use client';
import { useCallback, useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { usePathname, useSearchParams } from 'next/navigation';
import { useSession } from 'next-auth/react';
import { ChevronDown, FolderClock } from 'lucide-react';
import LoadingSkeleton from './LoadingSkeleton';
import { useProjectNavigation } from '@/context/ProjectNavigationContext';
import { useToast } from '@/context/ToastContext';
import { useTrackedJobs } from '@/context/JobProvider';
import { projectRequest, type ProjectSummary } from '@/lib/api/projects';
import styles from './Sidebar.module.css';

interface History { account?: string; rows: ProjectSummary[]; cursor: string | null; loaded: boolean; }
// Only project titles for the current account; never prompts, photos or recipes.
let cachedHistory: History | null = null;

export default function ProjectHistory({ collapsed, onNavigate }: { collapsed: boolean; onNavigate: () => void }) {
    const { data: session, status } = useSession();
    const account = session?.user?.id;
    const [history, setHistory] = useState<History>(() => cachedHistory && cachedHistory.account === account ? cachedHistory : { rows: [], cursor: null, loaded: false });
    const current = useRef(history); current.current = history;
    const [loading, setLoading] = useState(!history.loaded);
    const [loadingMore, setLoadingMore] = useState(false);
    const [error, setError] = useState(false);
    const [expanded, setExpanded] = useState(true);
    const busy = useRef(false);
    const request = useRef<AbortController | null>(null);
    const refreshTimer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
    const refreshQueued = useRef(false);
    const { navigate, navigating } = useProjectNavigation();
    const toast = useToast();
    const searchParams = useSearchParams();
    const pathname = usePathname();
    const active = ['/thumbnail', '/image'].includes(pathname) ? searchParams.get('project') : null;
    const rows = history.account === account ? history.rows : [];
    const jobs = useTrackedJobs();
    const terminal = jobs.filter(job => job.status === 'completed' || job.status === 'failed').map(job => `${job.jobId}:${job.status}`).join('|');
    const load = useCallback(async (cursor?: string): Promise<void> => {
        if (!account) { cachedHistory = null; setLoading(false); return; }
        if (busy.current) { if (!cursor) refreshQueued.current = true; return; }
        if (cachedHistory && cachedHistory.account !== account) cachedHistory = null;
        const controller = new AbortController(); request.current = controller;
        busy.current = true;
        if (cursor) setLoadingMore(true);
        else if (!current.current.loaded || current.current.account !== account) setLoading(true);
        try {
            const response = await projectRequest<{ projects: ProjectSummary[]; nextCursor: string | null }>(`/api/projects${cursor ? `?before=${encodeURIComponent(cursor)}` : ''}`, { signal: controller.signal });
            if (controller.signal.aborted) return;
            const previous = current.current;
            const sameAccount = previous.account === account;
            let rows = response.projects;
            let nextCursor = response.nextCursor;
            if (cursor && sameAccount) rows = [...previous.rows, ...rows.filter(row => !previous.rows.some(item => item.id === row.id))];
            else if (sameAccount && previous.rows.length > 20) {
                // Keep already loaded older pages and their scroll position during a quiet refresh.
                rows = [...rows, ...previous.rows.filter(row => !rows.some(item => item.id === row.id))];
                nextCursor = previous.cursor;
            }
            const next = { account, rows, cursor: nextCursor, loaded: true };
            cachedHistory = next; current.current = next; setHistory(next); setError(false);
        } catch (error) { if (!controller.signal.aborted) setError(true); }
        finally {
            if (!controller.signal.aborted) {
                busy.current = false; setLoading(false); setLoadingMore(false);
                if (refreshQueued.current) {
                    refreshQueued.current = false;
                    clearTimeout(refreshTimer.current);
                    refreshTimer.current = setTimeout(() => void load(), 400);
                }
            }
        }
    }, [account]);
    const refresh = useCallback(() => {
        clearTimeout(refreshTimer.current);
        refreshTimer.current = setTimeout(() => void load(), 400);
    }, [load]);
    useEffect(() => {
        void load();
        window.addEventListener('thumbnail-projects-changed', refresh);
        return () => { request.current?.abort(); clearTimeout(refreshTimer.current); busy.current = false; refreshQueued.current = false; window.removeEventListener('thumbnail-projects-changed', refresh); };
    }, [load, refresh]);
    const lastTerminal = useRef(terminal);
    useEffect(() => {
        if (lastTerminal.current !== terminal) { lastTerminal.current = terminal; refresh(); }
    }, [terminal, refresh]);
    async function go(url: string) { try { await navigate(url); onNavigate(); } catch (error) { toast.showError(error instanceof Error ? error.message : 'Your changes could not be saved. Please try again.'); } }
    if (!account) return status === 'loading' ? <LoadingSkeleton variant="projects" collapsed={collapsed} label="Loading projects…" /> : null;
    return <section aria-label="Project history" className={styles.history}>
        {collapsed ? <button type="button" title="Project history" aria-label="Open most recent project" disabled={navigating || !rows.length} onClick={() => rows[0] && void go(`/${rows[0].kind || 'thumbnail'}?project=${rows[0].id}`)} className={styles.navLink}><FolderClock aria-hidden="true" /></button> : <>
            <button type="button" aria-expanded={expanded} onClick={() => setExpanded(value => !value)} className={styles.historyHeading}>Projects<ChevronDown aria-hidden="true" /></button>
            {expanded && <div className={styles.historyList}>
                {rows.map(project => <Link key={project.id} href={`/${project.kind || 'thumbnail'}?project=${project.id}`} aria-current={active === project.id ? 'page' : undefined} aria-disabled={navigating || undefined} title={project.title} onClick={event => { if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return; event.preventDefault(); if (!navigating && active !== project.id) void go(`/${project.kind || 'thumbnail'}?project=${project.id}`); }} className={styles.historyRow}>{project.title}</Link>)}
                {(loading || history.account !== account) && !rows.length && !error && <LoadingSkeleton variant="projects" label="Loading projects…" />}
                {error && <button type="button" onClick={() => void load()} className={styles.historyMore}>Couldn’t load projects. Retry</button>}
                {!loading && !error && history.account === account && !rows.length && <p className={styles.historyEmpty}>Your projects will appear here after you start creating.</p>}
                {history.account === account && history.cursor && <button type="button" disabled={loadingMore} onClick={() => void load(history.cursor!)} className={styles.historyMore}>{loadingMore ? 'Loading…' : 'Show more'}</button>}
            </div>}
        </>}
    </section>;
}
