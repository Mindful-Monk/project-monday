import type { Metadata } from 'next';
export const metadata: Metadata = { title: 'Your uploads | NeamX', robots: { index: false, follow: false } };
export default function UploadsLayout({ children }: { children: React.ReactNode }) { return children; }
