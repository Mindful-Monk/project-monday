'use client';
import { useCallback, useEffect, useRef, useState } from 'react';
import { useSession } from 'next-auth/react';
import { rememberUpload, forgetUpload } from '@/lib/api/uploads';

/** Drafts hold object URLs, avoiding base64 copies until submission. */
export function useUploadDraft(limit: number, onError: (message: string) => void) {
    const { data: session } = useSession();
    const accountId = session?.user?.id;
    const [images, setImages] = useState<string[]>([]);
    const [error, setError] = useState<string | null>(null);
    const urls = useRef<string[]>([]);
    const add = useCallback((files: File[]) => {
        if (!files.length) return;
        setError(null);
        if (urls.current.length + files.length > limit) {
            const message = `Upload up to ${limit} ${limit === 1 ? 'image' : 'images'}.`;
            setError(message); onError(message); return;
        }
        if (files.some(file => !['image/jpeg', 'image/png', 'image/webp'].includes(file.type) || file.size > 10 * 1024 * 1024)) {
            const message = 'Choose JPG, PNG or WebP images up to 10 MB each.';
            setError(message); onError(message); return;
        }
        const added = files.map(file => ({ file, source: URL.createObjectURL(file) }));
        urls.current = [...urls.current, ...added.map(item => item.source)];
        setImages([...urls.current]);
        if (accountId) for (const { source, file } of added) void rememberUpload(source, file, accountId).then(asset => {
            if (!urls.current.includes(source)) return;
            urls.current = urls.current.map(url => url === source ? asset.url : url); setImages([...urls.current]); URL.revokeObjectURL(source); forgetUpload(source);
        }).catch(error => { if (urls.current.includes(source)) { setError(error.message); onError(error.message); } });
    }, [limit, onError, accountId]);
    const addSaved = useCallback((values: string[]) => {
        const next = [...new Set([...urls.current, ...values])];
        if (next.length > limit) { const message = `Choose up to ${limit} images.`; setError(message); onError(message); return; }
        urls.current = next; setImages([...next]); setError(null);
    }, [limit, onError]);
    const remove = useCallback((index: number) => {
        setError(null);
        const url = urls.current[index];
        if (url) { if (url.startsWith('blob:')) URL.revokeObjectURL(url); forgetUpload(url); }
        urls.current = urls.current.filter((_, i) => i !== index);
        setImages([...urls.current]);
    }, []);
    const reset = useCallback(() => {
        urls.current.forEach(url => { if (url.startsWith('blob:')) URL.revokeObjectURL(url); forgetUpload(url); }); urls.current = []; setImages([]); setError(null);
    }, []);
    const restore = useCallback((values: string[]) => {
        urls.current.filter(url => url.startsWith('blob:') && !values.includes(url)).forEach(url => { URL.revokeObjectURL(url); forgetUpload(url); });
        urls.current = values.slice(0, limit); setImages([...urls.current]); setError(null);
    }, [limit]);
    useEffect(() => () => { urls.current.forEach(url => { if (url.startsWith('blob:')) URL.revokeObjectURL(url); forgetUpload(url); }); urls.current = []; }, []);
    return { images, add, addSaved, remove, reset, restore, error };
}
