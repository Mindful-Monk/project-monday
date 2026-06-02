import type { Metadata } from "next";
import ThumbnailCtrLanding from "./ThumbnailCtrLanding";

export const metadata: Metadata = {
  title: "YouTube Thumbnail CTR Predictor — Will Your Thumbnail Get Clicks? | NeamX",
  description: "Upload your YouTube thumbnail and our AI predicts your click-through rate. Find out what's working and what to fix before you publish. Free tool.",
  alternates: { canonical: "https://neamx.com/thumbnail-ctr-predictor" },
};

const jsonLd = {
  "@context": "https://schema.org",
  "@type": "SoftwareApplication",
  name: "NeamX Thumbnail CTR Predictor",
  applicationCategory: "UtilitiesApplication",
  operatingSystem: "Web",
  offers: {
    "@type": "Offer",
    price: "0",
    priceCurrency: "USD",
  },
  description:
    "Free AI-powered thumbnail CTR predictor that scores your YouTube thumbnail across 6 dimensions: Visual Impact, Text Pull, Emotion, Click Impulse, Distraction Risk, and Curiosity Gap. Includes interactive 3D brain heatmap and actionable fix suggestions.",
  url: "https://neamx.com/thumbnail-ctr-predictor",
  author: {
    "@type": "Organization",
    name: "NeamX",
    url: "https://neamx.com",
  },
};

const howToJsonLd = {
  "@context": "https://schema.org",
  "@type": "HowTo",
  name: "How to Predict Your Thumbnail's CTR with AI",
  description:
    "Use NeamX's free AI Thumbnail CTR Predictor to score your thumbnail across 6 virality dimensions and get actionable improvement suggestions.",
  totalTime: "PT20S",
  tool: {
    "@type": "HowToTool",
    name: "NeamX Thumbnail CTR Predictor",
  },
  step: [
    {
      "@type": "HowToStep",
      position: 1,
      name: "Upload Your Thumbnail",
      text: "Upload your thumbnail image or paste a YouTube video URL. Our AI accepts JPG, PNG, and WEBP formats.",
      url: "https://neamx.com/thumbnail-virality",
    },
    {
      "@type": "HowToStep",
      position: 2,
      name: "AI Analyzes 6 Dimensions",
      text: "Our AI scores your thumbnail on Visual Impact, Text Pull, Emotion, Click Impulse, Distraction Risk, and Curiosity Gap.",
    },
    {
      "@type": "HowToStep",
      position: 3,
      name: "Get Your Brain Heatmap & Fixes",
      text: "See your results on an interactive 3D brain heatmap. Read specific suggestions to improve your thumbnail and click 'Fix It' to auto-generate an improved version.",
    },
  ],
};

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
      name: "Thumbnail CTR Predictor",
      item: "https://neamx.com/thumbnail-ctr-predictor",
    },
  ],
};

const faqJsonLd = {
  "@context": "https://schema.org",
  "@type": "FAQPage",
  mainEntity: [
    {
      "@type": "Question",
      name: "What is a Thumbnail CTR Predictor?",
      acceptedAnswer: {
        "@type": "Answer",
        text: "A Thumbnail CTR Predictor uses AI to analyze your YouTube thumbnail and predict how likely viewers are to click on it. NeamX scores your thumbnail across 6 key dimensions including Visual Impact, Emotion, and Curiosity Gap.",
      },
    },
    {
      "@type": "Question",
      name: "How does the AI analyze thumbnails?",
      acceptedAnswer: {
        "@type": "Answer",
        text: "Our AI uses advanced vision models trained on millions of YouTube thumbnails to evaluate composition, color contrast, facial expressions, text readability, visual clutter, and curiosity-triggering elements. Each dimension gets a score from 0-100.",
      },
    },
    {
      "@type": "Question",
      name: "What do the 6 score dimensions mean?",
      acceptedAnswer: {
        "@type": "Answer",
        text: "Visual Impact measures colors and composition. Text Pull assesses headline clarity. Emotion Score evaluates facial expressions. Click Impulse predicts overall CTR. Distraction Risk flags clutter. Curiosity Gap measures how well the thumbnail teases without revealing.",
      },
    },
    {
      "@type": "Question",
      name: "What is the 3D brain heatmap?",
      acceptedAnswer: {
        "@type": "Answer",
        text: "The brain heatmap is an interactive 3D visualization that maps your thumbnail scores to different brain regions. Each region lights up based on how strongly your thumbnail activates that cognitive response — visual processing, emotion, language, etc.",
      },
    },
    {
      "@type": "Question",
      name: "Can it fix my thumbnail automatically?",
      acceptedAnswer: {
        "@type": "Answer",
        text: "Yes! After analysis, click the 'Fix It' button to automatically generate an improved thumbnail using NeamX's AI Thumbnail Generator. The AI applies the specific improvements identified in the analysis.",
      },
    },
    {
      "@type": "Question",
      name: "Is the CTR predictor accurate?",
      acceptedAnswer: {
        "@type": "Answer",
        text: "Our AI is trained on patterns from top-performing YouTube thumbnails. While no tool can guarantee exact CTR numbers, our scores reliably identify weak points and help you create thumbnails that follow proven click-generating patterns.",
      },
    },
    {
      "@type": "Question",
      name: "How many free analyses do I get?",
      acceptedAnswer: {
        "@type": "Answer",
        text: "NeamX offers free daily analyses for all users. Once the daily limit is reached, you can upgrade to a paid plan for unlimited access or wait for the limit to reset the next day.",
      },
    },
    {
      "@type": "Question",
      name: "What makes NeamX different from other thumbnail analyzers?",
      acceptedAnswer: {
        "@type": "Answer",
        text: "NeamX is the only tool that combines AI vision analysis with an interactive 3D brain heatmap, 6 scientific score dimensions, actionable fix suggestions, and one-click AI thumbnail regeneration. No other tool offers this complete workflow.",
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
      <ThumbnailCtrLanding />
    </>
  );
}
