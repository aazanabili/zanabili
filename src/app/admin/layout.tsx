import "@/app/globals.css";
import type { Metadata } from "next";
import { ThemeProvider } from "@/frontend/components/theme-provider";
import localFont from "next/font/local";
import { SITE_URL } from "@/localization/urls";

// Self-hosted fonts (see src/app/fonts) so the Docker build never has to reach
// fonts.googleapis.com / fonts.gstatic.com (see the note in [locale]/layout.tsx).
const geistSans = localFont({
    src: "../fonts/geist-latin-var.woff2",
    weight: "100 900",
    style: "normal",
    variable: "--font-geist-sans",
    display: "swap",
});

const geistMono = localFont({
    src: "../fonts/geist-mono-latin-var.woff2",
    weight: "100 900",
    style: "normal",
    variable: "--font-geist-mono",
    display: "swap",
});



export const metadata: Metadata = {
    metadataBase: new URL(SITE_URL),
    title: "Portfolio Admin",
    robots: {
        index: false,
        follow: false,
    },
};

export default function AdminLayout({
    children,
}: {
    children: React.ReactNode;
}) {
    return (
        <html lang="en" suppressHydrationWarning>
            <body
                className={`${geistSans.variable} ${geistMono.variable} antialiased min-h-screen bg-bg text-ink [font-family:var(--font-geist-sans),sans-serif]`}
            >
                <ThemeProvider
                    attribute="class"
                    defaultTheme="light"
                    enableSystem={false}
                    disableTransitionOnChange
                >
                    {children}
                </ThemeProvider>
            </body>
        </html>
    );
}
