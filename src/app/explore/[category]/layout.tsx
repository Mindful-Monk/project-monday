import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: "Explore AI Thumbnails — Browse Styles by Niche | NeamX",
  description: "Browse thousands of AI-generated thumbnails by niche — Gaming, Vlogs, Fitness, Tech, Finance, Reels. Get inspired and generate your own in 60 seconds.",
  alternates: { canonical: "https://neamx.com/explore/all" },
};

export default function ExploreCategoryLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <>{children}</>;
}
