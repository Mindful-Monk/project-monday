import type { SVGProps } from 'react';

/** A filled sparkle pair matching the credit mark used throughout the studio. */
export default function CreditIcon(props: SVGProps<SVGSVGElement>) {
    return <svg viewBox="0 0 24 24" fill="currentColor" stroke="none" aria-hidden="true" focusable="false" {...props}>
        <path d="M15 1c1.1 5.35 2.65 6.9 8 8-5.35 1.1-6.9 2.65-8 8-1.1-5.35-2.65-6.9-8-8 5.35-1.1 6.9-2.65 8-8Z" />
        <path d="M5.5 14c.6 2.95 1.55 3.9 4.5 4.5-2.95.6-3.9 1.55-4.5 4.5-.6-2.95-1.55-3.9-4.5-4.5 2.95-.6 3.9-1.55 4.5-4.5Z" />
    </svg>;
}
