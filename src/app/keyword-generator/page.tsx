import type { Metadata } from "next";
import KeywordGeneratorLanding from "./KeywordGeneratorLanding";

export const metadata: Metadata = {
  title: "Free AI YouTube Keyword Generator — Find Viral Tags in Seconds | NeamX",
  description:
    "Generate high-ranking YouTube keywords instantly with NeamX's free AI Keyword Generator. Discover trending tags, Viral Potential scores, YouTube Intent metrics, AI-suggested titles, and grow your channel faster. No signup required.",
  keywords:
    "AI keyword generator, YouTube keyword generator, free keyword generator, YouTube SEO tool, YouTube tag generator, video keyword research, trending YouTube keywords, AI SEO tool, YouTube growth tool, keyword research tool, YouTube tags generator free, best YouTube keyword tool, YouTube keyword research 2026, viral YouTube keywords, long-tail YouTube keywords, YouTube keyword difficulty, how to find YouTube keywords",
  authors: [{ name: "NeamX" }],
  creator: "NeamX",
  publisher: "NeamX",
  alternates: {
    canonical: "https://neamx.com/keyword-generator",
  },
  openGraph: {
    title: "Free AI YouTube Keyword Generator — Find Viral Tags in Seconds | NeamX",
    description:
      "Find viral YouTube keywords in seconds. NeamX AI analyzes trends, competition, and search volume to give you the best tags. Exclusive metrics: Viral Potential, YouTube Intent Score, AI-suggested titles.",
    url: "https://neamx.com/keyword-generator",
    siteName: "NeamX",
    images: [
      {
        url: "/og-image.webp",
        width: 1200,
        height: 630,
        alt: "NeamX AI Keyword Generator — Find Viral YouTube Keywords with Exclusive Metrics",
      },
    ],
    locale: "en_US",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "Free AI YouTube Keyword Generator — Find Viral Tags | NeamX",
    description:
      "Find viral YouTube keywords in seconds. AI-powered keyword research with exclusive metrics like Viral Potential & YouTube Intent Score.",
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

// JSON-LD Structured Data — SoftwareApplication
const jsonLd = {
  "@context": "https://schema.org",
  "@type": "SoftwareApplication",
  name: "NeamX AI YouTube Keyword Generator",
  applicationCategory: "UtilitiesApplication",
  operatingSystem: "Web",
  offers: {
    "@type": "Offer",
    price: "0",
    priceCurrency: "USD",
  },
  description:
    "Free AI-powered keyword generator for YouTube creators. Discover trending keywords with exclusive metrics like Viral Potential Score, YouTube Intent Score, AI-suggested video titles, and recommended video lengths.",
  url: "https://neamx.com/keyword-generator",
  author: {
    "@type": "Organization",
    name: "NeamX",
    url: "https://neamx.com",
  },
  aggregateRating: {
    "@type": "AggregateRating",
    ratingValue: "4.8",
    ratingCount: "12400",
    bestRating: "5",
  },
};

// JSON-LD — HowTo Schema (Google loves this for tool pages)
const howToJsonLd = {
  "@context": "https://schema.org",
  "@type": "HowTo",
  name: "How to Find Viral YouTube Keywords with AI",
  description:
    "Use NeamX's free AI Keyword Generator to discover trending, high-ranking YouTube keywords in 4 simple steps.",
  totalTime: "PT30S",
  tool: {
    "@type": "HowToTool",
    name: "NeamX AI Keyword Generator",
  },
  step: [
    {
      "@type": "HowToStep",
      position: 1,
      name: "Enter Your Video Topic",
      text: "Type your YouTube video title or niche into the search field. Our AI instantly connects to real-time YouTube data.",
      url: "https://neamx.com/dashboard/keyword-generator",
    },
    {
      "@type": "HowToStep",
      position: 2,
      name: "AI Scans Real-Time Trends",
      text: "Our AI crawls live YouTube search trends, autocomplete data, and top-ranking competitor tags to analyze the landscape.",
    },
    {
      "@type": "HowToStep",
      position: 3,
      name: "Get Viral Keywords with Unique Metrics",
      text: "Receive a ranked list with exclusive data: Viral Potential Score, YouTube Intent Score, AI-suggested titles, optimal video lengths, and related tags.",
    },
    {
      "@type": "HowToStep",
      position: 4,
      name: "Copy & Optimize Your Video",
      text: "One-click copy keywords into your YouTube tags, title, and description. Use AI-suggested titles for maximum CTR.",
    },
  ],
};

// JSON-LD — VideoObject Schema
const videoJsonLd = {
  "@context": "https://schema.org",
  "@type": "VideoObject",
  name: "NeamX AI Keyword Generator Demo",
  description:
    "Watch how NeamX's AI Keyword Generator finds viral YouTube keywords in seconds with exclusive metrics like Viral Potential and YouTube Intent Score.",
  thumbnailUrl: "/og-image.webp",
  uploadDate: "2026-01-01",
  contentUrl: "https://neamx.com/demoVdo/keywordgeneratordemo.mp4",
  embedUrl: "https://neamx.com/keyword-generator",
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
      name: "AI Keyword Generator",
      item: "https://neamx.com/keyword-generator",
    },
  ],
};

// JSON-LD — FAQPage (expanded with all 12 FAQs)
const faqJsonLd = {
  "@context": "https://schema.org",
  "@type": "FAQPage",
  mainEntity: [
    {
      "@type": "Question",
      name: "What is an AI Keyword Generator?",
      acceptedAnswer: {
        "@type": "Answer",
        text: "An AI Keyword Generator uses artificial intelligence to analyze search trends, competition, and relevance to suggest the best keywords for your YouTube videos. It helps creators find high-volume, low-competition tags that boost discoverability and views.",
      },
    },
    {
      "@type": "Question",
      name: "Is NeamX's keyword generator free?",
      acceptedAnswer: {
        "@type": "Answer",
        text: "Yes! NeamX offers a free AI Keyword Generator that lets you discover trending YouTube keywords without any signup or payment required.",
      },
    },
    {
      "@type": "Question",
      name: "How does the AI Keyword Generator work?",
      acceptedAnswer: {
        "@type": "Answer",
        text: "Simply enter your video title or topic, and our AI analyzes YouTube search trends, autocomplete suggestions, and competitor data to generate optimized keyword lists ranked by relevance and search volume.",
      },
    },
    {
      "@type": "Question",
      name: "Can I use this for YouTube SEO?",
      acceptedAnswer: {
        "@type": "Answer",
        text: "Absolutely. The keywords generated are specifically optimized for YouTube's search algorithm. Using them in your title, description, and tags helps your videos rank higher in YouTube search results and suggested videos.",
      },
    },
    {
      "@type": "Question",
      name: "How many keywords can I generate?",
      acceptedAnswer: {
        "@type": "Answer",
        text: "Each generation produces a comprehensive list of relevant keywords including long-tail variations. Free users can generate keywords multiple times, and premium plans offer unlimited access with advanced analytics.",
      },
    },
    {
      "@type": "Question",
      name: "What makes NeamX different from other keyword tools?",
      acceptedAnswer: {
        "@type": "Answer",
        text: "NeamX is built specifically for YouTube creators. Our AI provides exclusive metrics like Viral Potential Score, YouTube Intent Score, AI-suggested video titles, recommended video lengths, and personalized strategy recommendations that no other tool offers.",
      },
    },
    {
      "@type": "Question",
      name: "How do I find trending keywords on YouTube?",
      acceptedAnswer: {
        "@type": "Answer",
        text: "Use a real-time keyword tool like NeamX. Our AI scans live YouTube search trends and autocomplete data to surface keywords gaining momentum. Look for keywords marked as Rising or Explosive for first-mover advantage.",
      },
    },
    {
      "@type": "Question",
      name: "What are the best free YouTube keyword tools?",
      acceptedAnswer: {
        "@type": "Answer",
        text: "Top free YouTube keyword tools include NeamX (AI-powered with unique metrics), YouTube Search Autocomplete, and Google Trends. NeamX provides YouTube-specific data including Viral Potential, YouTube Intent Score, and AI-suggested titles — all for free.",
      },
    },
    {
      "@type": "Question",
      name: "How many tags should I use on YouTube?",
      acceptedAnswer: {
        "@type": "Answer",
        text: "YouTube allows up to 500 characters for tags. Best practice is 5-8 highly relevant tags. Start with your primary keyword as the first tag, then add long-tail variations. NeamX generates optimized related tags for each keyword.",
      },
    },
    {
      "@type": "Question",
      name: "What is YouTube keyword difficulty?",
      acceptedAnswer: {
        "@type": "Answer",
        text: "YouTube keyword difficulty measures how hard it is to rank for a specific search term (0-100). Higher numbers mean more competition. For new channels, target keywords with difficulty below 40 for best ranking chances.",
      },
    },
    {
      "@type": "Question",
      name: "How to use keywords to get more YouTube views?",
      acceptedAnswer: {
        "@type": "Answer",
        text: "Use your primary keyword in the first 60 characters of your title, include it in your description's first 2 sentences, add it as your first tag, and say it in the first 30 seconds of your video. NeamX provides all these keywords plus AI-suggested titles.",
      },
    },
    {
      "@type": "Question",
      name: "What are long-tail keywords for YouTube?",
      acceptedAnswer: {
        "@type": "Answer",
        text: "Long-tail keywords are specific multi-word phrases like 'how to edit videos on iPhone for beginners' instead of just 'video editing.' They have lower volume but much less competition and higher intent, making them ideal for smaller channels.",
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
        dangerouslySetInnerHTML={{ __html: JSON.stringify(videoJsonLd) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbJsonLd) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(faqJsonLd) }}
      />
      <KeywordGeneratorLanding />
    </>
  );
}
