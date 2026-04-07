import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Login to NeamX - AI Thumbnail Maker for YouTube Creators",
  description:
    "Join 500,000+ YouTube creators using NeamX to create viral thumbnails with AI. Sign in to access powerful design tools, video templates, and creative resources.",
  openGraph: {
    title: "NeamX - AI Thumbnail Maker for YouTube Creators",
    description:
      "Transform your YouTube thumbnails with AI-powered design tools. Get more clicks, more views, and grow faster.",
    url: "https://neamx.com/login",
  },
  keywords:
    "YouTube thumbnail maker login, AI thumbnail generator, NeamX login, creator tools sign in",
};

export default function LoginLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <>{children}</>;
}
