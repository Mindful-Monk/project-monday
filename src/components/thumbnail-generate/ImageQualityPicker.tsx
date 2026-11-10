'use client';
import { Check, ChevronDown, Gem } from 'lucide-react';
import { DropdownMenu, DropdownMenuContent, DropdownMenuLabel, DropdownMenuRadioGroup, DropdownMenuRadioItem, DropdownMenuTrigger } from '@/components/ui/dropdown-menu';
import { getImageCreditCost, IMAGE_QUALITY_LABELS, type ImageModel, type ImageQuality, type ImageResolution } from '@/lib/imageModels';
import studio from './StudioComposer.module.css';
import CreditCost from './CreditCost';

export default function ImageQualityPicker({ value, model, resolution, onChange, disabled }: {
    value: ImageQuality; model: ImageModel; resolution?: ImageResolution; onChange: (value: ImageQuality) => void; disabled?: boolean;
}) {
    const options = model.qualityOptions;
    return <DropdownMenu modal={false}>
        <DropdownMenuTrigger asChild>
            <button type="button" disabled={disabled} className={`${studio.toolButton} ${studio.imageQualitySelect}`} aria-label={`Image quality: ${IMAGE_QUALITY_LABELS[value]}`}>
                <Gem size={14} aria-hidden="true" /><span>{IMAGE_QUALITY_LABELS[value]}</span><ChevronDown className="!size-3" aria-hidden="true" />
            </button>
        </DropdownMenuTrigger>
        <DropdownMenuContent side="top" align="start" sideOffset={10} collisionPadding={12} className={studio.ratioMenu}>
            <DropdownMenuLabel className={studio.ratioMenuHeading}>Image quality</DropdownMenuLabel>
            <DropdownMenuRadioGroup value={value} onValueChange={next => {
                const quality = options.find(option => option === next);
                if (!disabled && quality) onChange(quality);
            }}>
                {options.map(quality => {
                    const cost = getImageCreditCost(model, quality, resolution);
                    return <DropdownMenuRadioItem key={quality} value={quality} showIndicator={false} className={studio.ratioChoice}>
                        <span className={studio.ratioChoiceValue}>{IMAGE_QUALITY_LABELS[quality]}</span>
                        <span className={`${studio.ratioChoiceHint} text-right`}>{cost === 0 ? 'Free' : <CreditCost count={cost} className={studio.modelPrice} />}</span>
                        <span className={studio.ratioCheck}>{quality === value && <Check size={15} aria-hidden="true" />}</span>
                    </DropdownMenuRadioItem>;
                })}
            </DropdownMenuRadioGroup>
        </DropdownMenuContent>
    </DropdownMenu>;
}
