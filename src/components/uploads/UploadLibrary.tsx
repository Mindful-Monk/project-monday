'use client';
import { useCallback, useEffect, useRef, useState } from 'react';
import { useSession } from 'next-auth/react';
import { Check, ImagePlus, Loader2, Search, Trash2, Upload, X } from 'lucide-react';
import { useImageDrop } from '@/hooks/useImageDrop';
import { saveUploadFile, uploadRequest, uploadsChanged, type SavedUpload, type UploadPage } from '@/lib/api/uploads';
import styles from './Uploads.module.css';
import LoadingSkeleton from '@/components/LoadingSkeleton';
import dynamic from 'next/dynamic';
const UploadPreview = dynamic(() => import('./UploadPreview'));
function UploadLibraryForAccount({ picker = false, limit = 1, maxBytes, onSelect, onClose }: { picker?: boolean; limit?: number; maxBytes?: number; onSelect?: (images: SavedUpload[]) => void; onClose?: () => void }) {
    const { data: session, status } = useSession();
    const accountId = session?.user?.id;
    const [images, setImages] = useState<SavedUpload[]>([]), [selected, setSelected] = useState<SavedUpload[]>([]);
    const [cursor, setCursor] = useState<string | null>(null), [search, setSearch] = useState(''), [query, setQuery] = useState('');
    const [loading, setLoading] = useState(Boolean(accountId)), [uploading, setUploading] = useState(false), [error, setError] = useState('');
    const [retry, setRetry] = useState(0), [removing, setRemoving] = useState<string>();
    const [preview, setPreview] = useState<SavedUpload>();
    const input = useRef<HTMLInputElement>(null), requests = useRef<AbortController | null>(null), activeAccount = useRef(accountId); activeAccount.current = accountId;
    const firstLoad = useRef(true);
    useEffect(() => { const timer = setTimeout(() => setQuery(search.trim()), 250); return () => clearTimeout(timer); }, [search]);
    useEffect(() => { setImages([]); setSelected([]); setCursor(null); firstLoad.current = true; }, [accountId]);
    const load = useCallback(async (after?: string) => {
        if (!accountId) return;
        requests.current?.abort(); const controller = new AbortController(); requests.current = controller;
        setLoading(true); setError('');
        try {
            const params = new URLSearchParams({ q: query }); if (after) params.set('cursor', after);
            const page = await uploadRequest<UploadPage>(`/api/uploads?${params}`, { signal: controller.signal });
            if (controller.signal.aborted || activeAccount.current !== accountId) return;
            setImages(previous => after ? [...new Map([...previous, ...page.images].map(image => [image.id, image])).values()] : page.images); setCursor(page.nextCursor); firstLoad.current = false;
        } catch (err) { if (!controller.signal.aborted && activeAccount.current === accountId) setError(err instanceof Error ? err.message : 'Could not load uploads.'); }
        finally { if (!controller.signal.aborted && activeAccount.current === accountId) setLoading(false); }
    }, [accountId, query]);
    useEffect(() => { void load(); return () => requests.current?.abort(); }, [load, retry]);
    useEffect(() => {
        if (!accountId) return;
        const controller = new AbortController();
        void (async () => {
            let source: string | null = 'projects', changed = false;
            do { const result: { nextSource: string | null; changed: boolean } = await uploadRequest('/api/uploads/sync', { method: 'POST', signal: controller.signal, headers: { 'X-Upload-Account': accountId } }); source = result.nextSource; changed ||= result.changed; } while (source && !controller.signal.aborted);
            if (changed && !controller.signal.aborted && activeAccount.current === accountId) setRetry(value => value + 1);
        })().catch(() => { /* Existing uploads remain usable if historical recovery is temporarily unavailable. */ });
        return () => controller.abort();
    }, [accountId]);
    useEffect(() => { const changed = () => setRetry(value => value + 1); window.addEventListener('user-uploads-changed', changed); return () => window.removeEventListener('user-uploads-changed', changed); }, []);
    const upload = async (files: File[]) => {
        if (!accountId || uploading) return;
        const batch = files.slice(0, 12); setUploading(true); setError('');
        if (files.length > 12) setError('Add up to 12 images at a time.');
        try { for (const file of batch) { if (activeAccount.current !== accountId) break; try { await saveUploadFile(file, accountId); } catch (err) { if (activeAccount.current === accountId) setError(err instanceof Error ? err.message : 'Could not save this upload.'); } } }
        finally { if (activeAccount.current === accountId) setUploading(false); }
    };
    const drop = useImageDrop({ onFiles: files => void upload(files), disabled: uploading || !accountId, mode: 'uploads' });
    const toggle = (image: SavedUpload) => {
        if (!picker) { setPreview(image); return; }
        if (maxBytes && image.size > maxBytes) { setError(`Choose an image up to ${Math.round(maxBytes / 1024 / 1024)} MB.`); return; }
        setSelected(previous => previous.some(item => item.id === image.id) ? previous.filter(item => item.id !== image.id) : previous.length < limit ? [...previous, image] : limit === 1 ? [image] : previous);
    };
    const remove = async (image: SavedUpload) => {
        setRemoving(image.id); setError('');
        try { await uploadRequest(`/api/uploads/${image.id}`, { method: 'DELETE', headers: { 'X-Upload-Account': accountId || '' } }); if (activeAccount.current !== accountId) return; setImages(previous => previous.filter(item => item.id !== image.id)); setSelected(previous => previous.filter(item => item.id !== image.id)); uploadsChanged(); }
        catch (err) { if (activeAccount.current === accountId) setError(err instanceof Error ? err.message : 'Could not remove this image.'); }
        finally { if (activeAccount.current === accountId) setRemoving(undefined); }
    };
    return <section className={styles.library} {...drop.handlers} aria-busy={loading || uploading}>
        <header className={styles.header}><div><h2>Your uploads</h2><p>{picker ? `Choose up to ${limit} ${limit === 1 ? 'image' : 'images'}.` : 'Your images, ready for your next idea.'}</p></div>{onClose && <button type="button" className={styles.iconButton} aria-label="Close uploads" onClick={onClose}><X aria-hidden="true" /></button>}</header>
        {status === 'loading' && !accountId ? <LoadingSkeleton variant="images" label="Loading your uploads…" /> : !accountId ? <p className={styles.empty}>Sign in to see and save your uploads.</p> : <>
            <div className={styles.actions}><label className={styles.search}><Search aria-hidden="true" /><input value={search} onChange={event => setSearch(event.target.value)} placeholder="Search your uploads" aria-label="Search your uploads" /></label><button type="button" className={styles.primary} disabled={uploading} onClick={() => input.current?.click()}>{uploading ? <Loader2 className="animate-spin" aria-hidden="true" /> : <Upload aria-hidden="true" />}Upload images</button><input ref={input} type="file" hidden multiple accept="image/jpeg,image/png,image/webp" onChange={event => { void upload(Array.from(event.target.files || [])); event.target.value = ''; }} /></div>
            {error && <p role="alert" className={styles.error}>{error}<button type="button" onClick={() => setRetry(value => value + 1)}>Try again</button></p>}
            <div className={styles.scroller}>
                {loading && firstLoad.current ? <LoadingSkeleton variant="images" label="Loading uploads…" /> : images.length ? <div className={styles.imageGrid}>{images.map(image => {
                    const chosen = selected.some(item => item.id === image.id);
                    return <div key={image.id} className={styles.imageTile} data-selected={chosen || undefined}>
                        <button type="button" className={styles.imageChoice} aria-pressed={picker ? chosen : undefined} aria-label={picker ? `Select ${image.name}` : image.name} onClick={() => toggle(image)}><img src={image.thumbnailUrl} alt={image.name} loading="lazy" decoding="async" /><span className={styles.imageName}>{image.name}</span>{picker && <span className={styles.check} aria-hidden="true">{chosen && <Check />}</span>}</button>
                        {!picker && <button type="button" className={styles.remove} disabled={removing === image.id} title="Remove from library; existing projects keep their images" aria-label={`Remove ${image.name} from library`} onClick={() => void remove(image)}>{removing === image.id ? <Loader2 className="animate-spin" /> : <Trash2 />}</button>}
                    </div>;
                })}</div> : <div className={styles.empty}><ImagePlus aria-hidden="true" /><h3>{query ? 'No matching images' : 'Your next idea starts here'}</h3><p>{query ? 'Try another search.' : 'Upload images once and use them across your projects.'}</p></div>}
                {cursor && <button type="button" className={styles.more} disabled={loading} onClick={() => void load(cursor)}>{loading ? 'Loading…' : 'Load more'}</button>}
            </div>
            <footer className={styles.footer}><span>{picker ? `${selected.length} / ${limit} selected` : 'JPG, PNG or WebP · up to 10 MB each'}</span>{picker && <button type="button" className={styles.primary} disabled={!selected.length} onClick={() => onSelect?.(selected)}>Use {selected.length === 1 ? 'image' : `${selected.length || ''} images`}</button>}</footer>
        </>}
        {drop.hovering && <div className={styles.drop} role="status">{uploading ? 'Saving your images…' : 'Drop images to save to your uploads'}</div>}
        {preview && <UploadPreview image={preview} onClose={() => setPreview(undefined)} />}
    </section>;
}

export default function UploadLibrary(props: { picker?: boolean; limit?: number; maxBytes?: number; onSelect?: (images: SavedUpload[]) => void; onClose?: () => void }) {
    const { data: session } = useSession();
    return <UploadLibraryForAccount key={session?.user?.id || 'anonymous'} {...props} />;
}
