'use client';
import { Check, ChevronDown, ScanLine } from 'lucide-react';
import { DropdownMenu, DropdownMenuContent, DropdownMenuLabel, DropdownMenuRadioGroup, DropdownMenuRadioItem, DropdownMenuTrigger } from '@/components/ui/dropdown-menu';
import { getImageCreditCost, type ImageModel, type ImageQuality, type ImageResolution } from '@/lib/imageModels';
import CreditCost from './CreditCost';
import studio from './StudioComposer.module.css';

export default function ImageResolutionPicker({ value, model, quality, onChange, disabled }: {
    value: ImageResolution; model: ImageModel; quality?: ImageQuality; onChange: (value: ImageResolution) => void; disabled?: boolean;
}) {
    return <DropdownMenu modal={false}>
        <DropdownMenuTrigger asChild>
            <button type="button" disabled={disabled} className={`${studio.toolButton} ${studio.imageResolutionSelect}`} aria-label={`Image resolution: ${value}`}>
                <ScanLine size={14} aria-hidden="true" /><span>{value}</span><ChevronDown className="!size-3" aria-hidden="true" />
            </button>
        </DropdownMenuTrigger>
        <DropdownMenuContent side="top" align="start" sideOffset={10} collisionPadding={12} className={studio.ratioMenu}>
            <DropdownMenuLabel className={studio.ratioMenuHeading}>Resolution</DropdownMenuLabel>
            <DropdownMenuRadioGroup value={value} onValueChange={next => {
                const resolution = model.resolutionOptions.find(option => option === next);
                if (!disabled && resolution) onChange(resolution);
            }}>
                {model.resolutionOptions.map(resolution => {
                    const cost = getImageCreditCost(model, quality, resolution);
                    return <DropdownMenuRadioItem key={resolution} value={resolution} showIndicator={false} className={studio.ratioChoice}>
                        <span className={studio.ratioChoiceValue}>{resolution}</span>
                        <span className={`${studio.ratioChoiceHint} text-right`}>{cost === 0 ? 'Free' : <CreditCost count={cost} className={studio.modelPrice} />}</span>
                        <span className={studio.ratioCheck}>{resolution === value && <Check size={15} aria-hidden="true" />}</span>
                    </DropdownMenuRadioItem>;
                })}
            </DropdownMenuRadioGroup>
        </DropdownMenuContent>
    </DropdownMenu>;
}
