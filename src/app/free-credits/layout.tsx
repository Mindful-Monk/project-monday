import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: "Get Free Thumbnail Credits — NeamX Rewards",
  description: "Earn free AI thumbnail credits on NeamX. Complete simple tasks and generate more thumbnails at no cost.",
  alternates: { canonical: "https://neamx.com/free-credits" },
};

export default function FreeCreditsLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <>{children}</>;
}
