'use client';
import { useState } from 'react';
import { useEditDocument } from '@/hooks/useEditDocument';
import { useUploadDraft } from '@/hooks/useUploadDraft';
import { useImageDrop } from '@/hooks/useImageDrop';
import { useToast } from '@/context/ToastContext';
import type { WorkspaceResult } from '@/lib/thumbnailWorkspace';
import type { InlineEditOptions } from '@/lib/editDocument';
import type { JobError } from '@/hooks/useJobPolling';
import ImageModeInputs from './ImageModeInputs';

interface Props {
    result: WorkspaceResult; visible: boolean; busy: boolean; preparing?: boolean; userPlan?: string;
    error: JobError | null; onDismissError: () => void;
    onSubmit: (result: WorkspaceResult, prompt: string, options: InlineEditOptions) => void | Promise<void>;
}

export default function ResultImageEditor({ result, visible, busy, preparing, userPlan, error, onDismissError, onSubmit }: Props) {
    const [prompt, setPrompt] = useState(''), [aspectRatio, setAspectRatio] = useState(result.aspectRatio);
    const editor = useEditDocument();
    const toast = useToast();
    const references = useUploadDraft(6, toast.showError);
    const drop = useImageDrop({ onFiles: references.add, disabled: busy || references.images.length >= 6, mode: `result-${result.id}`, enabled: visible });
    return <div hidden={!visible} className="relative" {...drop.handlers}>
        <ImageModeInputs mode="edit" images={[result.url, ...references.images]} canRemoveSource={false}
            onAdd={references.add} onSelectSaved={references.addSaved} onRemove={index => { if (index > 0) references.remove(index - 1); }}
            editor={editor} prompt={prompt} onPromptChange={setPrompt} aspectRatio={aspectRatio} onAspectRatioChange={setAspectRatio}
            originalAspectRatio={result.aspectRatio} userPlan={userPlan} isLoading={busy && !preparing} isPreparing={preparing}
            imageError={references.error} feedback={error && <div role="alert" className="flex items-start justify-between gap-3 rounded-xl border border-red-400/15 bg-red-400/[0.05] px-3 py-2.5 text-xs text-red-200/90"><p className="break-words leading-relaxed">{error.message}</p><button type="button" onClick={onDismissError} className="shrink-0 rounded-md px-1 text-white/60 hover:text-white focus-visible:outline-2 focus-visible:outline-pink-400">Dismiss</button></div>}
            onSubmit={(document = editor.document, action) => onSubmit(result, prompt, { document, references: [...references.images], aspectRatio, action })} />
        {drop.hovering && <div role="status" className="pointer-events-none absolute inset-0 z-20 grid place-items-center rounded-xl border border-pink-400/40 bg-[#121214]/90 px-6 text-center text-sm text-pink-200">{busy ? 'Wait for this edit to finish' : references.images.length >= 6 ? 'All reference slots are in use' : 'Drop images to add references'}</div>}
    </div>;
}
