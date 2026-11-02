'use client';
import * as Dialog from '@radix-ui/react-dialog';
import dynamic from 'next/dynamic';
import { X } from 'lucide-react';
import LoadingSkeleton from '@/components/LoadingSkeleton';
import type { SavedUpload } from '@/lib/api/uploads';
import styles from './Uploads.module.css';
const UploadLibrary = dynamic(() => import('./UploadLibrary'), {
    loading: () => <div className={styles.library} aria-busy="true">
        <header className={styles.header}><div><h2>Your uploads</h2><p>Choose saved images to use in this project.</p></div></header>
        <LoadingSkeleton variant="images" label="Loading uploads…" />
    </div>,
});
export default function UploadLibraryPicker({ open, onOpenChange, onSelect, limit, maxBytes, restoreFocus }: { open: boolean; onOpenChange: (value: boolean) => void; onSelect: (images: SavedUpload[]) => void; limit: number; maxBytes?: number; restoreFocus?: () => void }) {
    return <Dialog.Root open={open} onOpenChange={onOpenChange}><Dialog.Portal><Dialog.Overlay className={styles.overlay} /><Dialog.Content className={styles.dialog} onCloseAutoFocus={event => { if (restoreFocus) { event.preventDefault(); restoreFocus(); } }}>
        <Dialog.Title className="sr-only">Your uploads</Dialog.Title><Dialog.Description className="sr-only">Choose saved images to use in this project.</Dialog.Description>
        <Dialog.Close asChild><button type="button" className={`${styles.iconButton} absolute right-4 top-4 z-10`} aria-label="Close uploads"><X aria-hidden="true" /></button></Dialog.Close>
        <UploadLibrary picker limit={limit} maxBytes={maxBytes} onSelect={images => { onSelect(images); onOpenChange(false); }} />
    </Dialog.Content></Dialog.Portal></Dialog.Root>;
}
