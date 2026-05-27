import type { Metadata } from "next";
import ThumbnailDownloaderLanding from "./ThumbnailDownloaderLanding";

export const metadata: Metadata = {
  title: "Free YouTube Thumbnail Downloader — HD Quality | NeamX",
  description:
    "Download YouTube video thumbnails in full HD quality. Get thumbnails in 5 sizes (1280x720, 640x480, 480x360, 320x180, 120x90). Free, instant, no signup required.",
  keywords:
    "youtube thumbnail downloader, download youtube thumbnail, youtube thumbnail grabber, youtube video thumbnail download, yt thumbnail downloader, youtube thumbnail saver, download thumbnail from youtube, youtube thumbnail download hd, youtube thumbnail extractor, get youtube thumbnail, save youtube thumbnail, youtube thumbnail size, youtube thumbnail resolution",
  authors: [{ name: "NeamX" }],
  creator: "NeamX",
  publisher: "NeamX",
  alternates: {
    canonical: "https://neamx.com/youtube-thumbnail-downloader",
  },
  openGraph: {
    title: "Free YouTube Thumbnail Downloader — HD Quality | NeamX",
    description:
      "Download any YouTube video thumbnail in full HD. Get 5 sizes instantly — no signup, completely free.",
    url: "https://neamx.com/youtube-thumbnail-downloader",
    siteName: "NeamX",
    images: [
      {
        url: "/og-image.webp",
        width: 1200,
        height: 630,
        alt: "NeamX YouTube Thumbnail Downloader — Download HD Thumbnails",
      },
    ],
    locale: "en_US",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "Free YouTube Thumbnail Downloader — HD Quality | NeamX",
    description:
      "Download any YouTube thumbnail in 5 sizes. Free, instant, no signup.",
    images: ["/og-image.webp"],
    creator: "@neamxai",
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-video-preview": -1,
      "max-image-preview": "large",
      "max-snippet": -1,
    },
  },
};

// JSON-LD — SoftwareApplication
const jsonLd = {
  "@context": "https://schema.org",
  "@type": "SoftwareApplication",
  name: "NeamX YouTube Thumbnail Downloader",
  applicationCategory: "UtilitiesApplication",
  operatingSystem: "Web",
  offers: {
    "@type": "Offer",
    price: "0",
    priceCurrency: "USD",
  },
  description:
    "Free online tool to download YouTube video thumbnails in HD quality. Supports 5 resolutions from 120x90 to 1280x720. No signup required.",
  url: "https://neamx.com/youtube-thumbnail-downloader",
  author: {
    "@type": "Organization",
    name: "NeamX",
    url: "https://neamx.com",
  },
  aggregateRating: {
    "@type": "AggregateRating",
    ratingValue: "4.9",
    ratingCount: "15200",
    bestRating: "5",
  },
};

// JSON-LD — HowTo
const howToJsonLd = {
  "@context": "https://schema.org",
  "@type": "HowTo",
  name: "How to Download YouTube Thumbnails",
  description:
    "Download any YouTube video thumbnail in HD quality using NeamX's free thumbnail downloader tool in 3 simple steps.",
  totalTime: "PT15S",
  tool: {
    "@type": "HowToTool",
    name: "NeamX Thumbnail Downloader",
  },
  step: [
    {
      "@type": "HowToStep",
      position: 1,
      name: "Copy the YouTube Video URL",
      text: "Go to YouTube and copy the URL of the video whose thumbnail you want to download.",
      url: "https://neamx.com/youtube-thumbnail-downloader",
    },
    {
      "@type": "HowToStep",
      position: 2,
      name: "Paste the URL",
      text: "Paste the YouTube video URL into the input field on our tool and click 'Get Thumbnails'.",
    },
    {
      "@type": "HowToStep",
      position: 3,
      name: "Download Your Thumbnail",
      text: "Choose from 5 available sizes (1280x720, 640x480, 480x360, 320x180, 120x90) and click Download.",
    },
  ],
};

// JSON-LD — BreadcrumbList
const breadcrumbJsonLd = {
  "@context": "https://schema.org",
  "@type": "BreadcrumbList",
  itemListElement: [
    {
      "@type": "ListItem",
      position: 1,
      name: "Home",
      item: "https://neamx.com",
    },
    {
      "@type": "ListItem",
      position: 2,
      name: "YouTube Thumbnail Downloader",
      item: "https://neamx.com/youtube-thumbnail-downloader",
    },
  ],
};

// JSON-LD — FAQ
const faqJsonLd = {
  "@context": "https://schema.org",
  "@type": "FAQPage",
  mainEntity: [
    {
      "@type": "Question",
      name: "How do I download a YouTube thumbnail?",
      acceptedAnswer: {
        "@type": "Answer",
        text: "Simply paste the YouTube video URL into NeamX's free Thumbnail Downloader tool and click 'Get Thumbnails'. You'll see 5 sizes available for instant download — no signup required.",
      },
    },
    {
      "@type": "Question",
      name: "What sizes are available?",
      acceptedAnswer: {
        "@type": "Answer",
        text: "YouTube stores thumbnails in 5 sizes: Max Resolution (1280×720), Standard (640×480), High Quality (480×360), Medium Quality (320×180), and Default (120×90). Our tool shows all available sizes.",
      },
    },
    {
      "@type": "Question",
      name: "Is this thumbnail downloader free?",
      acceptedAnswer: {
        "@type": "Answer",
        text: "Yes! The NeamX YouTube Thumbnail Downloader is completely free to use with no limits, no signup, and no watermarks on downloaded images.",
      },
    },
    {
      "@type": "Question",
      name: "Can I download thumbnails from YouTube Shorts?",
      acceptedAnswer: {
        "@type": "Answer",
        text: "Yes! Our tool supports all YouTube video formats including regular videos, Shorts, and embedded videos. Just paste the URL and download.",
      },
    },
    {
      "@type": "Question",
      name: "What is the best thumbnail size for YouTube?",
      acceptedAnswer: {
        "@type": "Answer",
        text: "YouTube recommends 1280×720 pixels (16:9 aspect ratio) for thumbnails. This is the 'Max Resolution' option in our downloader. Use this size for the highest quality.",
      },
    },
    {
      "@type": "Question",
      name: "Can I use downloaded thumbnails for my own videos?",
      acceptedAnswer: {
        "@type": "Answer",
        text: "Downloaded thumbnails are useful for research and inspiration. For your own videos, we recommend using NeamX's AI Thumbnail Generator to create original, unique thumbnails that are optimized for clicks.",
      },
    },
    {
      "@type": "Question",
      name: "Why would I need a YouTube thumbnail downloader?",
      acceptedAnswer: {
        "@type": "Answer",
        text: "Creators download thumbnails for competitive research, A/B testing inspiration, creating reaction videos, archiving content, and studying what makes top thumbnails successful. It's an essential tool for YouTube growth.",
      },
    },
    {
      "@type": "Question",
      name: "Does it work with private or unlisted videos?",
      acceptedAnswer: {
        "@type": "Answer",
        text: "Our tool works with public and unlisted videos. Private videos cannot be accessed as YouTube restricts all external access to private content.",
      },
    },
  ],
};

export default function Page() {
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(howToJsonLd) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbJsonLd) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(faqJsonLd) }}
      />
      <ThumbnailDownloaderLanding />
    </>
  );
}
