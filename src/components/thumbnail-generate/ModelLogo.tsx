'use client';
import { useState } from 'react';
import { ImagePlus } from 'lucide-react';
import studio from './StudioComposer.module.css';

/** Local provider marks; models without a logo keep a neutral image icon. */
export default function ModelLogo({ src, inline = false, invert = false }: { src?: string; inline?: boolean; invert?: boolean }) {
    const [failedSource, setFailedSource] = useState<string>();
    return <span className={inline ? studio.providerLogoInline : studio.providerLogoTile} aria-hidden="true">
        {src && src !== failedSource
            ? <img src={src} alt="" className={invert ? studio.providerLogoInvert : undefined} width={inline ? 16 : 26} height={inline ? 16 : 26} onError={() => setFailedSource(src)} />
            : <ImagePlus size={inline ? 15 : 22} strokeWidth={1.5} />}
    </span>;
}
