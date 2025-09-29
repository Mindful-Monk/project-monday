import type { Metadata } from "next";
import "./globals.css";
import { Inter } from "next/font/google";
import AuthProvider from "@/context/AuthProvider";
import Script from "next/script";
import { ToastProvider } from "@/context/ToastContext";
import { ThemeProvider } from "@/components/ThemeProvider";
import FeaturebaseSupport from "@/components/FeaturebaseSupport";
import FeaturebaseAuth from "@/components/FeaturebaseAuth";
import FeaturebaseSurvey from "@/components/FeaturebaseSurvey";

const inter = Inter({ subsets: ["latin"], display: "swap" });

export const metadata: Metadata = {
  title: {
    default: "Neamx - AI for Content Creators | Generate Thumbnails in Seconds",
    template: "%s | Neamx - AI for Content Creator",
  },
  description: "The most popular AI thumbnail maker. Get more views on youtube, instagram and facebook with Neamx's advanced AI tools. Generate high-quality thumbnails. Boost productivity with our intelligent content creation platform designed for creators, marketers, and businesses.",
  keywords: "AI thumbnail maker, AI thumbnail generator tool, ai youtube thumbnail generator, AI content generator, social media content generate with ai, video content creation, AI marketing tools, content automation, creative AI, digital content creator",
  authors: [{ name: "Neamx" }],
  creator: "Neamx",
  publisher: "Neamx",
  formatDetection: {
    email: false,
    address: false,
    telephone: false,
  },
  metadataBase: new URL("https://neamx.com"),
  alternates: {
    canonical: "https://neamx.com",
  },
  openGraph: {
    title: "Neamx - AI for Content Creators",
    description: "The most popular AI thumbnail maker. Get more views on youtube, instagram and facebook with Neamx's advanced AI tools.",
    url: "https://neamx.com",
    siteName: "Neamx",
    images: [
      {
        url: "/og-image.webp",
        width: 1200,
        height: 630,
        alt: "Neamx AI Content Creation Platform",
      },
    ],
    locale: "en_US",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "Neamx - AI Content Creation Platform",
    description: "Transform your content creation with AI-powered tools. Generate amazing content in minutes.",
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
  category: "technology",
};

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="scroll-smooth light" suppressHydrationWarning={true} >
      <head>
        {/* Preconnects and favicon */}
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link rel="preconnect" href="https://www.googletagmanager.com" />

        <link rel="icon" href="/favicon.ico" sizes="any" />
        <link rel="icon" href="/favicon.svg" type="image/svg+xml" />
        {/* <link rel="apple-touch-icon" href="/apple-touch-icon.png" /> */}
        {/* <link rel="manifest" href="/manifest.json" /> */}

        {/* Meta tags */}
        <meta name="theme-color" content="#000000" />
        <meta name="color-scheme" content="dark light" />
        <meta httpEquiv="X-UA-Compatible" content="IE=edge" />
        <meta httpEquiv="Content-Security-Policy" content="upgrade-insecure-requests" />
      </head>
      <body className={`${inter.className} antialiased`} suppressHydrationWarning={true}>

      <AuthProvider>
          <ToastProvider>
          <ThemeProvider
            attribute="class"
            defaultTheme="light"
            // enableSystem
            // disableTransitionOnChange
          >
        {/* Accessibility */}
        <a
          href="#main-content"
          className="sr-only focus:not-sr-only focus:absolute focus:top-4 focus:left-4 bg-blue-600 text-white px-4 py-2 rounded"
        >
          Skip to main content
        </a>

              {/* Main Content */}
              <main id="main-content">{children}</main>

              {/* Scripts - must go here in body */}
              <Script
                src="https://www.googletagmanager.com/gtag/js?id=G-WQ5D6VEKJV"
                strategy="afterInteractive"
              />
              <Script id="google-analytics" strategy="afterInteractive">
                {`
                  window.dataLayer = window.dataLayer || [];
                  function gtag(){window.dataLayer.push(arguments);}
                  gtag('consent', 'default', {
                    'analytics_storage': 'granted',
                    'ad_storage': 'granted'
                  });
                  gtag('js', new Date());
                  gtag('config', 'G-WQ5D6VEKJV', {
                    page_title: document.title,
                    page_location: window.location.href
                  });
                `}
              </Script>

              {/* <Script id="crisp-widget" strategy="afterInteractive">
                {`
                  window.$crisp=[];
                  window.CRISP_WEBSITE_ID="bb73413f-4d33-4622-9b5b-c14adfd99552";
                  (function(){
                    const d = document;
                    const s = d.createElement("script");
                    s.src = "https://client.crisp.chat/l.js";
                    s.async = 1;
                    d.getElementsByTagName("head")[0].appendChild(s);
                  })();
                `}
              </Script> */}
              <FeaturebaseAuth/>
              <FeaturebaseSupport/>
              <FeaturebaseSurvey/>

              <Script
                id="structured-data"
                type="application/ld+json"
                strategy="afterInteractive"
                dangerouslySetInnerHTML={{
                  __html: JSON.stringify({
                    "@context": "https://schema.org",
                    "@type": "SoftwareApplication",
                    name: "Neamx",
                    applicationCategory: "BusinessApplication",
                    operatingSystem: "Web",
                    description: "AI-powered content creation platform for generating high-quality viral thumbnails.",
                    url: "https://neamx.com",
                    author: {
                      "@type": "Organization",
                      name: "Neamx",
                    },
                    offers: {
                      "@type": "Offer",
                      category: "SaaS",
                      availability: "https://schema.org/InStock",
                    },
                    aggregateRating: {
                      "@type": "AggregateRating",
                      ratingValue: "4.8",
                      reviewCount: "150",
                      ratingCount: "150"
                    }
                  }),
                }}
              />

              <Script
                id="breadcrumb-schema"
                type="application/ld+json"
                strategy="afterInteractive"
                dangerouslySetInnerHTML={{
                  __html: JSON.stringify({
                    "@context": "https://schema.org",
                    "@type": "BreadcrumbList",
                    itemListElement: [
                      {
                        "@type": "ListItem",
                        position: 1,
                        name: "Home",
                        item: "https://neamx.com",
                      },
                    ],
                  }),
                }}
              />
            </ThemeProvider>
          </ToastProvider>
        </AuthProvider>
      </body>
    </html>
  );
}
