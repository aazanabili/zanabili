import type { Metadata } from "next";
import { Inter, IBM_Plex_Sans_Arabic } from "next/font/google";
import { NextIntlClientProvider } from "next-intl";
import { getMessages } from "next-intl/server";
import { ThemeProvider } from "@/frontend/components/theme-provider";
import "@/app/globals.css";
// import { GlobalBackground } from "@/frontend/components/GlobalBackground"; // Replaced by ThreeBackground
import { DynamicThreeBackground } from "@/frontend/components/3d/DynamicThreeBackground";
import { ScrollToTop } from "@/frontend/components/ScrollToTop";

import { getSiteConfig } from "@/backend/actions/site-config";

const inter = Inter({ subsets: ["latin"], variable: "--font-inter", weight: ["400","500","600","700","800"], display: "swap" });
const plexAr = IBM_Plex_Sans_Arabic({ subsets: ["arabic"], variable: "--font-plex-ar", weight: ["400","500","600","700"], display: "swap" });

const OG_LOCALE_MAP: Record<string, string> = {
  en: "en_US",
  ar: "ar_SA",
  de: "de_DE",
};

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  const config = await getSiteConfig("global");
  const favicon = config?.content?.favicon || "/favicon.ico";
  const ogImageUrl = config?.content?.ogImage
    || `https://my.zanabili.dev/api/og?title=Zanabili.dev&subtitle=Senior+Full+Stack+Engineer&type=default`;

  const ogLocale = OG_LOCALE_MAP[locale] || "en_US";
  const alternateLocales = Object.entries(OG_LOCALE_MAP)
    .filter(([key]) => key !== locale)
    .map(([, value]) => value);

  return {
    metadataBase: new URL("https://my.zanabili.dev"),
    title: {
      template: '%s | Zanabili.dev',
      default: 'Zanabili.dev - Senior Full Stack Engineer',
    },
    description: "Senior Full Stack Engineer Portfolio specializing in modern web applications, AI integration, and cloud architecture.",
    icons: {
      icon: favicon,
      shortcut: favicon,
      apple: favicon,
    },
    openGraph: {
      title: "Zanabili.dev - Senior Full Stack Engineer",
      description: "Building modern web applications with cutting-edge technology.",
      images: [
        {
          url: ogImageUrl,
          width: 1200,
          height: 630,
          alt: "Zanabili Portfolio Preview",
        }
      ],
      type: "website",
      locale: ogLocale,
      alternateLocale: alternateLocales,
      siteName: "Zanabili.dev",
    },
    twitter: {
      card: "summary_large_image",
      title: "Zanabili.dev",
      description: "Senior Full Stack Engineer Portfolio",
      images: [ogImageUrl],
    },
    verification: {
      google: "x4COlTr196LwDB80eRYRkzfmtwAC8scjEk62yt2E5zg",
    }
  };
}

export default async function RootLayout({
  children,
  params
}: {
  children: React.ReactNode;
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  const messages = await getMessages();

  const isRtl = locale === 'ar';

  // JSON-LD Schema
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Person",
    "name": "Zanabili",
    "url": "https://my.zanabili.dev",
    "sameAs": [
      "https://github.com/zanabili",
      "https://linkedin.com/in/zanabili"
    ],
    "jobTitle": "Senior Full Stack Engineer",
    "email": "info@my.zanabili.dev"
  };

  return (
    <html lang={locale} dir={isRtl ? 'rtl' : 'ltr'} suppressHydrationWarning>
      <body
        className={`${inter.variable} ${plexAr.variable} antialiased min-h-screen bg-bg text-ink font-sans`}
      >
        <NextIntlClientProvider messages={messages}>
          <ThemeProvider
            attribute="class"
            defaultTheme="dark" // Default to dark for neon theme
            enableSystem
            disableTransitionOnChange
          >
            <DynamicThreeBackground />
            {/* <GlobalBackground />  Removed old background */}
            <script
              type="application/ld+json"
              dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
            />
            <div className="relative z-10 selection:bg-primary selection:text-black pt-20">
              {children}
              <ScrollToTop />
            </div>
          </ThemeProvider>
        </NextIntlClientProvider>
      </body>
    </html>
  );
}
