'use client';

import { useEffect, useRef, useState, type DragEvent } from 'react';

interface DropOptions {
    onFiles: (files: File[]) => void;
    onHoverChange: (hovering: boolean) => void;
    isDisabled: () => boolean;
}

/** One drop owner prevents nested controls and portaled popups from adding files twice. */
export function createImageDropController({ onFiles, onHoverChange, isDisabled }: DropOptions) {
    let depth = 0;
    let hovering = false;
    const setHover = (next: boolean) => {
        if (hovering === next) return;
        hovering = next;
        onHoverChange(next);
    };
    const reset = () => { depth = 0; setHover(false); };
    const inside = (event: DragEvent<HTMLElement>) => event.currentTarget.contains(event.target as Node);
    const files = (event: DragEvent<HTMLElement>) => Array.from(event.dataTransfer.types).includes('Files') || event.dataTransfer.files.length > 0;
    const prevent = (event: DragEvent<HTMLElement>) => { event.preventDefault(); event.stopPropagation(); };
    return {
        reset,
        handlers: {
            onDragEnter(event: DragEvent<HTMLElement>) {
                if (!inside(event) || !files(event)) return;
                prevent(event); depth++; setHover(true);
            },
            onDragOver(event: DragEvent<HTMLElement>) {
                if (!inside(event) || !files(event)) return;
                prevent(event);
                event.dataTransfer.dropEffect = isDisabled() ? 'none' : 'copy';
                setHover(true);
            },
            onDragLeave(event: DragEvent<HTMLElement>) {
                if (!inside(event) || !hovering) return;
                prevent(event);
                depth = Math.max(0, depth - 1);
                if (!depth) setHover(false);
            },
            onDrop(event: DragEvent<HTMLElement>) {
                if (!inside(event) || !files(event)) return;
                prevent(event); reset();
                const dropped = Array.from(event.dataTransfer.files);
                if (!isDisabled() && dropped.length) onFiles(dropped);
            },
        },
    };
}

export function useImageDrop({ onFiles, disabled, mode, enabled = true }: { onFiles: (files: File[]) => void; disabled: boolean; mode: string; enabled?: boolean }) {
    const [hovering, setHovering] = useState(false);
    const latest = useRef({ onFiles, disabled });
    latest.current = { onFiles, disabled };
    const controller = useRef<ReturnType<typeof createImageDropController> | null>(null);
    if (!controller.current) controller.current = createImageDropController({
        onFiles: files => latest.current.onFiles(files),
        isDisabled: () => latest.current.disabled,
        onHoverChange: setHovering,
    });
    const drop = controller.current;
    useEffect(() => { drop.reset(); }, [drop, mode, disabled, enabled]);
    useEffect(() => {
        if (!enabled) return;
        const reset = () => drop.reset();
        const cancel = (event: KeyboardEvent) => { if (event.key === 'Escape') reset(); };
        window.addEventListener('drop', reset);
        window.addEventListener('dragend', reset);
        window.addEventListener('blur', reset);
        window.addEventListener('keydown', cancel);
        return () => {
            window.removeEventListener('drop', reset);
            window.removeEventListener('dragend', reset);
            window.removeEventListener('blur', reset);
            window.removeEventListener('keydown', cancel);
        };
    }, [drop, enabled]);
    return { hovering, handlers: drop.handlers };
}
