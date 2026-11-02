import type { FormData } from '@/lib/api/thumbnailGenerateApi';

export type WorkspaceMode = 'generate' | 'edit';
export interface WorkspaceSource {
    id: string; title: string; url: string; compressedUrl: string; aspectRatio: string; type: WorkspaceMode; sequence?: number;
}
export interface WorkspaceResult {
    id: string;
    type: WorkspaceMode;
    url: string;
    compressedUrl: string;
    title: string;
    aiTitle?: boolean;
    aspectRatio: string;
    parentId?: string;
    sourceImage?: WorkspaceSource;
    editPrompt?: string;
    sequence?: number;
    generationDraft?: FormData;
}
export function workspaceSource(result: WorkspaceResult): WorkspaceSource {
    const { id, title, url, compressedUrl, aspectRatio, type, sequence } = result;
    return { id, title, url, compressedUrl, aspectRatio, type, sequence };
}
/** Copy mutable arrays without duplicating their image strings. */
export function snapshotGenerationDraft(values: FormData): FormData {
    return {
        ...values,
        faceImages: values.faceImages ? [...values.faceImages] : undefined,
        referenceImages: values.referenceImages ? [...values.referenceImages] : undefined,
        styleImages: values.styleImages ? [...values.styleImages] : undefined,
    };
}
/** Retain uploaded URL references, rather than large base64 strings, in history recipes. */
export function withUploadedGenerationImages(draft: FormData, uploaded: Partial<Pick<FormData, 'faceImages' | 'referenceImages' | 'styleImages'>>): FormData {
    const snapshot = snapshotGenerationDraft(draft);
    for (const field of ['faceImages', 'referenceImages', 'styleImages'] as const) {
        const count = draft[field]?.length ?? 0;
        const images = uploaded[field];
        // A YouTube thumbnail appended by the request must not become part of the user's draft.
        if (count && Array.isArray(images) && images.length >= count && images.slice(0, count).every(value => typeof value === 'string' && /^https?:\/\//.test(value))) snapshot[field] = images.slice(0, count);
    }
    return snapshot;
}
export function cleanVideoTitle(value: unknown): string {
    return typeof value === 'string' ? value.replace(/[\u0000-\u001f\u007f]/g, ' ').replace(/\s+/g, ' ').trim().slice(0, 120) : '';
}
export function appendWorkspaceResult(results: WorkspaceResult[], result: WorkspaceResult): WorkspaceResult[] {
    if (results.some(item => item.id === result.id)) return results;
    return [...results, result];
}
export function visibleWorkspaceResults(results: WorkspaceResult[], limit: number) {
    return results.slice(-Math.max(1, limit));
}
