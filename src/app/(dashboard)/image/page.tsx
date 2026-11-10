import type { Metadata } from 'next';
import ProjectStudio from '@/components/thumbnail-generate/ProjectStudio';

export const metadata: Metadata = {
    title: 'AI Image Generator',
    description: 'Turn your ideas into images with your choice of AI model.',
    robots: { index: false, follow: false },
};

export default function ImagePage() {
    return <ProjectStudio kind="image" />;
}
