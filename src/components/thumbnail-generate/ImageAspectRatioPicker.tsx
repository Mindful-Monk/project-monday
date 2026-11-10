'use client';
import { Check, ChevronDown, Scan } from 'lucide-react';
import { DropdownMenu, DropdownMenuContent, DropdownMenuLabel, DropdownMenuRadioGroup, DropdownMenuRadioItem, DropdownMenuTrigger } from '@/components/ui/dropdown-menu';
import studio from './StudioComposer.module.css';

const names: Record<string, string> = {
    '1:1': 'Square', '3:2': 'Classic landscape', '2:3': 'Classic portrait',
    '16:9': 'Widescreen', '9:16': 'Vertical', '4:3': 'Landscape', '3:4': 'Portrait', '21:9': 'Ultrawide',
};

function RatioShape({ ratio, compact = false }: { ratio: string; compact?: boolean }) {
    const [rawWidth, rawHeight] = ratio.split(':').map(Number);
    const width = rawWidth > 0 ? rawWidth : 1, height = rawHeight > 0 ? rawHeight : 1;
    const longest = Math.max(width, height) || 1;
    const size = compact ? 16 : 25;
    return <span className={compact ? studio.ratioGlyph : studio.ratioShapeTile} aria-hidden="true"><span style={{ width: size * width / longest, height: size * height / longest }} /></span>;
}

export default function ImageAspectRatioPicker({ value, options, onChange, disabled, providerDefault = false }: {
    value: string; options: readonly string[]; onChange: (value: string) => void; disabled?: boolean; providerDefault?: boolean;
}) {
    return <DropdownMenu modal={false}>
        <DropdownMenuTrigger asChild>
            <button type="button" disabled={disabled || providerDefault} className={`${studio.toolButton} ${studio.imageRatioSelect}`} aria-label={`Aspect ratio: ${providerDefault ? 'model default' : value}`} title={providerDefault ? 'This model chooses its own image dimensions.' : undefined}>
                {providerDefault ? <Scan size={16} aria-hidden="true" /> : <RatioShape ratio={value} compact />}<span>{providerDefault ? 'Default' : value}</span><ChevronDown className="!size-3" aria-hidden="true" />
            </button>
        </DropdownMenuTrigger>
        <DropdownMenuContent side="top" align="start" sideOffset={10} collisionPadding={12} className={studio.ratioMenu}>
            <DropdownMenuLabel className={studio.ratioMenuHeading}>Aspect ratio</DropdownMenuLabel>
            <DropdownMenuRadioGroup value={value} onValueChange={next => { if (!disabled && options.includes(next)) onChange(next); }}>
                {options.map(ratio => <DropdownMenuRadioItem key={ratio} value={ratio} textValue={`${ratio} ${names[ratio] || ''}`} showIndicator={false} className={studio.ratioChoice}>
                    <RatioShape ratio={ratio} /><span className={studio.ratioChoiceValue}>{ratio}</span><span className={studio.ratioChoiceHint}>{names[ratio]}</span>
                    <span className={studio.ratioCheck}>{ratio === value && <Check size={15} aria-hidden="true" />}</span>
                </DropdownMenuRadioItem>)}
            </DropdownMenuRadioGroup>
        </DropdownMenuContent>
    </DropdownMenu>;
}
