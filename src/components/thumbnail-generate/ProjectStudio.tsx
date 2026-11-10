'use client';
import { Suspense, useCallback, useEffect, useRef, useState } from 'react';
import { useSearchParams, useRouter } from 'next/navigation';
import { useSession } from 'next-auth/react';
import { Loader2 } from 'lucide-react';
import Sidebar from '@/components/Sidebar';
import DynamicBackground from '@/components/DynamicBackground';
import Workspace from '@/components/thumbnail-generate/ThumbnailWorkspace';
import ImageWorkspaceSkeleton from '@/components/thumbnail-generate/ImageWorkspaceSkeleton';
import { projectRequest, type ProjectPage } from '@/lib/api/projects';
import { useProjectNavigation } from '@/context/ProjectNavigationContext';
import { useToast } from '@/context/ToastContext';
function loadingInput(kind: 'thumbnail' | 'image', existingProject = false) {
    if (kind === 'image') return <ImageWorkspaceSkeleton existingProject={existingProject} />;
    const bar = 'rounded-md bg-white/[0.06]';
    return <div className="relative mx-auto w-full max-w-[820px] px-4 pb-20 pt-12 sm:px-8 md:pt-20">
        <div aria-hidden="true">
            <div className="mb-8 flex justify-center md:mb-12">
                <div className={`${bar} h-8 w-72 max-w-[85%] md:h-12 md:w-96`} />
            </div>
            <div className="relative overflow-hidden rounded-[22px] border border-white/[0.08] bg-[#121214]/95 shadow-[0_25px_50px_-12px_rgb(0_0_0_/_0.8)]">
                <div className="flex items-center justify-between gap-4 px-4 pt-4 sm:px-5">
                    <div className="flex items-center gap-3">
                        <div className={`${bar} h-8 w-24 rounded-full`} />
                        <div className={`${bar} h-4 w-12`} />
                    </div>
                    <div className={`${bar} h-7 w-20 rounded-lg sm:w-28`} />
                </div>
                <div className="grid min-h-[108px] content-start gap-3 px-4 pt-6 sm:px-5">
                    <div className={`${bar} h-4 w-3/4 sm:w-3/5`} />
                    <div className={`${bar} h-3 w-1/2 sm:w-2/5`} />
                </div>
                <div className="flex flex-wrap items-center justify-between gap-4 px-4 pb-4 sm:px-5">
                    <div className="flex flex-wrap gap-2">
                        {[56, 60, 84, 72].map((width, index) => <div key={width} className={`${bar} h-8 rounded-full ${index === 3 ? 'hidden sm:block' : ''}`} style={{ width }} />)}
                    </div>
                    <div className="h-9 w-9 shrink-0 rounded-xl border border-pink-400/10 bg-pink-400/10" />
                </div>
                <div className="pointer-events-none absolute inset-0 motion-safe:animate-[shimmer_2.4s_linear_infinite]" style={{ backgroundImage: 'linear-gradient(110deg, transparent 35%, rgba(255,255,255,0.035) 50%, transparent 65%)', backgroundSize: '200% 100%' }} />
            </div>
        </div>
        <p role="status" className="mt-5 flex items-center justify-center gap-2 text-xs text-white/40"><Loader2 size={13} className="shrink-0 motion-safe:animate-spin" aria-hidden="true" />Getting your workspace ready…</p>
    </div>;
}

function ProjectWorkspaceLoader({ kind }: { kind: 'thumbnail' | 'image' }) {
    const router = useRouter();
    const params = useSearchParams();
    const id = params.get('project');
    const newKey = params.get('new') || '';
    const active = useRef<{ id: string | null; newKey: string } | null>(null);
    const [view, setView] = useState<{ key: string; initial?: ProjectPage }>();
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(true);
    const [retry, setRetry] = useState(0);
    useEffect(() => {
        if (active.current?.id === id && active.current.newKey === newKey) return;
        const controller = new AbortController();
        setLoading(true); setError('');
        if (!id) {
            active.current = { id: null, newKey }; setView({ key: crypto.randomUUID() }); setLoading(false);
        } else {
            void projectRequest<ProjectPage>(`/api/projects/${encodeURIComponent(id)}`, { signal: controller.signal }).then(initial => {
                if (controller.signal.aborted) return;
                if ((initial.project.kind || 'thumbnail') !== kind) { router.replace(`/${initial.project.kind || 'thumbnail'}?project=${id}`); return; }
                active.current = { id, newKey }; setView({ key: id, initial }); setLoading(false);
            }).catch(error => { if (!controller.signal.aborted) { setError(error.message); setLoading(false); } });
        }
        return () => controller.abort();
    }, [id, newKey, retry, kind, router]);
    const onCreated = useCallback((projectId: string) => {
        active.current = { id: projectId, newKey: '' };
        // Persisting the first project changes its URL, not its mounted workspace.
        window.history.replaceState(null, '', `/${kind}?project=${projectId}`);
    }, [kind]);
    if (error) return <div className="mx-auto max-w-[820px] px-8 py-20 text-center text-sm text-white/50"><p role="alert">{error}</p><button type="button" className="mt-4 text-white/80" onClick={() => setRetry(value => value + 1)}>Try again</button></div>;
    if (loading || !view) return loadingInput(kind, Boolean(id));
    return <Workspace kind={kind} key={view.key} initial={view.initial} onCreated={onCreated} />;
}
export default function ProjectStudio({ kind = 'thumbnail' }: { kind?: 'thumbnail' | 'image' }) {
    const { navigate, navigating } = useProjectNavigation();
    const toast = useToast();
    const { data: session, status } = useSession();
    const accountId = session?.user?.id;
    // A credit balance refresh also reports "loading" while retaining this session.
    // Only the initial session lookup should hide the workspace.
    return <div className="relative min-h-screen w-full overflow-x-hidden bg-[#08080A] text-sm text-white">
        <DynamicBackground />
        <Sidebar newAction={kind === 'image' ? { label: 'New Image', disabled: navigating, onClick: () => { void navigate(`/image?new=${crypto.randomUUID()}`).catch(error => toast.showError(error.message)); } } : undefined}>
            <Suspense fallback={loadingInput(kind)}>{status === 'loading' && !accountId ? loadingInput(kind) : <ProjectWorkspaceLoader kind={kind} key={accountId || 'anonymous'} />}</Suspense>
        </Sidebar>
    </div>;
}
