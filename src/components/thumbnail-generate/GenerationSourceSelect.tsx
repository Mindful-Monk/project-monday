'use client';

import { FileText, Link2, PenLine, PlayIcon } from 'lucide-react';
import type { InputMode } from './InputModeSelector';
import StudioSelect from './StudioSelect';
import studio from './StudioComposer.module.css';

export default function GenerationSourceSelect({ value, disabled, onChange }: { value: InputMode; disabled?: boolean; onChange: (mode: InputMode) => void }) {
    return <StudioSelect aria-label="Start from" compact align="end" showIndicator={false} className={studio.sourceSelect} value={value} disabled={disabled} onValueChange={next => onChange(next as InputMode)} options={[
        { value: 'videoTitle', label: 'Video title', description: 'Turn a title or topic into a thumbnail', icon: PlayIcon },
        { value: 'prompt', label: 'Description', description: 'Describe the scene you want', icon: PenLine },
        { value: 'script', label: 'Video script', description: 'Find a concept in your script', icon: FileText },
        { value: 'videoLink', label: 'YouTube link', description: 'Start from an existing video', icon: Link2 },
    ]} />;
}
