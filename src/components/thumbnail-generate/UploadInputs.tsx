'use client';
import { useId, useRef } from 'react';
import { ImagePlus, Plus, Upload, X } from 'lucide-react';
import studio from './StudioComposer.module.css';
import UploadLibraryButton from '@/components/uploads/UploadLibraryButton';
interface Props {
    images: string[]; limit: number;
    onAdd: (files: File[]) => void; onRemove: (index: number) => void;
    onSelectSaved?: (urls: string[]) => void;
    disabled?: boolean; error?: string | null;
}
export default function UploadInputs({ images, limit, onAdd, onRemove, onSelectSaved, disabled, error }: Props) {
    const input = useRef<HTMLInputElement>(null);
    const id = useId();
    const hasImage = images.length > 0;
    const canAdd = images.length < limit;
    return <div>
        {hasImage ? <div className={studio.imagePreviews}>
            {images.map((url, index) => <div key={url} className={studio.imagePreview} data-source={index === 0}>
                <img src={url} alt={index === 0 ? 'Uploaded source image' : `Reference ${index}`} draggable={false} />
                <button type="button" disabled={disabled} aria-label={`Remove image ${index + 1}`} onClick={() => onRemove(index)} className={studio.imageRemove}><X className="h-3 w-3" aria-hidden="true" /></button>
                {limit > 1 && <span className={studio.imagePreviewLabel}>{index === 0 ? 'Original' : 'Reference'}</span>}
            </div>)}
            {canAdd && <button type="button" disabled={disabled} onClick={() => input.current?.click()} className={studio.addImageButton} aria-describedby={`${id}-hint`}>
                <Plus className="h-4 w-4" aria-hidden="true" /><span>Add reference</span>
            </button>}
        </div> : <div role="group" aria-labelledby={`${id}-title`} className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-dashed border-white/[0.13] bg-white/[0.02] p-4 sm:p-5">
            <div className="flex min-w-0 items-center gap-3">
                <span className="inline-flex size-10 shrink-0 items-center justify-center rounded-xl border border-white/[0.08] bg-white/[0.03] text-white/55"><ImagePlus size={20} strokeWidth={1.5} aria-hidden="true" /></span>
                <div className="min-w-0"><h3 id={`${id}-title`} className="text-sm font-medium text-white/85">Choose an image to edit</h3><p className="mt-1 text-xs leading-relaxed text-white/45">Drop it here, then tell us what to change.</p></div>
            </div>
            <div className="flex flex-wrap items-center gap-2">
                <button type="button" disabled={disabled || !canAdd} onClick={() => input.current?.click()}
                    aria-describedby={`${id}-hint${error ? ` ${id}-error` : ''}`} aria-invalid={Boolean(error)} className="inline-flex min-h-9 items-center justify-center gap-1.5 rounded-[10px] border border-white/10 bg-[#ededee] px-3 py-2 text-xs font-medium leading-[1.4] text-[#19191c] hover:bg-white disabled:cursor-default disabled:opacity-35 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-pink-400">
                    <Upload size={14} aria-hidden="true" />Upload image
                </button>
                {onSelectSaved && <UploadLibraryButton className="min-h-9" disabled={disabled} limit={limit - images.length} onSelect={selected => onSelectSaved(selected.map(image => image.url))} />}
            </div>
        </div>}
        {hasImage && onSelectSaved && <UploadLibraryButton disabled={disabled} limit={limit - images.length} onSelect={selected => onSelectSaved(selected.map(image => image.url))} />}
        <input ref={input} type="file" accept="image/jpeg,image/png,image/webp" multiple={limit > 1} aria-label={'Upload image to edit and optional references'} className="hidden" disabled={disabled || !canAdd}
            onChange={event => { if (!disabled && canAdd) onAdd(Array.from(event.target.files ?? [])); event.target.value = ''; }} />
        {error && <p id={`${id}-error`} role="alert" className={studio.error}>{error}</p>}
        <p id={`${id}-hint`} className={hasImage ? studio.fileHint : 'mt-2 text-[10px] leading-relaxed text-white/35'}>{hasImage && limit > 1 ? `${images.length - 1}/${limit - 1} references · ` : ''}JPG, PNG or WebP · up to 10 MB</p>
    </div>;
}
