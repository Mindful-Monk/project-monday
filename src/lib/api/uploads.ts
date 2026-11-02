export interface SavedUpload { id: string; url: string; thumbnailUrl: string; name: string; size: number; mimeType?: string; width?: number; height?: number; createdAt?: string; }
export interface SavedPersona { id: string; name: string; images: SavedUpload[]; }
export interface UploadPage { images: SavedUpload[]; nextCursor: string | null; }
export async function uploadRequest<T>(url: string, init?: RequestInit): Promise<T> {
    const response = await fetch(url, { ...init, credentials: 'same-origin', cache: 'no-store' });
    const json = await response.json();
    if (!response.ok) throw new Error(json.message || 'Could not load or save your uploads.');
    return json;
}
export const uploadsChanged = () => window.dispatchEvent(new Event('user-uploads-changed'));
export async function saveUploadFile(file: File, accountId: string) {
    if (!accountId) throw new Error('Sign in to save your uploads.');
    if (!['image/jpeg', 'image/png', 'image/webp'].includes(file.type) || !file.size || file.size > 10 * 1024 * 1024) throw new Error('Choose JPG, PNG or WebP images up to 10 MB each.');
    const body = new FormData(); body.append('image', file);
    const asset = await uploadRequest<SavedUpload>('/api/uploads', { method: 'POST', body, headers: { 'X-Upload-Account': accountId } });
    uploadsChanged(); return asset;
}
const pending = new Map<string, { accountId: string; promise: Promise<SavedUpload> }>();
/** Share in-flight uploads with project saving, so a draft never uploads a photo twice. */
export function rememberUpload(source: string, file: File, accountId: string) {
    const current = pending.get(source);
    if (current?.accountId === accountId) return current.promise;
    const promise = saveUploadFile(file, accountId), item = { accountId, promise }; pending.set(source, item);
    void promise.catch(() => { if (pending.get(source) === item) pending.delete(source); });
    return promise;
}
export function pendingUpload(source: string, accountId?: string) { const item = pending.get(source); return item && item.accountId === accountId ? item.promise : undefined; }
export function forgetUpload(source: string) { pending.delete(source); }
