'use client';
import { useId, useRef, useState, type ReactNode } from 'react';
import dynamic from 'next/dynamic';
import { ArrowUpRight, Loader2 } from 'lucide-react';
import type { useEditDocument } from '@/hooks/useEditDocument';
import { hasEditRequest, type EditAction, type EditDocument } from '@/lib/editDocument';
import UploadInputs from './UploadInputs';
import CreditCost from './CreditCost';
import studio from './StudioComposer.module.css';
import LoadingSkeleton from '@/components/LoadingSkeleton';

const EditImageTools = dynamic(() => import('./EditImageTools'), { loading: () => <LoadingSkeleton variant="editor" label="Loading image tools…" /> });
interface Props {
    mode: 'edit'; images: string[]; onAdd: (files: File[]) => void; onRemove: (index: number) => void;
    onSelectSaved?: (urls: string[]) => void;
    isLoading: boolean; isPreparing?: boolean; imageError?: string | null;
    prompt: string; onPromptChange: (value: string) => void;
    aspectRatio: string; onAspectRatioChange: (value: string) => void; userPlan?: string;
    originalAspectRatio?: string; canRemoveSource?: boolean;
    editor: ReturnType<typeof useEditDocument>;
    feedback?: ReactNode;
    onSubmit: (document?: EditDocument, action?: EditAction) => void | Promise<void>;
}
export default function ImageModeInputs(props: Props) {
    const id = useId();
    const commitEdit = useRef<(() => EditDocument | null) | null>(null);
    const [pendingEntry, setPendingEntry] = useState(false);
    const busy = Boolean(props.isLoading || props.isPreparing), hasImage = props.images.length > 0;
    const originalAspectRatio = props.originalAspectRatio || '16:9';
    const automatic = pendingEntry || hasEditRequest(props.editor.document, '') || props.aspectRatio !== originalAspectRatio;
    const canSend = hasImage && (pendingEntry || hasEditRequest(props.editor.document, props.prompt) || props.aspectRatio !== originalAspectRatio);
    const action = props.isPreparing ? 'Preparing image' : props.isLoading ? 'Editing image' : 'Edit image';
    const send = (document?: EditDocument, action?: EditAction) => {
        if (busy || !hasImage) return;
        const prepared = document ?? (commitEdit.current ? commitEdit.current() : props.editor.document);
        if (prepared && (hasEditRequest(prepared, props.prompt) || props.aspectRatio !== originalAspectRatio)) void props.onSubmit(prepared, action);
    };
    return <form onSubmit={event => { event.preventDefault(); send(); }} aria-busy={busy}>
        <div className={hasImage ? 'grid gap-3 px-4 pt-3 sm:px-5' : 'px-4 pb-4 pt-3 sm:px-5 sm:pb-5'}>
            {hasImage ? <>
                <EditImageTools images={props.images} onAdd={props.onAdd} onRemove={props.onRemove} onSelectSaved={props.onSelectSaved} originalAspectRatio={originalAspectRatio} canRemoveSource={props.canRemoveSource} editor={props.editor} busy={busy} canSend={canSend} onSend={send} commitRef={commitEdit} onPendingChange={setPendingEntry} aspectRatio={props.aspectRatio} onAspectRatioChange={props.onAspectRatioChange} userPlan={props.userPlan} />
                <div className="grid gap-2">
                    <label htmlFor={`${id}-prompt`} className="sr-only">What should change?</label>
                    <textarea id={`${id}-prompt`} value={props.prompt} onChange={event => props.onPromptChange(event.target.value)} required={!automatic} minLength={automatic ? undefined : 3} maxLength={1300} disabled={busy} rows={2} placeholder="Describe an edit, or mark it on the image above…" className="block min-h-[64px] max-h-40 w-full resize-y rounded-[10px] border border-white/[0.08] bg-white/[0.02] px-3 py-2.5 text-[14px] leading-relaxed text-white/85 outline-none placeholder:text-white/30 focus-visible:border-pink-400/40 focus-visible:ring-2 focus-visible:ring-pink-400/10 disabled:opacity-50" />
                    {props.aspectRatio !== originalAspectRatio && <p className={studio.imageSettingSummary}>{props.aspectRatio} output</p>}
                </div>
                {props.imageError && <p role="alert" className={studio.error}>{props.imageError}</p>}
            </> : <UploadInputs images={props.images} limit={7} onAdd={props.onAdd} onRemove={props.onRemove} onSelectSaved={props.onSelectSaved} disabled={busy} error={props.imageError} />}
        </div>
        {props.feedback && <div className="px-4 pt-3 sm:px-5">{props.feedback}</div>}
        {hasImage && <div className="flex items-center justify-end gap-3 px-4 pb-4 pt-3 sm:px-5">
            <CreditCost id={`${id}-cost`} count={1} />
            <button type="submit" disabled={busy || !canSend} className="inline-flex min-h-9 items-center justify-center gap-1.5 rounded-[10px] bg-[#ff2d87] px-3 py-2 text-xs font-medium text-white hover:bg-[#ed257b] disabled:cursor-default disabled:opacity-30 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-pink-400" aria-label={action} aria-describedby={`${id}-cost`} title={`${action} · 1 credit`}>
                {busy ? <Loader2 size={14} className="animate-spin" aria-hidden="true" /> : <ArrowUpRight size={14} aria-hidden="true" />}
                {props.isPreparing ? 'Preparing…' : props.isLoading ? 'Editing…' : 'Apply edit'}
            </button>
        </div>}
    </form>;
}
