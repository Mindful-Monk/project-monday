import type { ProjectDraft, ProjectSubmission } from '@/lib/projectValidation';
import type { WorkspaceResult } from '@/lib/thumbnailWorkspace';
import { pendingUpload } from './uploads';
export type { ProjectDraft, ProjectSubmission };
export interface SavedProjectEntry extends WorkspaceResult {
    jobId: string; status: 'queued' | 'processing' | 'completed' | 'failed'; error?: string;
}
export interface SavedProject {
    id: string; title: string; draft: ProjectDraft | null; draftRevision: number;
    kind?: 'thumbnail' | 'image';
}
export interface ProjectPage { project: SavedProject; entries: SavedProjectEntry[]; nextCursor: number | null; }
export interface ProjectSummary { id: string; title: string; updatedAt: string; entryCount: number; kind?: 'thumbnail' | 'image'; }
export function projectsChanged() { window.dispatchEvent(new Event('thumbnail-projects-changed')); }
export async function projectRequest<T>(url: string, init?: RequestInit): Promise<T> {
    const response = await fetch(url, { ...init, credentials: 'same-origin', cache: 'no-store' });
    const json = await response.json();
    if (!response.ok) throw Object.assign(new Error(json.message || 'Could not save or load your project.'), { status: response.status });
    return json;
}
export function jsonRequest(body: unknown, method = 'POST'): RequestInit { return { method, headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) }; }

/** Dirty checks must not repeatedly stringify megabytes of local image data. */
export function projectDraftKey() {
    const identities = new Map<string, number>(); let next = 0;
    return (draft: ProjectDraft) => {
        const used = new Set<string>();
        const images = (values?: string[]) => values?.map(value => {
            if (value.startsWith('https://')) return value;
            used.add(value);
            if (!identities.has(value)) identities.set(value, ++next);
            return `local-image-${identities.get(value)}`;
        });
        const key = JSON.stringify({ ...draft, generate: { ...draft.generate, faceImages: images(draft.generate.faceImages), styleImages: images(draft.generate.styleImages), referenceImages: images(draft.generate.referenceImages) }, edit: { ...draft.edit, images: images(draft.edit.images) } }, (_key, value) => {
            // Form defaults and saved API data can have different property ordering.
            if (value && typeof value === 'object' && !Array.isArray(value)) return Object.fromEntries(Object.entries(value).sort(([a], [b]) => a.localeCompare(b)));
            return value;
        });
        for (const value of identities.keys()) if (!used.has(value)) identities.delete(value);
        return key;
    };
}

/** Upload each local image once. Recipes and drafts keep only the returned URL. */
export function projectImageUploader(projectId: string, signal: AbortSignal, accountId?: string) {
    const uploads = new Map<string, Promise<string>>();
    const uploadImage = (image: string): Promise<string> => {
        if (/^https:\/\//.test(image)) return Promise.resolve(image);
        const existing = uploads.get(image);
        if (existing) return existing;
        const upload = (async () => {
            signal.throwIfAborted();
            const pending = pendingUpload(image, accountId);
            if (pending) { const saved = await pending; signal.throwIfAborted(); return saved.url; }
            if (!image.startsWith('blob:') && !/^data:image\/(png|jpeg|webp);base64,/.test(image)) throw new Error('Please upload this image again.');
            const blob = await (await fetch(image, { signal })).blob();
            const body = new FormData(); body.append('image', blob, 'image');
            return (await projectRequest<{ url: string }>(`/api/projects/${projectId}/uploads`, { method: 'POST', body, signal })).url;
        })();
        uploads.set(image, upload);
        void upload.catch(() => uploads.delete(image));
        return upload;
    };
    uploadImage.retain = (images: string[]) => {
        const keep = new Set(images);
        for (const image of uploads.keys()) if (!keep.has(image)) uploads.delete(image);
    };
    return uploadImage;
}
