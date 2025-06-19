import type { Metadata } from "next";
import "./globals.css";
import { Inter } from "next/font/google";
import AuthProvider from "@/context/AuthProvider";
import Script from "next/script";
import { ToastProvider } from "@/context/ToastContext";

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
    <html lang="en">
      <head>
        {/* Google Analytics */}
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

        <Script
          id='crisp-widget'
          strategy='afterInteractive'
          dangerouslySetInnerHTML={{
            __html: `
      window.$crisp=[];
      window.CRISP_WEBSITE_ID="dacc208f-c400-439c-9be5-c304c61186e3";
      (function(){
        const d = document;
        const s = d.createElement("script");
        s.src = "https://client.crisp.chat/l.js";
        s.async = 1;
        d.getElementsByTagName("head")[0].appendChild(s);
      })();`,
          }}
        />
      </head>
      <body
        className={`${inter.className} antialiased dark`}
      >
        <AuthProvider>
          <ToastProvider>
            {children}
          </ToastProvider>
        </AuthProvider>
      </body>
    </html>
  );
}