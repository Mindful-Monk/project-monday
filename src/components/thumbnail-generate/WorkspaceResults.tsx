'use client';
import { memo, useEffect, useRef, useState } from 'react';
import dynamic from 'next/dynamic';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { Check, Download, Pencil, Copy, CornerUpLeft, RotateCcw, TextCursorInput } from 'lucide-react';
import { useDownload } from '@/hooks/useDownload';
import { visibleWorkspaceResults, type WorkspaceResult, type WorkspaceSource } from '@/lib/thumbnailWorkspace';
import type { JobError } from '@/hooks/useJobPolling';
import GeneratingImageAnimation from '@/components/GeneratingImageAnimation';
import ResultImagePreview from './ResultImagePreview';
import LoadingSkeleton from '@/components/LoadingSkeleton';
import ResultTitle from './ResultTitle';
import studio from './StudioComposer.module.css';
import type { SavedProjectEntry } from '@/lib/api/projects';
import type { InlineEditOptions } from '@/lib/editDocument';
import { getImagePreviewStyle } from '@/lib/imagePreviewLayout';

const ResultImageEditor = dynamic(() => import('./ResultImageEditor'), { loading: () => <LoadingSkeleton variant="editor" label="Loading image editor…" /> });

export interface PendingGeneration { id: string; title: string; aspectRatio: string; progress: number; type?: 'generate' | 'edit'; }
interface Props {
    generalImage?: boolean;
    results: WorkspaceResult[];
    generating?: PendingGeneration;
    pendingEdit?: PendingGeneration;
    pendingInlineEdit?: PendingGeneration;
    pendingEntries?: SavedProjectEntry[];
    hasEarlier?: boolean;
    loadingEarlier?: boolean;
    onLoadEarlier?: () => void;
    animateTitleIds?: ReadonlySet<string>;
    onEdit: (result: WorkspaceResult, prompt: string, options?: InlineEditOptions) => void | Promise<void>;
    onRegenerate: (result: WorkspaceResult) => void;
    onReusePrompt: (result: WorkspaceResult) => void;
    generationBusy: boolean;
    editingId?: string;
    isEditing: boolean;
    editError: JobError | null;
    onDismissEditError: () => void;
    preparingEdit?: boolean; userPlan?: string;
}
const actionClass = studio.resultAction;
const ease = [.22, 1, .36, 1] as const;

const ResultCard = memo(function ResultCard({ result, pending, animateTitleIds, playedTitles, source, onJumpToSource, highlighted, latest, onEdit, onRegenerate, onReusePrompt, generationBusy, editingId, isEditing, editError, onDismissEditError, preparingEdit, userPlan, generalImage }: Omit<Props, 'results' | 'generating' | 'pendingEdit' | 'pendingInlineEdit'> & { result: WorkspaceResult; pending?: PendingGeneration; playedTitles: Set<string>; source?: WorkspaceSource; onJumpToSource: (source: WorkspaceSource) => void; highlighted: boolean; latest: boolean }) {
    const [editing, setEditing] = useState(false);
    const [editorOpened, setEditorOpened] = useState(false);
    const [copied, setCopied] = useState(false);
    const [loadedUrl, setLoadedUrl] = useState('');
    const [failedUrl, setFailedUrl] = useState('');
    useEffect(() => { if (copied) { const timeout = setTimeout(() => setCopied(false), 1800); return () => clearTimeout(timeout); } }, [copied]);
    const { handleDownload } = useDownload();
    const reduceMotion = useReducedMotion();
    const duration = reduceMotion ? 0 : .36;
    const busy = isEditing && editingId === result.id;
    const showEditor = editorOpened && (editing || busy);
    const imageReady = !pending && loadedUrl === result.compressedUrl;
    const imageFailed = !pending && failedUrl === result.compressedUrl;
    const frameStyle = getImagePreviewStyle(result.aspectRatio);
    return <motion.article layout="position" initial={{ opacity: 0, y: reduceMotion ? 0 : 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} transition={{ duration, ease }} id={`workspace-result-${result.id}`} className={studio.resultCard} tabIndex={-1} data-highlighted={highlighted || undefined} data-latest={latest && !pending || undefined} aria-label={pending ? result.type === 'edit' ? 'Editing image' : 'Generating image' : result.title} aria-busy={Boolean(pending)}>
        <motion.div layout="position" className={studio.resultHeading} transition={{ duration, ease }}>
            <div className="min-w-0">
                {source && <button type="button" className={studio.sourceReference} onClick={() => onJumpToSource(source)} aria-label={`Jump to ${source.sequence ? `image ${source.sequence}: ` : 'source image: '}${source.title}`} title={result.editPrompt ? `${source.title}\nEdit: ${result.editPrompt}` : source.title}>
                    <CornerUpLeft aria-hidden="true" />
                    <img src={source.compressedUrl} alt="" width={24} height={18} loading="lazy" />
                    <span>{result.type === 'edit' ? 'Edited from' : 'Regenerated from'} {source.sequence ? `image ${source.sequence}` : 'original image'}</span>
                </button>}
                {pending && <p role="status" className="sr-only">{result.type === 'edit' ? 'Editing image' : 'Generating image'}</p>}
                {latest && !pending && <span className="sr-only">Most recent image</span>}
                <ResultTitle id={result.id} text={result.title} animate={!pending && result.type === 'generate' && Boolean(animateTitleIds?.has(result.id))} ready={imageReady} played={playedTitles} />
            </div>
            <button type="button" disabled={Boolean(pending)} style={{ visibility: pending ? 'hidden' : undefined }} className={`${actionClass} ${studio.copyTitle}`} aria-label={copied ? 'Copied' : generalImage ? 'Copy image description' : 'Copy video title'} title={copied ? 'Copied' : generalImage ? 'Copy image description' : 'Copy video title'} onClick={() => {
                void navigator.clipboard.writeText(result.title).then(() => setCopied(true)).catch(() => setCopied(false));
            }}>{copied ? <Check className="h-4 w-4" aria-hidden="true" /> : <Copy className="h-4 w-4" aria-hidden="true" />}</button>
        </motion.div>
        {!showEditor && <motion.div layout="position" className={studio.resultFrame} style={frameStyle} transition={{ duration, ease }}>
            <AnimatePresence initial={false}>
                {!imageReady && !imageFailed && <motion.div key="loading" className={studio.resultImageLayer} initial={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration }}>
                    <GeneratingImageAnimation loading embedded aspectRatio={result.aspectRatio} progress={pending?.progress ?? 100} />
                </motion.div>}
            </AnimatePresence>
            {!pending && <ResultImagePreview result={result}>
                <button type="button" className={studio.resultImageButton} aria-label="Enlarge image" disabled={!imageReady}>
                    <motion.img src={result.compressedUrl} alt={result.title} loading="lazy" decoding="async" className={studio.resultImage} initial={{ opacity: 0 }} animate={{ opacity: imageReady ? 1 : 0 }} transition={{ duration }} onLoad={() => setLoadedUrl(result.compressedUrl)} onError={() => setFailedUrl(result.compressedUrl)} />
                </button>
            </ResultImagePreview>}
            {imageFailed && <p role="alert" className={studio.resultImageError}>Preview couldn’t load. <a href={result.url} target="_blank" rel="noopener noreferrer">Open original image</a></p>}
        </motion.div>}
        {editorOpened && !pending && <div className={showEditor ? studio.card : undefined} data-mode="edit" hidden={!showEditor}>
            <ResultImageEditor result={result} visible={showEditor} busy={isEditing} preparing={busy && preparingEdit} userPlan={userPlan} error={editingId === result.id ? editError : null} onDismissError={onDismissEditError} onSubmit={onEdit} />
        </div>}
        <motion.div layout="position" transition={{ duration, ease }} className={studio.resultActions} aria-hidden={pending ? true : undefined}>
            <button type="button" className={actionClass} disabled={Boolean(pending) || busy} aria-expanded={editing} onClick={() => { setEditorOpened(true); setEditing(value => !value); }}><Pencil className="h-4 w-4" aria-hidden="true" />{editing ? 'Done' : 'Edit'}</button>
            {(result.generationDraft || pending) && <>
                <button type="button" className={actionClass} disabled={Boolean(pending) || generationBusy} onClick={() => onRegenerate(result)} title="Generate a new image with these settings"><RotateCcw className="h-4 w-4" aria-hidden="true" />Regenerate</button>
                <button type="button" className={actionClass} disabled={Boolean(pending)} onClick={() => onReusePrompt(result)} title="Restore the original prompt and all settings"><TextCursorInput className="h-4 w-4" aria-hidden="true" />Reuse prompt</button>
            </>}
            <button type="button" className={`${actionClass} ml-auto`} disabled={Boolean(pending)} onClick={() => handleDownload(result.url, result.title)}><Download className="h-4 w-4" aria-hidden="true" />Download</button>
        </motion.div>
    </motion.article>;
});

export default function WorkspaceResults({ results, generating, pendingEdit, pendingInlineEdit, pendingEntries = [], hasEarlier = false, loadingEarlier = false, onLoadEarlier, ...actions }: Props) {
    const [limit, setLimit] = useState(4);
    const [revealedSource, setRevealedSource] = useState<WorkspaceResult | null>(null);
    const [navigation, setNavigation] = useState<{ id: string; request: number } | null>(null);
    const reduceMotion = useReducedMotion();
    const playedTitles = useRef(new Set<string>());
    const scrolledEdit = useRef<string | null>(null);
    useEffect(() => {
        const currentIds = new Set(results.map(result => result.id));
        if (revealedSource) currentIds.add(revealedSource.id);
        for (const id of playedTitles.current) if (!currentIds.has(id)) playedTitles.current.delete(id);
    }, [results, revealedSource]);
    const visible = visibleWorkspaceResults(results, limit);
    const jumpToSource = (source: WorkspaceSource) => {
        if (!visible.some(result => result.id === source.id)) setRevealedSource(results.find(result => result.id === source.id) ?? source);
        setNavigation(previous => ({ id: source.id, request: (previous?.request ?? 0) + 1 }));
    };
    useEffect(() => {
        if (!navigation) return;
        let timeout: ReturnType<typeof setTimeout> | undefined;
        const frame = requestAnimationFrame(() => {
            const target = document.getElementById(`workspace-result-${navigation.id}`);
            target?.scrollIntoView({ behavior: reduceMotion ? 'auto' : 'smooth', block: 'center' });
            target?.focus({ preventScroll: true });
            timeout = setTimeout(() => setNavigation(current => current?.request === navigation.request ? null : current), 1800);
        });
        return () => { cancelAnimationFrame(frame); if (timeout !== undefined) clearTimeout(timeout); };
    }, [navigation, reduceMotion]);
    useEffect(() => {
        const id = pendingInlineEdit?.id;
        if (!id || scrolledEdit.current === id) return;
        const frame = requestAnimationFrame(() => {
            const target = document.getElementById(`workspace-result-${id}`);
            if (!target) return;
            target.scrollIntoView({ behavior: reduceMotion ? 'auto' : 'smooth', block: 'start' });
            target.focus({ preventScroll: true });
            scrolledEdit.current = id;
        });
        return () => cancelAnimationFrame(frame);
    }, [pendingInlineEdit?.id, reduceMotion]);
    const latestResult = results.reduce<WorkspaceResult | undefined>((latest, result) => !latest || (result.sequence ?? 0) >= (latest.sequence ?? 0) ? result : latest, undefined);
    const thread = [...(revealedSource && !visible.some(result => result.id === revealedSource.id) ? [revealedSource] : []), ...visible];
    const localPending = [generating, pendingEdit, pendingInlineEdit].filter((entry): entry is PendingGeneration => Boolean(entry) && !results.some(result => result.id === entry?.id));
    const unfinished = pendingEntries.filter(entry => !results.some(result => result.id === entry.id)).map(entry => ({ ...entry, url: '', compressedUrl: '' }));
    const pendingCards: WorkspaceResult[] = localPending.filter(entry => !unfinished.some(saved => saved.id === entry.id)).map(entry => ({ ...entry, type: entry.type ?? 'generate', url: '', compressedUrl: '' }));
    const cards = [...thread, ...unfinished, ...pendingCards].sort((a, b) => (a.sequence ?? Infinity) - (b.sequence ?? Infinity));
    return <motion.section layout="position" aria-label="Project results" className={studio.results}>
        {(results.length > limit || hasEarlier) && <button type="button" disabled={loadingEarlier} className="mx-auto block text-xs text-white/50 hover:text-white disabled:opacity-40" onClick={() => { if (results.length > limit) setLimit(value => value + 4); else { onLoadEarlier?.(); setLimit(value => value + 20); } }}>{loadingEarlier ? 'Loading earlier results…' : 'Show earlier results'}</button>}
        <AnimatePresence initial={false}>
            {cards.map(result => <ResultCard key={result.id} result={result} playedTitles={playedTitles.current} pending={localPending.find(entry => entry.id === result.id) ?? (unfinished.some(entry => entry.id === result.id) ? { ...result, progress: 0 } : undefined)} source={result.sourceImage ?? results.find(parent => parent.id === result.parentId)} onJumpToSource={jumpToSource} highlighted={navigation?.id === result.id} latest={latestResult?.id === result.id} {...actions} />)}
        </AnimatePresence>
    </motion.section>;
}
