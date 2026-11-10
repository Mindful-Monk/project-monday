'use client';

import React, { useEffect, useState, type CSSProperties } from 'react';
import * as Dialog from '@radix-ui/react-dialog';
import { X, Download, Calendar, Layers, Crop, ChevronDown, ImageOff, Loader2 } from 'lucide-react';
import { useSession } from 'next-auth/react';
import type { ImageData } from '@/types';
import SuperUserControls from './SuperUserControls';
import { useDownload } from '@/hooks/useDownload';
import LikeButton from './LikeButton';
import styles from './ImageModal.module.css';
import { getImageAspectRatio } from '@/lib/imagePreviewLayout';

interface ImageModalProps {
    image: ImageData;
    isOpen: boolean;
    onClose: () => void;
    onLikeChange?: (imageId: string, liked: boolean, likeCount: number) => void;
}

function ThumbnailPreview({ image, title }: { image: ImageData; title: string }) {
    const [original, setOriginal] = useState(false);
    const [loaded, setLoaded] = useState(false);
    const [failed, setFailed] = useState(false);
    const [attempt, setAttempt] = useState(0);
    const [ratio, setRatio] = useState(getImageAspectRatio(image.aspectRatio));
    const source = !original && image.compressedUrl ? image.compressedUrl : image.url;

    return <div className={styles.previewFrame} style={{ '--preview-ratio': ratio } as CSSProperties}>
        {!failed && <img key={attempt} src={source} alt={title} className={styles.previewImage} data-loaded={loaded || undefined}
            onLoad={event => {
                const { naturalWidth, naturalHeight } = event.currentTarget;
                if (naturalWidth && naturalHeight) setRatio(naturalWidth / naturalHeight);
                setLoaded(true);
            }}
            onError={() => {
                if (!original && image.compressedUrl && image.compressedUrl !== image.url) { setOriginal(true); setLoaded(false); }
                else setFailed(true);
            }} />}
        {!loaded && !failed && <div className={styles.previewStatus} role="status"><Loader2 size={20} className={styles.spinner} aria-hidden="true" /><span>Loading preview…</span></div>}
        {failed && <div className={styles.previewStatus} role="status"><ImageOff size={24} aria-hidden="true" /><p>Preview unavailable</p><button type="button" onClick={() => { setFailed(false); setLoaded(false); setAttempt(value => value + 1); }}>Try again</button></div>}
    </div>;
}

const ImageModal: React.FC<ImageModalProps> = ({ image, isOpen, onClose, onLikeChange }) => {
    const { data: session } = useSession();
    const { handleDownload } = useDownload();
    const [resolvedStyle, setResolvedStyle] = useState<{ id: string; name: string } | null>(null);
    const styleIsId = /^[0-9a-fA-F]{24}$/.test(image.style || '');
    const styleName = styleIsId ? resolvedStyle?.id === image.style ? resolvedStyle.name : 'Saved style' : image.style;

    useEffect(() => {
        if (!isOpen || !styleIsId) return;
        const controller = new AbortController();
        void fetch(`/api/styles/${image.style}`, { signal: controller.signal }).then(async response => {
            let name = 'Saved style';
            if (response.status === 404) name = 'Deleted style';
            else if (response.status === 403) name = 'Private style';
            else if (response.ok) {
                const json = await response.json();
                if (json.success && typeof json.data?.name === 'string') name = json.data.name;
            }
            if (!controller.signal.aborted) setResolvedStyle({ id: image.style, name });
        }).catch(() => { /* Keep the readable fallback if this style is unavailable. */ });
        return () => controller.abort();
    }, [isOpen, image.style, styleIsId]);

    if (!isOpen) return null;
    const title = image.videoTitle?.trim() || 'Untitled thumbnail';
    const model = image.modelVersion?.replace('V4_mini', 'V4 Mini').replace('V2_Fast', 'V2 Fast');
    const createdAt = new Date(image.createdAt);
    const date = Number.isFinite(createdAt.getTime()) ? createdAt.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }) : null;
    const details = [
        ['Thumbnail text', image.textOnThumbnail],
        ['Person', image.includePerson === 'yes' ? 'Included' : image.includePerson === 'no' ? 'Not included' : image.includePerson === 'auto' ? 'Automatic' : image.includePerson],
        ['Style', styleName],
        ['Instructions', image.customInstruction],
    ].filter(([, value]) => value != null && value !== '');

    return <Dialog.Root open={isOpen} onOpenChange={open => { if (!open) onClose(); }}>
        <Dialog.Portal>
            <Dialog.Overlay className={styles.overlay} />
            <Dialog.Content className={styles.modal}>
                <Dialog.Close asChild><button type="button" className={styles.close} aria-label="Close preview"><X size={18} aria-hidden="true" /></button></Dialog.Close>
                <div className={styles.body}>
                    <div className={styles.previewPane}><ThumbnailPreview key={image._id} image={image} title={title} /></div>
                    <div className={styles.sidebar}>
                        <div className={styles.info}>
                            <Dialog.Title className={styles.title} title={title}>{title}</Dialog.Title>
                            <Dialog.Description className={styles.creator}>Created by <span>{image.author?.name?.trim() || 'You'}</span></Dialog.Description>
                            <dl className={styles.metadata}>
                                {model && <div><dt><Layers size={14} aria-hidden="true" />AI model</dt><dd><span className={styles.model}>{model}</span></dd></div>}
                                {image.aspectRatio && <div><dt><Crop size={14} aria-hidden="true" />Format</dt><dd>{image.aspectRatio}</dd></div>}
                                {date && <div><dt><Calendar size={14} aria-hidden="true" />Created</dt><dd><time dateTime={createdAt.toISOString()}>{date}</time></dd></div>}
                            </dl>
                            {details.length > 0 && <details key={image._id} className={styles.details}>
                                <summary>Generation details<ChevronDown size={14} aria-hidden="true" /></summary>
                                <dl className={styles.detailList}>{details.map(([label, value]) => <div key={label}><dt>{label}</dt><dd>{value}</dd></div>)}</dl>
                            </details>}
                            {session?.user.isSuperUser && <SuperUserControls image={image} />}
                        </div>
                        <div className={styles.actions}>
                            <button type="button" onClick={() => void handleDownload(image.url, title)} className={styles.download}><Download size={17} aria-hidden="true" />Download thumbnail</button>
                            <LikeButton key={image._id} imageId={image._id} initialLiked={image.isLikedByCurrentUser} initialCount={image.likeCount}
                                onLikeChange={(liked, count) => onLikeChange?.(image._id, liked, count)} variant="modal" />
                        </div>
                    </div>
                </div>
            </Dialog.Content>
        </Dialog.Portal>
    </Dialog.Root>;
};

export default ImageModal;
