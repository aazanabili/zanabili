import "@/app/globals.css";
import type { Metadata } from "next";
import { ThemeProvider } from "@/frontend/components/theme-provider";
import { Geist, Geist_Mono } from "next/font/google";
import { SITE_URL } from "@/localization/urls";

const geistSans = Geist({
    variable: "--font-geist-sans",
    subsets: ["latin"],
});

const geistMono = Geist_Mono({
    variable: "--font-geist-mono",
    subsets: ["latin"],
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
