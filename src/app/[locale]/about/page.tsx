import { useTranslations } from "next-intl";
import { getTranslations } from "next-intl/server";
import { Navbar } from "@/frontend/components/Navbar";
import { Footer } from "@/frontend/components/Footer";
import { getSiteConfig } from "@/backend/actions/site-config";
import Image from "next/image";

// Helper to get localized string or fallback
const getLoc = (content: any, key: string, locale: string, fallback: string) => {
    if (content[key] && typeof content[key] === 'object') {
        return content[key][locale] || content[key]['en'] || fallback;
    }
    return fallback;
};

export default async function About({ params }: { params: Promise<{ locale: string }> }) {
    const { locale } = await params;
    const t = await getTranslations({ locale, namespace: "AboutPage" });

    // Fetch from DB
    const config = await getSiteConfig("about");
    const content = config?.content || {};

    // Localized content helpers
    const intro = getLoc(content, "intro", locale, t("intro"));
    const philosophyTitle = getLoc(content, "philosophy", locale, t("philosophy"));
    const philosophyContent = getLoc(content, "philosophyContent", locale, t("philosophyContent"));
    const experienceTitle = getLoc(content, "experience", locale, t("experience"));
    const experienceContent = getLoc(content, "experienceContent", locale, t("experienceContent"));

    return (
        <main className="flex min-h-screen flex-col bg-background">
            <Navbar />

            <div className="flex-1">
                {/* Hero Section */}
                <section className="relative pt-32 pb-20 md:pt-48 md:pb-32 overflow-hidden">
                    <div className="absolute inset-0 -z-10 bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-primary/20 via-background to-background opacity-70"></div>
                    <div className="container mx-auto px-4">
                        <div className="max-w-4xl mx-auto text-center space-y-8 animate-in fade-in slide-in-from-bottom-8 duration-700">
                            <h1 className="text-5xl md:text-7xl font-bold tracking-tight">
                                <span className="bg-clip-text text-transparent bg-gradient-to-r from-primary to-purple-600">
                                    {t("title")}
                                </span>
                            </h1>
                            <div className="relative mx-auto w-32 h-1 rounded-full bg-gradient-to-r from-transparent via-primary to-transparent opacity-50"></div>
                        </div>
                    </div>
                </section>

                {/* Main Content Grid */}
                <section className="container mx-auto px-4 pb-24">
                    <div className="max-w-6xl mx-auto grid lg:grid-cols-12 gap-12 items-start">

                        {/* Left Column: Image & Intro */}
                        <div className="lg:col-span-5 space-y-8 sticky top-24">
                            {/* Profile Image Card */}
                            <div className="group relative rounded-3xl overflow-hidden aspect-[4/5] shadow-2xl transition-all duration-500 hover:shadow-primary/20">
                                {content.profileImage ? (
                                    <img
                                        src={content.profileImage}
                                        alt="Profile"
                                        className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
                                    />
                                ) : (
                                    <div className="w-full h-full bg-muted flex items-center justify-center">
                                        <span className="text-6xl grayscale opacity-50">👋</span>
                                    </div>
                                )}
                                <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500 flex items-end p-6">
                                    <p className="text-white font-medium opacity-90">Building the future, one pixel at a time.</p>
                                </div>
                            </div>

                            {/* Intro Text */}
                            <div className="bg-card/50 backdrop-blur-sm border rounded-2xl p-6 md:p-8 shadow-sm">
                                <div
                                    className="prose prose-lg dark:prose-invert leading-relaxed text-muted-foreground"
                                    dangerouslySetInnerHTML={{ __html: intro }}
                                />
                            </div>
                        </div>

                        {/* Right Column: Detailed Sections (Bento Grid Style) */}
                        <div className="lg:col-span-7 grid gap-6">

                            {/* Philosophy Section */}
                            <div className="bg-card border rounded-3xl p-8 md:p-10 shadow-sm hover:shadow-md transition-shadow duration-300">
                                <div className="flex items-center gap-4 mb-6">
                                    <div className="p-3 rounded-2xl bg-blue-500/10 text-blue-600 dark:text-blue-400">
                                        <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="10" /><path d="M9.09 9a3 3 0 0 1 5.83 1c0 2-3 3-3 3" /><path d="M12 17h.01" /></svg>
                                    </div>
                                    <h2 className="text-2xl md:text-3xl font-bold">{philosophyTitle}</h2>
                                </div>
                                <div
                                    className="prose dark:prose-invert max-w-none text-muted-foreground"
                                    dangerouslySetInnerHTML={{ __html: philosophyContent }}
                                />
                            </div>

                            {/* Experience Section */}
                            <div className="bg-card border rounded-3xl p-8 md:p-10 shadow-sm hover:shadow-md transition-shadow duration-300 relative overflow-hidden">
                                <div className="absolute top-0 right-0 w-32 h-32 bg-purple-500/5 rounded-full blur-3xl -translate-y-1/2 translate-x-1/2"></div>
                                <div className="flex items-center gap-4 mb-6 relative">
                                    <div className="p-3 rounded-2xl bg-purple-500/10 text-purple-600 dark:text-purple-400">
                                        <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z" /><polyline points="3.27 6.96 12 12.01 20.73 6.96" /><line x1="12" y1="22.08" x2="12" y2="12" /></svg>
                                    </div>
                                    <h2 className="text-2xl md:text-3xl font-bold">{experienceTitle}</h2>
                                </div>
                                <div
                                    className="prose dark:prose-invert max-w-none text-muted-foreground"
                                    dangerouslySetInnerHTML={{ __html: experienceContent }}
                                />
                            </div>

                        </div>
                    </div>
                </section>
            </div>
            <Footer />
        </main>
    );
}
