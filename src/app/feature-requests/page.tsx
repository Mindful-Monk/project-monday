import type { Metadata } from 'next';
import CommunityBoard from '@/components/CommunityBoard';

export const metadata: Metadata = {
    title: 'Feature Requests — NeamX Community Roadmap',
    description: 'Suggest features, vote on creator ideas, and follow the official NeamX roadmap.',
    alternates: { canonical: '/feature-requests' },
};

export default function FeatureRequestsPage() {
    return <CommunityBoard kind="feature" />;
}