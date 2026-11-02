'use client';
import { useEffect, useRef, useState, type KeyboardEvent, type ReactNode } from 'react';
import { useSession } from 'next-auth/react';
import * as Dialog from '@radix-ui/react-dialog';
import { Check, Loader2, Pencil, Plus, Settings2, Trash2, Upload, UserRound, X } from 'lucide-react';
import { saveUploadFile, uploadRequest, type SavedPersona, type SavedUpload, type UploadPage } from '@/lib/api/uploads';
import UploadLibraryButton from './UploadLibraryButton';
// Keep persona controls in the global utility stylesheet, independent of upload-panel CSS chunks.
const styles = {
    personas: 'min-w-0 text-white',
    compactPanel: 'grid min-w-0 gap-3 text-white',
    compactFaceHeader: 'flex min-h-6 items-center gap-2',
    managePersonas: 'ml-auto inline-flex size-7 shrink-0 items-center justify-center rounded-lg border border-white/10 bg-white/[0.03] text-white/50 hover:bg-white/[0.07] hover:text-white disabled:cursor-default disabled:opacity-35 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-pink-400',
    faceChips: 'flex min-w-0 flex-wrap gap-2',
    faceChip: 'max-w-full rounded-full border border-white/10 bg-white/[0.03] data-[selected=true]:border-[#ff2d87]/50 data-[selected=true]:bg-[#ff2d87]/10',
    faceChipChoice: 'inline-flex max-w-full items-center gap-2 rounded-full py-1 pl-1 pr-3 text-left text-xs font-normal text-white/80 hover:text-white disabled:cursor-default disabled:opacity-40 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-pink-400',
    avatar: 'inline-flex shrink-0 items-center justify-center overflow-hidden rounded-full bg-white/5',
    savedFaces: 'min-w-0',
    savedFaceSkeleton: 'flex flex-wrap gap-2',
    skeletonFace: 'inline-flex h-9 w-24 items-center gap-2 rounded-full border border-white/[0.06] p-1 motion-safe:animate-pulse [&>span:first-child]:size-6 [&>span:first-child]:shrink-0 [&>span:first-child]:rounded-full [&>span:first-child]:bg-white/[0.06] [&>span:last-child]:h-1.5 [&>span:last-child]:w-10 [&>span:last-child]:rounded [&>span:last-child]:bg-white/[0.06]',
    personaSaveRow: 'flex flex-wrap items-center justify-between gap-2 [&>span]:text-[10px] [&>span]:text-white/35',
    saveFaceButton: 'inline-flex items-center gap-1.5 text-[11px] text-white/65 hover:text-white disabled:cursor-default disabled:opacity-35 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-pink-400',
    compactNameForm: 'grid gap-2 border-t border-white/[0.07] pt-2.5',
    compactNameHeader: 'flex items-center justify-between gap-2 text-[11px] text-white/55',
    compactNameRow: 'flex items-center gap-2 [&>label]:min-w-0 [&>label]:flex-1 [&_input]:min-h-9 [&_input]:w-full [&_input]:rounded-lg [&_input]:border [&_input]:border-white/15 [&_input]:bg-white/[0.03] [&_input]:px-2.5 [&_input]:py-2 [&_input]:text-xs [&_input]:text-white [&_input]:outline-none [&_input::placeholder]:text-white/30 [&_input:focus-visible]:border-pink-400',
    compactSaveButton: 'inline-flex min-h-9 min-w-14 items-center justify-center rounded-lg bg-[#ff2d87] px-3 text-xs font-medium text-white hover:bg-[#ed257b] disabled:cursor-default disabled:opacity-30 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-pink-400',
    overlay: 'fixed inset-0 z-[150] bg-black/65 backdrop-blur-sm',
    dialog: 'fixed left-1/2 top-1/2 z-[151] max-h-[calc(100dvh-40px)] w-[min(720px,calc(100vw-24px))] -translate-x-1/2 -translate-y-1/2 overflow-hidden rounded-2xl border border-white/10 bg-[#121214] text-white shadow-2xl outline-none',
    personaManager: '',
    header: 'flex items-start justify-between gap-4 p-5 [&_h2]:text-lg [&_h2]:font-medium [&_p]:mt-1 [&_p]:text-xs [&_p]:text-white/50',
    iconButton: 'inline-flex size-7 shrink-0 items-center justify-center rounded-full bg-white/5 text-white/60 hover:bg-white/10 hover:text-white focus-visible:outline-2 focus-visible:outline-pink-400',
    personaManagerBody: 'max-h-[65dvh] overflow-y-auto overscroll-contain px-5 pb-5',
    personaHeading: 'mb-3 flex flex-wrap items-start justify-between gap-2 [&_h3]:text-sm [&_h3]:font-medium [&_p]:mt-1 [&_p]:text-xs [&_p]:text-white/50',
    personaGrid: 'grid grid-cols-[repeat(auto-fill,minmax(220px,1fr))] gap-2.5',
    personaCard: 'flex min-w-0 items-center rounded-xl border border-white/10 bg-white/[0.03] data-[selected=true]:border-pink-400/40 data-[selected=true]:bg-pink-400/5',
    personaChoice: 'flex min-w-0 flex-1 items-center gap-2.5 rounded-xl p-3 text-left disabled:cursor-default focus-visible:outline-2 focus-visible:outline-pink-400',
    personaCheck: 'size-4 shrink-0 text-pink-400',
    personaManagement: 'flex shrink-0 gap-1 pr-2 [&_button]:rounded-md [&_button]:p-1.5 [&_button]:text-white/50 [&_button:hover]:bg-white/5 [&_svg]:size-3.5',
    personaForm: 'grid gap-3 rounded-xl border border-white/10 bg-white/[0.02] p-4',
    field: 'grid gap-2 text-xs text-white/60 [&_input]:min-w-0 [&_input]:w-full [&_input]:rounded-lg [&_input]:border [&_input]:border-white/10 [&_input]:bg-white/[0.03] [&_input]:px-3 [&_input]:py-2 [&_input]:text-sm [&_input]:text-white [&_input:focus-visible]:outline-pink-400',
    personaPhotos: 'flex flex-wrap gap-2.5 [&>div]:relative [&>div]:size-[76px] [&_img]:size-full [&_img]:rounded-xl [&_img]:object-cover [&_button]:absolute [&_button]:-right-1 [&_button]:-top-1 [&_button]:rounded-full [&_button]:bg-zinc-800 [&_button]:p-1 [&_svg]:size-3',
    personaActions: 'flex flex-wrap items-center gap-2',
    libraryButton: 'inline-flex min-h-8 items-center justify-center gap-1.5 rounded-lg border border-white/10 bg-white/[0.03] px-2.5 py-1.5 text-xs text-white/65 hover:bg-white/[0.07] hover:text-white disabled:opacity-35 [&_svg]:size-3.5',
    primary: 'inline-flex min-h-9 items-center justify-center gap-2 rounded-lg bg-[#ff2d87] px-3 py-2 text-xs font-medium text-white hover:bg-[#ed257b] disabled:opacity-35',
    hint: 'text-[11px] leading-relaxed text-white/50',
    error: 'flex flex-wrap gap-1.5 text-xs leading-relaxed text-rose-300 [&_button]:text-white/60 [&_button]:underline',
};
interface PersonaPanelProps { onSelect?: (persona: SavedPersona) => void; onDeselect?: () => void; selectedUrls?: string[]; maxPhotos?: number; disabled?: boolean; compact?: boolean; heading?: ReactNode; children?: ReactNode; }
function PersonaPanelForAccount({ onSelect, onDeselect, selectedUrls = [], maxPhotos = 3, disabled = false, compact = false, heading, children }: PersonaPanelProps) {
    const { data: session, status } = useSession(); const accountId = session?.user?.id;
    const [personas, setPersonas] = useState<SavedPersona[]>([]), [loading, setLoading] = useState(Boolean(accountId) || status === 'loading'), [error, setError] = useState('');
    const [editing, setEditing] = useState<string | null | undefined>(undefined), [name, setName] = useState(''), [images, setImages] = useState<SavedUpload[]>([]), [busy, setBusy] = useState(false);
    const [retry, setRetry] = useState(0); const file = useRef<HTMLInputElement>(null), activeAccount = useRef(accountId); activeAccount.current = accountId;
    const [managing, setManaging] = useState(false);
    const manageButton = useRef<HTMLButtonElement>(null);
    const operation = useRef(false);
    const selectionKey = JSON.stringify(selectedUrls);
    const currentSelection = useRef({ key: selectionKey, disabled }); currentSelection.current = { key: selectionKey, disabled };
    useEffect(() => { activeAccount.current = accountId; return () => { activeAccount.current = undefined; }; }, [accountId]);
    useEffect(() => {
        setPersonas([]); setEditing(undefined); setImages([]); setName(''); setBusy(false); setError('');
    }, [accountId]);
    useEffect(() => {
        if (!accountId) { setLoading(status === 'loading'); return; } const controller = new AbortController(); setLoading(true);
        void uploadRequest<{ personas: SavedPersona[] }>('/api/personas', { signal: controller.signal }).then(data => { if (!controller.signal.aborted) setPersonas(data.personas); }).catch(err => { if (!controller.signal.aborted) setError(err.message); }).finally(() => { if (!controller.signal.aborted) setLoading(false); });
        return () => controller.abort();
    }, [accountId, retry, status]);
    const edit = (persona?: SavedPersona) => { setEditing(persona?.id || null); setName(persona?.name || ''); setImages(persona?.images || []); setError(''); };
    const upload = async (files: File[]) => {
        if (!accountId || operation.current) return; operation.current = true; setBusy(true); setError('');
        const saved: SavedUpload[] = [];
        try {
            for (const image of files.slice(0, 3 - images.length)) {
                try { saved.push(await saveUploadFile(image, accountId)); }
                catch (err) { if (activeAccount.current === accountId) setError(err instanceof Error ? err.message : 'Could not upload this photo.'); }
            }
        } finally { operation.current = false; if (activeAccount.current === accountId) { setImages(previous => [...new Map([...previous, ...saved].map(image => [image.id, image])).values()].slice(0, 3)); setBusy(false); } }
    };
    const save = async () => {
        if (!accountId || operation.current || !name.trim() || (compact ? disabled || !selectedUrls.length || selectedUrls.length > 3 || selectedUrls.some(url => !url.startsWith('https://')) : !images.length)) return;
        operation.current = true; setBusy(true); setError('');
        const selectionIsCurrent = () => currentSelection.current.key === selectionKey && !currentSelection.current.disabled;
        try {
            let photos = images;
            if (compact) {
                // Reuse the selected uploads; saving a name never uploads the photos again.
                const saved = new Map(personas.flatMap(persona => persona.images).map(image => [image.url, image]));
                let cursor: string | null = null;
                while (selectedUrls.some(url => !saved.has(url))) {
                    const page: UploadPage = await uploadRequest<UploadPage>(`/api/uploads${cursor ? `?cursor=${encodeURIComponent(cursor)}` : ''}`);
                    if (activeAccount.current !== accountId) return;
                    if (!selectionIsCurrent()) throw new Error('Your selected photos changed. Save again to use the current photos.');
                    page.images.forEach(image => saved.set(image.url, image));
                    cursor = page.nextCursor;
                    if (!cursor) break;
                }
                photos = selectedUrls.map(url => {
                    const photo = saved.get(url);
                    if (!photo) throw new Error('These photos are still saving or are no longer in Your uploads. Choose them again and retry.');
                    return photo;
                });
            }
            if (compact && !selectionIsCurrent()) throw new Error('Your selected photos changed. Save again to use the current photos.');
            const persona = await uploadRequest<SavedPersona>(editing ? `/api/personas/${editing}` : '/api/personas', { method: editing ? 'PATCH' : 'POST', headers: { 'Content-Type': 'application/json', 'X-Upload-Account': accountId }, body: JSON.stringify({ name, uploadIds: photos.map(image => image.id) }) });
            if (activeAccount.current !== accountId) return;
            setPersonas(previous => [persona, ...previous.filter(item => item.id !== persona.id)]);
            if (!compact || selectionIsCurrent()) setEditing(undefined);
        } catch (err) { if (activeAccount.current === accountId) setError(err instanceof Error ? err.message : 'Could not save this persona.'); }
        finally { operation.current = false; if (activeAccount.current === accountId) setBusy(false); }
    };
    const remove = async (persona: SavedPersona) => {
        if (!accountId || operation.current) return; operation.current = true; setBusy(true); setError('');
        try { await uploadRequest(`/api/personas/${persona.id}`, { method: 'DELETE', headers: { 'X-Upload-Account': accountId || '' } }); if (activeAccount.current === accountId) setPersonas(previous => previous.filter(item => item.id !== persona.id)); }
        catch (err) { if (activeAccount.current === accountId) setError(err instanceof Error ? err.message : 'Could not remove this persona.'); }
        finally { operation.current = false; if (activeAccount.current === accountId) setBusy(false); }
    };
    const cancelEdit = () => { if (!operation.current) { setEditing(undefined); setName(''); setError(''); } };
    const editorKeys = (event: KeyboardEvent<HTMLDivElement>) => {
        if (event.key === 'Escape' && !event.nativeEvent.isComposing) {
            event.preventDefault(); event.stopPropagation(); cancelEdit();
        }
    };
    const selectedPersona = personas.find(persona => {
        const used = persona.images.slice(0, maxPhotos);
        return used.length > 0 && used.length === selectedUrls.length && used.every((image, index) => image.url === selectedUrls[index]);
    });
    const personaCards = <div className={compact ? styles.faceChips : styles.personaGrid}>{personas.map(persona => {
        const selected = persona.id === selectedPersona?.id;
        const photoCount = compact ? Math.min(persona.images.length, maxPhotos) : persona.images.length;
        const avatarSize = compact ? 24 : 40;
        return <div key={persona.id} className={compact ? styles.faceChip : styles.personaCard} data-selected={selected || undefined}>
            <button type="button" className={compact ? styles.faceChipChoice : styles.personaChoice} style={compact ? { display: 'inline-flex', alignItems: 'center', gap: 8, maxWidth: '100%' } : undefined} disabled={!onSelect || disabled || busy || !persona.images.length} aria-pressed={onSelect ? selected : undefined} aria-label={`${compact && selected ? 'Deselect' : 'Use'} persona ${persona.name}`} onClick={() => { if (operation.current || disabled) return; if (compact && selected) onDeselect?.(); else onSelect?.(persona); if (compact) cancelEdit(); }}>
                <span className={styles.avatar} style={{ width: avatarSize, height: avatarSize, flexShrink: 0 }}>{persona.images[0] ? <img src={persona.images[0].thumbnailUrl} width={avatarSize} height={avatarSize} style={{ width: avatarSize, height: avatarSize, objectFit: 'cover' }} className="block rounded-full" alt="" loading="lazy" /> : <UserRound size={compact ? 14 : 18} aria-hidden="true" />}</span>
                <span className="min-w-0"><strong className={compact ? 'block max-w-[130px] truncate text-xs font-normal' : 'block truncate text-xs font-medium'}>{persona.name}</strong>{!compact && <small className="mt-1 block text-[10px] text-white/50">{photoCount} {photoCount === 1 ? 'photo' : 'photos'}</small>}</span>{!compact && selected && <Check className={styles.personaCheck} aria-hidden="true" />}
            </button>
            {!compact && <div className={styles.personaManagement}><button type="button" disabled={busy} aria-label={`Edit persona ${persona.name}`} onClick={() => edit(persona)}><Pencil aria-hidden="true" /></button><button type="button" disabled={busy} aria-label={`Delete persona ${persona.name}`} title="Remove persona; photos remain in Your uploads" onClick={() => void remove(persona)}><Trash2 aria-hidden="true" /></button></div>}
        </div>;
    })}</div>;
    if (compact) {
        const photosReady = selectedUrls.length > 0 && selectedUrls.every(url => url.startsWith('https://'));
        const canSave = photosReady && selectedUrls.length <= 3 && !disabled && !busy && !loading;
        return <section className={styles.compactPanel} data-compact="true" aria-label="Saved face personas">
            <div className={styles.compactFaceHeader} style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                {heading}
                <button ref={manageButton} type="button" className={styles.managePersonas} aria-label="Manage personas" title="Manage personas" disabled={!accountId || busy} onClick={() => setManaging(true)}><Settings2 size={14} aria-hidden="true" /></button>
            </div>
            {(loading || personas.length > 0) && <div className={styles.savedFaces} role="group" aria-label="Saved faces">
                {loading && !personas.length ? <div role="status" className={styles.savedFaceSkeleton}>
                    <span className="sr-only">Loading saved faces</span>
                    {[0, 1].map(index => <span key={index} aria-hidden="true" className={styles.skeletonFace}><span /><span /></span>)}
                </div> : personaCards}
            </div>}
            {children}
            {error && <p role="alert" className={styles.error}>{error}<button type="button" onClick={() => setRetry(value => value + 1)}>Try again</button></p>}
            {accountId && selectedUrls.length > 0 && !selectedPersona && (editing === undefined ? <>
                <div className={styles.personaSaveRow}><button type="button" className={styles.saveFaceButton} disabled={!canSave} onClick={() => edit()}><Plus size={13} aria-hidden="true" />Save as persona</button><span>Reuse in any project</span></div>
                {(selectedUrls.length > 3 || !photosReady) && <p className={styles.hint}>{selectedUrls.length > 3 ? 'Choose up to 3 photos to save a persona.' : 'Your photos are uploading…'}</p>}
            </> : <div className={styles.compactNameForm} data-persona-editor onKeyDown={editorKeys}>
                <div className={styles.compactNameHeader}><span>Save as persona</span><button type="button" className={styles.managePersonas} disabled={busy} onClick={cancelEdit} aria-label="Cancel saving persona" title="Cancel"><X size={13} aria-hidden="true" /></button></div>
                <div className={styles.compactNameRow}>
                    <label><span className="sr-only">Persona name</span><input value={name} maxLength={60} autoFocus placeholder="Give this face a name" disabled={busy || disabled} onChange={event => setName(event.target.value)} onKeyDown={event => { if (event.key === 'Enter' && !event.nativeEvent.isComposing) { event.preventDefault(); event.stopPropagation(); if (canSave) void save(); } }} /></label>
                    <button type="button" className={styles.compactSaveButton} aria-label="Save persona" disabled={!canSave || !name.trim()} onClick={() => void save()}>{busy ? <Loader2 size={14} className="animate-spin" aria-hidden="true" /> : 'Save'}</button>
                </div>
            </div>)}
            <Dialog.Root open={managing} onOpenChange={open => { setManaging(open); if (!open) setRetry(value => value + 1); }}><Dialog.Portal><Dialog.Overlay className={styles.overlay} data-persona-manager /><Dialog.Content className={`${styles.dialog} ${styles.personaManager}`}
                onEscapeKeyDown={event => { if ((event.target as HTMLElement).closest?.('[data-persona-editor]')) event.preventDefault(); }}
                onCloseAutoFocus={event => { event.preventDefault(); manageButton.current?.focus(); }}>
                <header className={styles.header}><div><Dialog.Title asChild><h2>Manage personas</h2></Dialog.Title><Dialog.Description asChild><p>Create, rename or update your saved faces.</p></Dialog.Description></div><Dialog.Close asChild><button type="button" className={styles.iconButton} aria-label="Close persona manager"><X size={16} aria-hidden="true" /></button></Dialog.Close></header>
                {managing && <div className={styles.personaManagerBody}><PersonaPanel /></div>}
            </Dialog.Content></Dialog.Portal></Dialog.Root>
        </section>;
    }
    return <section className={styles.personas} data-compact={compact || undefined}>
        <div className={styles.personaHeading}><div><h3>Your personas</h3><p>Save 1–3 clear photos of the same person.</p></div>{editing === undefined && <button type="button" disabled={!accountId || busy} className={styles.libraryButton} onClick={() => edit()}><Plus aria-hidden="true" />New persona</button>}</div>
        {error && <p role="alert" className={styles.error}>{error}<button type="button" onClick={() => setRetry(value => value + 1)}>Try again</button></p>}
        {!accountId ? <p className={styles.hint}>Sign in to create and use personas.</p> : editing !== undefined ? <div className={styles.personaForm} data-persona-editor onKeyDown={editorKeys}>
            <label className={styles.field}>Persona name<input value={name} maxLength={60} autoFocus placeholder="e.g. Me, Alex, My co-host" disabled={busy} onChange={event => setName(event.target.value)} onKeyDown={event => { if (event.key === 'Enter' && !event.nativeEvent.isComposing) { event.preventDefault(); event.stopPropagation(); void save(); } }} /></label>
            <div className={styles.personaPhotos}>{images.map((image, index) => <div key={image.id}><img src={image.thumbnailUrl} alt={`Face photo ${index + 1}`} /><button type="button" disabled={busy} aria-label={`Remove persona photo ${index + 1}`} onClick={() => setImages(previous => previous.filter(item => item.id !== image.id))}><X aria-hidden="true" /></button></div>)}</div>
            <div className={styles.personaActions}><button type="button" className={styles.libraryButton} disabled={busy || images.length >= 3} onClick={() => file.current?.click()}>{busy ? <Loader2 className="animate-spin" aria-hidden="true" /> : <Upload aria-hidden="true" />}Upload photos</button><UploadLibraryButton disabled={busy} limit={3 - images.length} onSelect={selected => setImages(previous => [...new Map([...previous, ...selected].map(image => [image.id, image])).values()].slice(0, 3))} /><input ref={file} hidden type="file" multiple accept="image/jpeg,image/png,image/webp" onChange={event => { void upload(Array.from(event.target.files || [])); event.target.value = ''; }} /></div>
            <p className={styles.hint}>{images.length}/3 photos · Clear faces from different angles work best.</p>
            <div className={styles.personaActions}><button type="button" className={styles.primary} disabled={busy || !name.trim() || !images.length} onClick={() => void save()}>{busy ? 'Saving…' : 'Save persona'}</button><button type="button" className={styles.libraryButton} disabled={busy} onClick={cancelEdit}>Cancel</button></div>
        </div> : <>
            {loading && !personas.length ? <div role="status" className="grid gap-2"><span className="sr-only">Loading personas…</span>{[0, 1].map(index => <div key={index} aria-hidden="true" className="flex items-center gap-3 rounded-xl border border-white/[0.06] p-3"><span className="size-10 shrink-0 rounded-full bg-white/[0.06] motion-safe:animate-pulse" /><span className="grid gap-2"><span className="h-3 w-24 rounded bg-white/[0.06] motion-safe:animate-pulse" /><span className="h-2 w-14 rounded bg-white/[0.04] motion-safe:animate-pulse" /></span></div>)}</div> : !personas.length ? <p className={styles.hint}>Create a persona to reuse your face across projects.</p> : personaCards}
            {onSelect && maxPhotos < 3 && <p className={styles.hint}>Your current plan uses the first {maxPhotos === 1 ? 'photo' : `${maxPhotos} photos`} from a persona.</p>}
        </>}
    </section>;
}

export default function PersonaPanel(props: PersonaPanelProps) {
    const { data: session } = useSession();
    return <PersonaPanelForAccount key={session?.user?.id || 'anonymous'} {...props} />;
}
