'use client';
import * as Dialog from '@radix-ui/react-dialog';
import { X } from 'lucide-react';
import type { SavedUpload } from '@/lib/api/uploads';
import styles from './Uploads.module.css';
export default function UploadPreview({ image, onClose }: { image: SavedUpload; onClose: () => void }) {
    return <Dialog.Root open onOpenChange={open => { if (!open) onClose(); }}><Dialog.Portal><Dialog.Overlay className={styles.previewOverlay} /><Dialog.Content className={styles.previewDialog}>
        <Dialog.Title className="sr-only">{image.name}</Dialog.Title><Dialog.Description className="sr-only">Full-size uploaded image. Press Escape to close.</Dialog.Description>
        <button type="button" className={styles.previewClose} aria-label="Close image preview" onClick={onClose}><X aria-hidden="true" /></button><img src={image.url} alt={image.name} />
    </Dialog.Content></Dialog.Portal></Dialog.Root>;
}
