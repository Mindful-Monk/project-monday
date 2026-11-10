'use client';
import { useCallback, useEffect, useRef, useState } from 'react';
import { useProjectNavigation } from '@/context/ProjectNavigationContext';
import { useJobTracker, useTrackedJobs } from '@/context/JobProvider';
import { projectDraftKey, projectImageUploader, projectRequest, jsonRequest, projectsChanged, type ProjectDraft, type ProjectPage, type SavedProjectEntry } from '@/lib/api/projects';
import type { FormData } from '@/lib/api/thumbnailGenerateApi';
import { snapshotGenerationDraft, cleanVideoTitle } from '@/lib/thumbnailWorkspace';
import type { EditDocument } from '@/lib/editDocument';
import { DEFAULT_IMAGE_MODEL_ID, getImageModel } from '@/lib/imageModels';

export function useProjectWorkspace({ initial, draft, onCreated, onEntries, onError, kind = 'thumbnail' }: {
    initial?: ProjectPage; draft: ProjectDraft; onCreated: (id: string) => void;
    onEntries: (entries: SavedProjectEntry[]) => void; onError: (message: string) => void;
    kind?: 'thumbnail' | 'image';
}) {
    const id = useRef(initial?.project.id);
    const clientId = useRef<string | null>(null);
    if (!clientId.current) clientId.current = crypto.randomUUID();
    const creating = useRef<Promise<string> | null>(null);
    const revision = useRef(initial?.project.draftRevision || 0);
    const latest = useRef({ draft, onCreated, onEntries, onError }); latest.current = { draft, onCreated, onEntries, onError };
    const controller = useRef(new AbortController());
    const uploader = useRef<ReturnType<typeof projectImageUploader> | null>(null);
    const queue = useRef<Promise<unknown>>(Promise.resolve());
    const refreshing = useRef<Promise<void> | null>(null);
    const refreshAgain = useRef(false);
    const pendingSave = useRef<{ saveId: string; signature: string; draft: ProjectDraft; revision: number } | null>(null);
    const draftKey = useRef(projectDraftKey());
    const saved = useRef<string | undefined>(undefined);
    if (saved.current === undefined) saved.current = initial?.project.draft ? draftKey.current(initial.project.draft) : '';
    const [saveState, setSaveState] = useState<'saved' | 'saving' | 'error'>('saved');
    const [entries, setEntries] = useState<SavedProjectEntry[]>(initial?.entries || []);
    const [nextCursor, setNextCursor] = useState<number | null>(initial?.nextCursor ?? null);
    const [loadingEarlier, setLoadingEarlier] = useState(false);
    const { save: registeredSave } = useProjectNavigation();
    const { tracker, userId } = useJobTracker();
    const jobs = useTrackedJobs();
    const alive = useRef(true);
    useEffect(() => {
        alive.current = true;
        // Strict Mode may recreate effects without recreating refs.
        if (controller.current.signal.aborted) controller.current = new AbortController();
        return () => { alive.current = false; controller.current.abort(); };
    }, []);

    const ensureId = useCallback(async () => {
        if (id.current) return id.current;
        if (creating.current) return creating.current;
        const signal = controller.current.signal;
        const operation = (async () => {
            const created = await projectRequest<{ id: string; draftRevision?: number }>('/api/projects', { ...jsonRequest({ title: cleanVideoTitle(latest.current.draft.generate.videoTitle || latest.current.draft.edit.prompt), clientId: clientId.current, kind }), signal });
            signal.throwIfAborted();
            id.current = created.id; revision.current = created.draftRevision || 0;
            uploader.current = projectImageUploader(created.id, signal, userId || undefined);
            latest.current.onCreated(created.id); projectsChanged();
            return created.id;
        })();
        creating.current = operation;
        try { return await operation; } finally { if (creating.current === operation) creating.current = null; }
    }, [kind]);
    const uploadGeneration = useCallback(async (values: FormData) => {
        const projectId = await ensureId();
        uploader.current ||= projectImageUploader(projectId, controller.current.signal, userId || undefined);
        const copy = snapshotGenerationDraft(values);
        // Bound upload concurrency; avoid retaining multiple encoded copies of every image.
        for (const field of ['faceImages', 'styleImages', 'referenceImages'] as const) {
            if (copy[field]) {
                const urls: string[] = [];
                for (const image of copy[field]!) urls.push(await uploader.current(image));
                copy[field] = urls;
            }
        }
        return copy;
    }, [ensureId]);
    const persistDraft = useCallback(async () => {
        const pending = pendingSave.current;
        if (!pending || !id.current) return;
        const response = await projectRequest<{ draftRevision: number }>(`/api/projects/${id.current}`, { ...jsonRequest({ draft: pending.draft, revision: pending.revision, saveId: pending.saveId }, 'PATCH'), signal: controller.current.signal });
        revision.current = response.draftRevision; saved.current = pending.signature; pendingSave.current = null;
        projectsChanged();
    }, []);
    const save = useCallback(async (draftOverride?: ProjectDraft) => {
        const operation = async () => {
            try {
                // Retry the same write first if its acknowledgement was lost, then save newer input.
                if (pendingSave.current) { setSaveState('saving'); await persistDraft(); }
                const current = draftOverride || latest.current.draft;
                const snapshot = { ...current, generate: snapshotGenerationDraft(current.generate), edit: { ...current.edit, images: [...current.edit.images] } } as ProjectDraft;
                const signature = draftKey.current(snapshot);
                if (signature === saved.current) { if (alive.current) setSaveState('saved'); return; }
                const values = snapshot.generate;
                const defaultInputMode = kind === 'image' ? 'prompt' : 'videoTitle';
                const hasContent = values.videoTitle.trim() || snapshot.edit.prompt.trim() || snapshot.edit.images.length || values.faceImages?.length || values.referenceImages?.length || values.style || values.customInstructions || values.textOnThumbnail || (values.inputMode && values.inputMode !== defaultInputMode) || (values.includePerson && values.includePerson !== 'auto') || (values.includeText && values.includeText !== 'auto') || values.modelVersion !== (kind === 'image' ? DEFAULT_IMAGE_MODEL_ID : 'V4') || values.aspectRatio !== (kind === 'image' ? '1:1' : '16:9') || snapshot.edit.aspectRatio !== '16:9';
                const qualityChanged = kind === 'image' && values.quality !== undefined && values.quality !== getImageModel(values.modelVersion)?.quality;
                const resolutionChanged = kind === 'image' && values.resolution !== undefined && values.resolution !== getImageModel(values.modelVersion)?.resolution;
                if (!id.current && !hasContent && !qualityChanged && !resolutionChanged) return;
                setSaveState('saving');
                await ensureId();
                const generate = await uploadGeneration(snapshot.generate);
                const images: string[] = [];
                for (const image of snapshot.edit.images) images.push(await uploader.current!(image));
                pendingSave.current = { saveId: crypto.randomUUID(), signature, draft: { ...snapshot, generate, edit: { ...snapshot.edit, images } } as ProjectDraft, revision: revision.current };
                await persistDraft();
                if (alive.current) setSaveState('saved');
            } catch (error) {
                if (alive.current) setSaveState('error');
                throw error;
            }
        };
        const task = queue.current.then(operation, operation);
        queue.current = task.catch(() => {});
        await task;
    }, [ensureId, uploadGeneration, persistDraft, kind]);
    const prepare = useCallback(async (values?: FormData, markup?: EditDocument, imageOverride?: string[]) => {
        const override = markup ? { ...latest.current.draft, edit: { ...latest.current.draft.edit, markup } } : undefined;
        await save(override);
        const projectId = await ensureId();
        uploader.current ||= projectImageUploader(projectId, controller.current.signal, userId || undefined);
        const editImages: string[] = [];
        if (!values) for (const image of imageOverride ?? latest.current.draft.edit.images) editImages.push(await uploader.current(image));
        return { projectId, generationDraft: values ? await uploadGeneration(values) : undefined, editImages };
    }, [save, ensureId, uploadGeneration]);
    const uploadEditGuide = useCallback(async (image: Blob) => {
        const projectId = await ensureId();
        const body = new window.FormData(); body.append('image', image, 'edit-guide.png');
        return (await projectRequest<{ url: string }>(`/api/projects/${projectId}/uploads`, { method: 'POST', body, signal: controller.current.signal })).url;
    }, [ensureId]);
    useEffect(() => {
        const flush = () => save(); registeredSave.current = flush;
        return () => { if (registeredSave.current === flush) registeredSave.current = null; };
    }, [save, registeredSave]);
    const signature = draftKey.current(draft);
    useEffect(() => {
        uploader.current?.retain([...(draft.generate.faceImages || []), ...(draft.generate.styleImages || []), ...(draft.generate.referenceImages || []), ...draft.edit.images]);
    }, [signature]);
    useEffect(() => {
        if (!id.current || signature === saved.current) return;
        const timer = setTimeout(() => { void save().catch(error => { if (alive.current && error.name !== 'AbortError') latest.current.onError(error.message); }); }, 900);
        return () => clearTimeout(timer);
    }, [signature, save]);
    useEffect(() => {
        const beforeUnload = (event: BeforeUnloadEvent) => { if (draftKey.current(latest.current.draft) !== saved.current && id.current) { event.preventDefault(); } };
        const hidden = () => { if (document.hidden && id.current) void save().catch(() => {}); };
        window.addEventListener('beforeunload', beforeUnload); document.addEventListener('visibilitychange', hidden);
        return () => { window.removeEventListener('beforeunload', beforeUnload); document.removeEventListener('visibilitychange', hidden); };
    }, [save]);
    const refresh = useCallback(async () => {
        if (!id.current) return;
        if (refreshing.current) { refreshAgain.current = true; return refreshing.current; }
        const operation = async () => {
            const watch = entries.filter(entry => entry.status === 'queued' || entry.status === 'processing').map(entry => entry.id).slice(0, 20).join(',');
            const response = await projectRequest<ProjectPage>(`/api/projects/${id.current}${watch ? `?watch=${encodeURIComponent(watch)}` : ''}`, { signal: controller.current.signal });
            if (!alive.current) return;
            const changed = response.entries.some(entry => {
                const previous = entries.find(item => item.id === entry.id);
                return !previous || previous.status !== entry.status || previous.title !== entry.title;
            });
            setEntries(previous => {
                const map = new Map(previous.map(entry => [entry.id, entry]));
                response.entries.forEach(entry => map.set(entry.id, entry));
                return [...map.values()].sort((a, b) => (a.sequence || 0) - (b.sequence || 0));
            });
            // Keep the oldest loaded page cursor when refreshing the newest page.
            setNextCursor(previous => previous ?? (entries.length ? null : response.nextCursor));
            latest.current.onEntries(response.entries);
            if (changed) projectsChanged();
        };
        const task = (async () => {
            do { refreshAgain.current = false; await operation(); }
            while (refreshAgain.current && alive.current);
        })(); refreshing.current = task;
        try { await task; } finally { if (refreshing.current === task) refreshing.current = null; }
    }, [entries]);
    const refreshRef = useRef(refresh); refreshRef.current = refresh;
    useEffect(() => {
        entries.filter(entry => entry.status === 'queued' || entry.status === 'processing').forEach(entry => tracker.track(entry.jobId, entry.type, userId));
    }, [entries, tracker, userId]);
    const terminal = jobs.filter(job => job.status === 'completed' || job.status === 'failed').map(job => `${job.jobId}:${job.status}`).join('|');
    useEffect(() => { if (terminal) void refreshRef.current().catch(() => {}); }, [terminal]);
    // Also recover submissions whose HTTP response was lost before the tracker received its ID.
    useEffect(() => {
        const tick = () => { if (!document.hidden && id.current) void refreshRef.current().catch(() => {}); };
        window.addEventListener('focus', tick);
        return () => window.removeEventListener('focus', tick);
    }, []);
    const loadEarlier = useCallback(async () => {
        if (!id.current || nextCursor === null || loadingEarlier) return;
        setLoadingEarlier(true);
        try {
            const response = await projectRequest<ProjectPage>(`/api/projects/${id.current}?before=${nextCursor}`, { signal: controller.current.signal });
            if (!alive.current) return;
            setEntries(previous => [...response.entries, ...previous.filter(entry => !response.entries.some(item => item.id === entry.id))].sort((a, b) => (a.sequence || 0) - (b.sequence || 0)));
            setNextCursor(response.nextCursor); latest.current.onEntries(response.entries);
        } catch (error) { if (alive.current) latest.current.onError(error instanceof Error ? error.message : 'Could not load earlier images.'); }
        finally { if (alive.current) setLoadingEarlier(false); }
    }, [nextCursor, loadingEarlier]);
    return { prepare, uploadEditGuide, save, saveState, entries, refresh, loadEarlier, hasEarlier: nextCursor !== null, loadingEarlier };
}
