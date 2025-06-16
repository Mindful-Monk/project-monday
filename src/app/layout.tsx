import type { Metadata } from "next";
import "./globals.css";
import { Inter } from "next/font/google";
import AuthProvider from "@/context/AuthProvider";
import Script from "next/script";
import CrispChatBot from "@/components/CrispChatBot";

const inter = Inter({ subsets: ["latin"] });

export const metadata: Metadata = {
  title: "Neamx: AI for Content Creators",
  description: "Create thumbnails, scripts, videos and more with Neamx.",
};

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {

  return (
    <AuthProvider>
    <html lang="en">
    <head>
          <Script
            src="https://www.googletagmanager.com/gtag/js?id=G-WQ5D6VEKJV"
            strategy="afterInteractive"
          />
          <Script id="google-analytics" strategy="afterInteractive">
            {`
          window.dataLayer = window.dataLayer || [];
          function gtag(){window.dataLayer.push(arguments);}
          gtag('js', new Date());
          gtag('config', 'G-WQ5D6VEKJV');
        `}
          </Script>
        </head>
      <body
        className={`${inter.className} antialiased dark`}
      >
        {children}
        <CrispChatBot/>
      </body>
    </html>
    </AuthProvider>
  );
}
