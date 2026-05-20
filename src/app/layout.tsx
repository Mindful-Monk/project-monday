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
import ActiveJobIndicator from "@/components/ActiveJobIndicator";

const inter = Inter({ subsets: ["latin"], display: "swap" });

export const metadata: Metadata = {
  title: {
    default: "NeamX - AI Thumbnail Maker | Viral Thumbnails in Seconds",
    template: "%s | NeamX - AI Thumbnail Maker",
  },
  description: "AI Thumbnail Maker for YouTube, Instagram & Facebook. NeamX helps you generate high-quality thumbnails fast and boost engagement with AI.",
  keywords: "AI thumbnail maker, AI thumbnail generator tool, AI YouTube thumbnail generator, YouTube thumbnail maker, YouTube thumbnail generator, AI video thumbnail creator, AI thumbnail design tool, Viral thumbnail generator, Social media thumbnail generator, Thumbnail creator with AI",
  authors: [{ name: "NeamX" }],
  creator: "NeamX",
  publisher: "NeamX",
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
    title: "NeamX - AI Thumbnail Maker",
    description: "AI Thumbnail Maker for YouTube, Instagram & Facebook. NeamX helps you generate high-quality thumbnails fast and boost engagement with AI",
    url: "https://neamx.com",
    siteName: "NeamX",
    images: [
      {
        url: "/og-image.webp",
        width: 1200,
        height: 630,
        alt: "NeamX AI Content Creation Platform",
      },
    ],
    locale: "en_US",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "NeamX - AI Content Creation Platform",
    description: "Create viral thumbnails with NeamX. Boost views, save time, and grow faster.",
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
    <html lang="en" className="dark scroll-smooth" suppressHydrationWarning={true} >
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link rel="preconnect" href="https://www.googletagmanager.com" />

        <link rel="icon" href="/favicon.ico" sizes="any" />
        <link rel="icon" href="/favicon.svg" type="image/svg+xml" />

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
              defaultTheme="dark"
              forcedTheme="dark"
            >
              {/* <div className="w-full bg-linear-to-r from-blue-600 via-indigo-500 to-purple-600 text-white text-center py-2 text-sm font-semibold tracking-wide shadow-md z-50 relative">
                v3 is Live Now 🚀
              </div> */}

              <a
                href="#main-content"
                className="sr-only focus:not-sr-only focus:absolute focus:top-4 focus:left-4 bg-blue-600 text-white px-4 py-2 rounded"
              >
                Skip to main content
              </a>
              <main id="main-content">{children}</main>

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
              <FeaturebaseAuth />
              <FeaturebaseSurvey />
              <ActiveJobIndicator />

              <Script
                id="structured-data"
                type="application/ld+json"
                strategy="afterInteractive"
                dangerouslySetInnerHTML={{
                  __html: JSON.stringify({
                    "@context": "https://schema.org",
                    "@type": "SoftwareApplication",
                    name: "NeamX",
                    applicationCategory: "BusinessApplication",
                    operatingSystem: "Web",
                    description: "AI Thumbnail Maker for YouTube, Instagram & Facebook. NeamX helps you generate high-quality thumbnails fast and boost engagement with AI.",
                    url: "https://neamx.com",
                    author: {
                      "@type": "Organization",
                      name: "NeamX",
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
