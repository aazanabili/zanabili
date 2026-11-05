import "@/app/globals.css";
import type { Metadata } from "next";
import { ThemeProvider } from "@/frontend/components/theme-provider";

export const metadata: Metadata = {
    metadataBase: new URL("https://my.zanabili.dev"),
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
        <html lang="en" className="admin-shell" suppressHydrationWarning>
            <body className="antialiased min-h-screen bg-background text-foreground">
                <ThemeProvider
                    attribute="class"
                    defaultTheme="system"
                    enableSystem
                    disableTransitionOnChange
                >
                    {children}
                </ThemeProvider>
            </body>
        </html>
    );
}
