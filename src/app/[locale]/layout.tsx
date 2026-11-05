import localFont from "next/font/local";
import { NextIntlClientProvider } from "next-intl";
import { getMessages } from "next-intl/server";
import { ThemeProvider } from "@/frontend/components/theme-provider";
import "@/app/globals.css";
import { ScrollToTop } from "@/frontend/components/ScrollToTop";

import { getSiteConfig } from "@/backend/actions/site-config";
import { SITE_URL } from "@/localization/urls";

// Fonts are vendored in src/app/fonts (self-hosted) instead of pulled from
// Google Fonts at build time: `next/font/google` downloads the woff2 files
// during `next build`, and Turbopack fails the build whenever Google answers
// with an extensionless font URL — which it does at random (vercel/next.js#99114).
// The files below are the exact latin/arabic subsets Google served for this
// project (Inter 400-800 latin, IBM Plex Sans Arabic 400/500/600/700 arabic).
const inter = localFont({
    src: "../fonts/inter-latin-var.woff2",
    weight: "400 800",
    style: "normal",
    variable: "--font-inter",
    display: "swap",
});

const plexAr = localFont({
    src: [
        { path: "../fonts/ibm-plex-sans-arabic-arabic-400.woff2", weight: "400", style: "normal" },
        { path: "../fonts/ibm-plex-sans-arabic-arabic-500.woff2", weight: "500", style: "normal" },
        { path: "../fonts/ibm-plex-sans-arabic-arabic-600.woff2", weight: "600", style: "normal" },
        { path: "../fonts/ibm-plex-sans-arabic-arabic-700.woff2", weight: "700", style: "normal" },
    ],
    variable: "--font-plex-ar",
    display: "swap",
});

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
    || `${SITE_URL}/api/og?title=Zanabili.dev&subtitle=Senior+Full+Stack+Engineer&type=default`;

  const ogLocale = OG_LOCALE_MAP[locale] || "en_US";
  const alternateLocales = Object.entries(OG_LOCALE_MAP)
    .filter(([key]) => key !== locale)
    .map(([, value]) => value);

  return {
    metadataBase: new URL(SITE_URL),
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
    "url": SITE_URL,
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
            defaultTheme="light"
            enableSystem={false}
            disableTransitionOnChange
          >
            <script
              type="application/ld+json"
              dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
            />
            <div className="relative z-10 selection:bg-accent selection:text-white">
              {children}
              <ScrollToTop />
            </div>
          </ThemeProvider>
        </NextIntlClientProvider>
      </body>
    </html>
  );
}
