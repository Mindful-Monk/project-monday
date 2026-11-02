'use client';

import type { ReactNode } from 'react';
import * as Dialog from '@radix-ui/react-dialog';
import { X } from 'lucide-react';
import type { WorkspaceResult } from '@/lib/thumbnailWorkspace';
import studio from './StudioComposer.module.css';

export default function ResultImagePreview({ result, children }: { result: WorkspaceResult; children: ReactNode }) {
    const [width, height] = result.aspectRatio.split(':').map(Number);
    const ratio = width > 0 && height > 0 ? width / height : 16 / 9;
    return <Dialog.Root>
        <Dialog.Trigger asChild>{children}</Dialog.Trigger>
        <Dialog.Portal>
            <Dialog.Overlay className={studio.imageDialogOverlay} />
            <Dialog.Content className={studio.imageDialogContent}>
                <Dialog.Title className="sr-only">{result.title}</Dialog.Title>
                <Dialog.Description className="sr-only">Full-size thumbnail preview. Press Escape to close.</Dialog.Description>
                <Dialog.Close className={studio.imageDialogClose} aria-label="Close image preview"><X aria-hidden="true" /></Dialog.Close>
                <div className={studio.imageDialogCanvas} style={{ aspectRatio: ratio, width: `min(1280px, calc(100vw - 32px), calc((100dvh - 64px) * ${ratio}))` }}>
                    <img src={result.compressedUrl} alt="" className={studio.imageDialogImage} />
                    <img src={result.url} alt={result.title} decoding="async" className={studio.imageDialogImage} style={{ opacity: 0 }} onLoad={event => { event.currentTarget.style.opacity = '1'; }} />
                </div>
            </Dialog.Content>
        </Dialog.Portal>
    </Dialog.Root>;
}
