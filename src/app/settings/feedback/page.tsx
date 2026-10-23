import type { Metadata } from 'next';
import CommunityBoard from '@/components/CommunityBoard';
export const metadata: Metadata = { title: 'Feedback', description: 'Share your feedback and rate your NeamX experience.', alternates: { canonical: '/settings/feedback' } };
export default function FeedbackPage() { return <CommunityBoard kind="feedback" />; }
