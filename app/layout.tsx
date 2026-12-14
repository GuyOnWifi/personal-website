import type { Metadata } from "next";
import { Geist, Geist_Mono, Dancing_Script } from "next/font/google";
import "./globals.css";
import "@/components/effects/effects.css";
import "@/components/notebook/desk-transition.css";
import Atmosphere from "@/components/Atmosphere";
import Navigation from "@/components/Navigation";
import Footer from "@/components/Footer";
import TarotWidget from "@/components/tarot/TarotWidget";
import ViewSwitch from "@/components/ViewSwitch";
import { Analytics } from "@vercel/analytics/next";
import { SpeedInsights } from "@vercel/speed-insights/next";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

const dancingScript = Dancing_Script({
  variable: "--font-signature",
  subsets: ["latin"],
  // Only the footer signature uses it (md+ screens, bottom of the page), so
  // don't make every page preload its 43 kB ahead of the content.
  preload: false,
});

const SITE_URL = "https://easonhuang.dev";
const SITE_NAME = "eason huang";
const SITE_DESCRIPTION =
  "cs at waterloo working on ml systems and inference. currently a research engineer at wat.ai, previously nokia, factful and eurekahacks.";

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: "eason huang",
    template: "%s by eason huang",
  },
  description: SITE_DESCRIPTION,
  applicationName: SITE_NAME,
  authors: [{ name: "eason huang", url: SITE_URL }],
  creator: "eason huang",
  keywords: [
    "eason huang",
    "software engineer",
    "full-stack",
    "ai",
    "ml",
    "waterloo",
    "wat.ai",
    "nokia",
    "factful",
    "eurekahacks",
  ],
  alternates: {
    canonical: "/",
    types: {
      "application/rss+xml": [
        { url: "/blog/feed.xml", title: "eason huang — blog" },
      ],
    },
  },
  openGraph: {
    type: "website",
    url: SITE_URL,
    siteName: SITE_NAME,
    title: "eason huang",
    description: SITE_DESCRIPTION,
    locale: "en_US",
    images: [{ url: "/og.png", width: 1200, height: 630, alt: "eason huang" }],
  },
  twitter: {
    card: "summary_large_image",
    title: "eason huang",
    description: SITE_DESCRIPTION,
    images: ["/og.png"],
    creator: "@guyonwifi",
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-image-preview": "large",
      "max-snippet": -1,
      "max-video-preview": -1,
    },
  },
  icons: { icon: "/favicon.ico" },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" suppressHydrationWarning data-theme="moonlight">
      <head>
        <script
          dangerouslySetInnerHTML={{
            __html: `
              (function() {
                // Saved choice, else the OS preference. Runs before first paint
                // so there's no flash of the wrong theme.
                try {
                  var t = null;
                  try { t = localStorage.getItem('theme'); } catch (e) {}
                  if (t !== 'sunlight' && t !== 'moonlight') {
                    t = matchMedia('(prefers-color-scheme: light)').matches ? 'sunlight' : 'moonlight';
                  }
                  document.documentElement.setAttribute('data-theme', t);
                } catch (e) {}
                // Low-power hint for the background effects (see globals.css).
                // deviceMemory is Chromium-only; elsewhere this stays off.
                try {
                  var n = navigator;
                  var c = n.connection;
                  if ((n.deviceMemory && n.deviceMemory <= 4) ||
                      (n.hardwareConcurrency && n.hardwareConcurrency <= 2) ||
                      (c && c.saveData)) {
                    document.documentElement.setAttribute('data-lowpower', '');
                  }
                } catch (e) {}
              })();
            `,
          }}
        />
      </head>
      <body
        className={`${geistSans.variable} ${geistMono.variable} ${dancingScript.variable} antialiased selection:bg-accent selection:text-background`}
      >
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify({
              "@context": "https://schema.org",
              "@type": "Person",
              "@id": `${SITE_URL}/#person`,
              name: "eason huang",
              url: SITE_URL,
              email: "easonh887@gmail.com",
              jobTitle: "software engineer",
              sameAs: [
                "https://github.com/guyonwifi",
                "https://linkedin.com/in/easonhuang-",
                "https://x.com/guyonwifi",
              ],
            }),
          }}
        />
        <div className="sky" aria-hidden="true" />
        <Atmosphere />
        <div className="relative z-0 min-h-screen max-w-2xl mx-auto px-4 flex flex-col">
          <Navigation />
          <main className="flex-grow">{children}</main>
          <Footer />
        </div>
        <Analytics />
        <TarotWidget />
        <ViewSwitch />
        <SpeedInsights />
      </body>
    </html>
  );
}
