import type { Metadata } from "next";
import ThumbnailDownloaderLanding from "./ThumbnailDownloaderLanding";
import { thumbnailDownloaderFaqs } from "./content";

export const metadata: Metadata = {
  title: "YouTube Thumbnail Downloader — Download Any Video Thumbnail Free | NeamX",
  description: "Download YouTube video and Shorts thumbnails with NeamX. Open the free workspace downloader, preview an image, and choose your preferred size.",
  alternates: { canonical: "https://neamx.com/youtube-thumbnail-downloader" },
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
    "Free YouTube thumbnail downloader in the NeamX workspace. Sign in to preview images and download your preferred size without using app credits.",
  url: "https://neamx.com/thumbnail-downloader",
  author: {
    "@type": "Organization",
    name: "NeamX",
    url: "https://neamx.com",
  },
};

// JSON-LD — HowTo
const howToJsonLd = {
  "@context": "https://schema.org",
  "@type": "HowTo",
  name: "How to Download YouTube Thumbnails",
  description:
    "Open NeamX's workspace downloader, paste a YouTube video link, and download your preferred thumbnail size.",
  tool: {
    "@type": "HowToTool",
    name: "NeamX Thumbnail Downloader",
  },
  step: [
    {
      "@type": "HowToStep",
      position: 1,
      name: "Open the Downloader",
      text: "Open the NeamX thumbnail downloader and sign in to your account.",
      url: "https://neamx.com/thumbnail-downloader",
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
      text: "Check the preview and select Download next to your preferred image size.",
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
  mainEntity: thumbnailDownloaderFaqs.map(faq => ({
    "@type": "Question",
    name: faq.q,
    acceptedAnswer: { "@type": "Answer", text: faq.a },
  })),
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
