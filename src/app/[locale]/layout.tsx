import type { Metadata } from "next";
import { Cairo } from "next/font/google";
import { NextIntlClientProvider } from "next-intl";
import { getMessages } from "next-intl/server";
import { ThemeProvider } from "@/frontend/components/theme-provider";
import "@/app/globals.css";
// import { GlobalBackground } from "@/frontend/components/GlobalBackground"; // Replaced by ThreeBackground
import ThreeBackground from "@/frontend/components/3d/ThreeBackground";
import { ScrollToTop } from "@/frontend/components/ScrollToTop";

import { getSiteConfig } from "@/backend/actions/site-config";

const cairo = Cairo({
  subsets: ["arabic", "latin"],
  variable: "--font-cairo",
  weight: ["300", "400", "700", "900"],
});

export async function generateMetadata() {
  const config = await getSiteConfig("global");
  const favicon = config?.content?.favicon || "/favicon.ico";

  return {
    metadataBase: new URL("https://my.zanabili.work"),
    title: "Personal Portfolio",
    description: "Senior Full Stack Engineer Portfolio",
    icons: {
      icon: favicon,
      shortcut: favicon,
      apple: favicon,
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
    "url": "https://my.zanabili.work",
    "sameAs": [
      "https://github.com/zanabili",
      "https://linkedin.com/in/zanabili"
    ],
    "jobTitle": "Senior Full Stack Engineer",
    "email": "info@my.zanabili.work"
  };

  return (
    <html lang={locale} dir={isRtl ? 'rtl' : 'ltr'} suppressHydrationWarning>
      <body
        className={`${cairo.variable} antialiased min-h-screen bg-background text-foreground font-sans`}
      >
        <NextIntlClientProvider messages={messages}>
          <ThemeProvider
            attribute="class"
            defaultTheme="dark" // Default to dark for neon theme
            enableSystem
            disableTransitionOnChange
          >
            <ThreeBackground />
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
