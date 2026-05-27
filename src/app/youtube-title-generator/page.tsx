import type { Metadata } from "next";
import TitleGeneratorLanding from "./TitleGeneratorLanding";

export const metadata: Metadata = {
  title: "Free YouTube Title Generator (AI Powered) | NeamX",
  description:
    "Generate catchy, viral YouTube video titles instantly with NeamX's free AI Title Generator. Boost your Click-Through Rate (CTR) and get more views.",
  keywords:
    "YouTube title generator, AI video title generator, catchy youtube titles, youtube name generator, youtube title ideas, clickbait title generator, CTR optimizer, free youtube tools, Claude AI title creator",
  authors: [{ name: "NeamX" }],
  creator: "NeamX",
  publisher: "NeamX",
  alternates: {
    canonical: "https://neamx.com/youtube-title-generator",
  },
  openGraph: {
    title: "Free YouTube Title Generator (AI Powered) — NeamX",
    description:
      "Stuck on naming your video? Generate viral, click-worthy YouTube titles in seconds using powerful AI. Boost your CTR and views today.",
    url: "https://neamx.com/youtube-title-generator",
    siteName: "NeamX",
    images: [
      {
        url: "/og-image.webp",
        width: 1200,
        height: 630,
        alt: "NeamX AI YouTube Title Generator — Instantly write viral titles",
      },
    ],
    locale: "en_US",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "Free YouTube Title Generator (AI) — NeamX",
    description:
      "Generate viral, click-worthy YouTube titles in seconds using powerful AI. Boost your CTR and views today.",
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

// JSON-LD Structured Data
const jsonLd = {
  "@context": "https://schema.org",
  "@type": "SoftwareApplication",
  name: "NeamX AI YouTube Title Generator",
  applicationCategory: "UtilitiesApplication",
  operatingSystem: "Web",
  offers: {
    "@type": "Offer",
    price: "0",
    priceCurrency: "USD",
  },
  description:
    "Free AI-powered title generator for YouTube creators. Generate catchy, SEO-optimized, and viral clickbait video titles to increase CTR and views.",
  url: "https://neamx.com/youtube-title-generator",
  author: {
    "@type": "Organization",
    name: "NeamX",
    url: "https://neamx.com",
  },
  aggregateRating: {
    "@type": "AggregateRating",
    ratingValue: "4.9",
    ratingCount: "8540",
    bestRating: "5",
  },
};

const faqJsonLd = {
  "@context": "https://schema.org",
  "@type": "FAQPage",
  mainEntity: [
    {
      "@type": "Question",
      name: "What is an AI YouTube Title Generator?",
      acceptedAnswer: {
        "@type": "Answer",
        text: "An AI YouTube Title Generator uses advanced language models like Claude to brainstorm and craft catchy, clickable titles for your videos. It helps you overcome writer's block and generates hooks proven to increase Click-Through Rates (CTR).",
      },
    },
    {
      "@type": "Question",
      name: "Is the NeamX title generator free?",
      acceptedAnswer: {
        "@type": "Answer",
        text: "Yes! You can use our AI Title Generator for free to come up with amazing ideas and viral hooks for your next YouTube upload.",
      },
    },
    {
      "@type": "Question",
      name: "Why are titles so important on YouTube?",
      acceptedAnswer: {
        "@type": "Answer",
        text: "Your title and thumbnail are the only two things a viewer sees before deciding to click. A great video with a boring title won't get views. The algorithm heavily relies on Click-Through Rate (CTR) to recommend your content.",
      },
    },
    {
      "@type": "Question",
      name: "What kind of title styles can I generate?",
      acceptedAnswer: {
        "@type": "Answer",
        text: "Our tool supports multiple tailored styles: Viral/Hype, Clickbait (Curiosity Gap), SEO-optimized (Search Heavy), Educational, Storytelling, and Professional. You can switch styles with a single click to match your niche.",
      },
    },
    {
      "@type": "Question",
      name: "How does it compare to ChatGPT?",
      acceptedAnswer: {
        "@type": "Answer",
        text: "NeamX uses custom-prompted Claude AI specifically trained on YouTube's packaging meta. It automatically enforces character limits, structural formulas, and tone matching without you needing to write a complex prompt.",
      },
    },
  ],
};

// JSON-LD — HowTo Schema
const howToJsonLd = {
  "@context": "https://schema.org",
  "@type": "HowTo",
  name: "How to Generate Viral YouTube Titles with AI",
  description:
    "Use NeamX's free AI Title Generator to create catchy, click-worthy YouTube titles in 3 simple steps.",
  totalTime: "PT20S",
  tool: {
    "@type": "HowToTool",
    name: "NeamX AI Title Generator",
  },
  step: [
    {
      "@type": "HowToStep",
      position: 1,
      name: "Enter Your Video Topic",
      text: "Describe what your video is about. A simple sentence or rough topic idea is all it takes.",
      url: "https://neamx.com/title",
    },
    {
      "@type": "HowToStep",
      position: 2,
      name: "AI Optimizes Your Titles",
      text: "Our AI analyzes thousands of viral videos to generate up to 15 compelling, click-worthy titles with CTR predictions.",
    },
    {
      "@type": "HowToStep",
      position: 3,
      name: "Copy & Skyrocket CTR",
      text: "Pick the best title, copy it with one click, and watch your Click-Through Rate and views explode.",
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
      name: "AI Title Generator",
      item: "https://neamx.com/youtube-title-generator",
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
      <TitleGeneratorLanding />
    </>
  );
}
