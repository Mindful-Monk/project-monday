'use client';

import { useRef, useState } from 'react';
import * as Popover from '@radix-ui/react-popover';
import { Images, Plus, Upload, UploadCloud } from 'lucide-react';
import { useImageDrop } from '@/hooks/useImageDrop';
import UploadLibraryPicker from '@/components/uploads/UploadLibraryPicker';

interface Props {
    limit: number;
    disabled?: boolean;
    onAdd: (files: File[]) => void;
    onSelectSaved?: (urls: string[]) => void;
}

export default function EditReferencePicker({ limit, disabled = false, onAdd, onSelectSaved }: Props) {
    const [open, setOpen] = useState(false), [libraryOpen, setLibraryOpen] = useState(false), [error, setError] = useState('');
    const input = useRef<HTMLInputElement>(null), trigger = useRef<HTMLButtonElement>(null);
    const unavailable = disabled || limit < 1;
    const add = (files: File[]) => {
        if (unavailable || !files.length) return;
        if (files.length > limit) { setError(`Choose up to ${limit} ${limit === 1 ? 'reference' : 'references'}.`); return; }
        onAdd(files); setOpen(false); setError('');
    };
    const drop = useImageDrop({ onFiles: add, disabled: unavailable, mode: 'edit-reference-picker', enabled: open });
    return <>
        <Popover.Root open={open} onOpenChange={value => { setOpen(value); setError(''); }}>
            <Popover.Trigger asChild><button ref={trigger} type="button" disabled={unavailable} title={limit < 1 ? 'All six reference slots are in use' : 'Add a reference from your device or saved uploads'} className="inline-flex min-h-8 items-center gap-1.5 rounded-lg border border-white/10 bg-white/[0.03] px-2.5 py-1.5 text-xs text-white/65 hover:bg-white/[0.06] hover:text-white disabled:cursor-default disabled:opacity-35 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-pink-400"><Plus size={14} aria-hidden="true" />Add reference</button></Popover.Trigger>
            <Popover.Portal><Popover.Content align="end" sideOffset={8} collisionPadding={12} {...drop.handlers} aria-label="Add reference options" data-edit-reference-picker className="relative z-[110] grid w-[min(300px,calc(100vw-24px))] gap-3 rounded-xl border border-white/10 bg-[#161618] p-3.5 text-white shadow-2xl outline-none" onCloseAutoFocus={event => { if (libraryOpen) event.preventDefault(); }}>
                <div className="flex items-center justify-between gap-3"><h3 className="text-xs font-medium text-white/85">Add a reference</h3><span className="text-[10px] text-white/40">{limit} {limit === 1 ? 'slot' : 'slots'} left</span></div>
                <div className="flex flex-wrap items-center gap-2">
                    <button type="button" disabled={unavailable} onClick={() => { if (!unavailable) input.current?.click(); }} className="inline-flex min-h-9 items-center gap-1.5 rounded-lg bg-[#ededee] px-3 py-2 text-xs font-medium text-[#19191c] hover:bg-white disabled:opacity-35 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-pink-400"><Upload size={14} aria-hidden="true" />From device</button>
                    {onSelectSaved && <button type="button" disabled={unavailable} onClick={() => { if (unavailable) return; setLibraryOpen(true); setOpen(false); }} className="inline-flex min-h-9 items-center gap-1.5 rounded-lg border border-white/10 px-3 py-2 text-xs text-white/65 hover:bg-white/5 disabled:opacity-35"><Images size={14} aria-hidden="true" />Your uploads</button>}
                </div>
                <div className={`flex min-h-20 items-center justify-center gap-2 rounded-lg border border-dashed px-3 py-4 text-xs ${drop.hovering ? 'border-pink-400/50 bg-pink-400/5 text-pink-300' : 'border-white/15 text-white/45'}`}><UploadCloud size={18} aria-hidden="true" /><span>Drop reference images here</span></div>
                <p className="text-[10px] text-white/35">JPG, PNG or WebP · 10 MB max per image</p>
                {error && <p role="alert" className="text-xs text-rose-300">{error}</p>}
            </Popover.Content></Popover.Portal>
        </Popover.Root>
        <input ref={input} type="file" accept="image/jpeg,image/png,image/webp" multiple={limit > 1} hidden disabled={unavailable} aria-label="Upload reference images" onChange={event => { add(Array.from(event.target.files || [])); event.target.value = ''; }} />
        {libraryOpen && onSelectSaved && <UploadLibraryPicker open={libraryOpen} onOpenChange={setLibraryOpen} limit={limit} onSelect={images => { if (!unavailable) onSelectSaved(images.map(image => image.url)); }} restoreFocus={() => { if (trigger.current?.disabled) trigger.current.closest<HTMLElement>('[data-edit-references]')?.focus(); else trigger.current?.focus(); }} />}
    </>;
}
