'use client';
import { useRef, useState } from 'react';
import { Images } from 'lucide-react';
import type { SavedUpload } from '@/lib/api/uploads';
import Picker from './UploadLibraryPicker';
const buttonStyles = 'inline-flex min-h-8 shrink-0 items-center justify-center gap-1.5 whitespace-nowrap rounded-[10px] border border-white/[0.09] bg-white/[0.03] px-2.5 py-[7px] text-xs leading-[1.4] text-white/65 enabled:cursor-pointer enabled:hover:bg-white/[0.07] enabled:hover:text-white disabled:cursor-default disabled:opacity-35 focus-visible:outline-2 focus-visible:outline-offset-3 focus-visible:outline-white/70';
export default function UploadLibraryButton({ onSelect, limit = 1, disabled = false, label = 'Your uploads', maxBytes, className }: { onSelect: (images: SavedUpload[]) => void; limit?: number; disabled?: boolean; label?: string; maxBytes?: number; className?: string }) {
    const [open, setOpen] = useState(false);
    const trigger = useRef<HTMLButtonElement>(null);
    return <>
        <button ref={trigger} type="button" disabled={disabled || limit < 1}
            className={[buttonStyles, className].filter(Boolean).join(' ')} onClick={() => setOpen(true)}>
            <Images size={15} className="block size-[15px] shrink-0" aria-hidden="true" />
            <span>{label}</span>
        </button>
        {open && <Picker open={open} onOpenChange={setOpen} limit={limit} onSelect={onSelect} maxBytes={maxBytes} restoreFocus={() => trigger.current?.focus()} />}
    </>;
}
