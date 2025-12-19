import { useTranslations } from "next-intl";
import { getTranslations } from "next-intl/server";
import { Navbar } from "@/frontend/components/Navbar";
import { Footer } from "@/frontend/components/Footer";
import { GlobalBackground } from "@/frontend/components/GlobalBackground";
import Image from "next/image";
import { getSiteConfig } from "@/backend/actions/features/site-config";

export default async function About({ params }: { params: Promise<{ locale: string }> }) {
    const { locale } = await params;
    const t = await getTranslations({ locale, namespace: "AboutPage" });

    // Fetch from DB
    const config = await getSiteConfig("about");
    const content = config?.content || {};

    // Helper to get localized string or fallback
    const getLoc = (key: string, fallback: string) => {
        if (content[key] && typeof content[key] === 'object') {
            return content[key][locale] || content[key]['en'] || fallback;
        }
        return fallback;
    };

    return (
        <main className="flex min-h-screen flex-col items-center">
            <Navbar />
            <div className="container mx-auto px-4 py-24 md:py-32">
                <div className="max-w-4xl mx-auto">
                    <h1 className="text-4xl md:text-5xl font-bold mb-8 bg-clip-text text-transparent bg-gradient-to-r from-blue-600 via-purple-600 to-pink-600 dark:from-blue-400 dark:via-purple-500 dark:to-pink-500">
                        {t("title")}
                    </h1>

                    <div className="grid md:grid-cols-2 gap-12 items-start">
                        <div className="relative aspect-square w-full md:w-80 rounded-2xl overflow-hidden shadow-2xl rotate-3 hover:rotate-0 transition-transform duration-500">
                            <div className="absolute inset-0 bg-gradient-to-tr from-blue-500 to-purple-500 opacity-20 mix-blend-overlay z-10"></div>
                            {content.profileImage ? (
                                <Image
                                    src={content.profileImage}
                                    alt="Profile Picture"
                                    fill
                                    className="object-cover"
                                    priority
                                />
                            ) : (
                                <div className="w-full h-full bg-neutral-200 dark:bg-neutral-800 flex items-center justify-center text-neutral-400">
                                    <span className="text-6xl">👋</span>
                                </div>
                            )}
                        </div>

                        <div className="space-y-6 text-lg text-muted-foreground leading-relaxed">
                            <div
                                className="text-xl font-medium text-foreground prose dark:prose-invert max-w-none"
                                dangerouslySetInnerHTML={{ __html: getLoc("intro", t("intro")) }}
                            />

                            <div>
                                <h3 className="text-2xl font-bold text-foreground mb-2">{getLoc("philosophy", t("philosophy"))}</h3>
                                <div
                                    className="prose dark:prose-invert max-w-none"
                                    dangerouslySetInnerHTML={{ __html: getLoc("philosophyContent", t("philosophyContent")) }}
                                />
                            </div>

                            <div>
                                <h3 className="text-2xl font-bold text-foreground mb-2">{getLoc("experience", t("experience"))}</h3>
                                <div
                                    className="prose dark:prose-invert max-w-none"
                                    dangerouslySetInnerHTML={{ __html: getLoc("experienceContent", t("experienceContent")) }}
                                />
                            </div>
                        </div>
                    </div>
                </div>
            </div>
            <Footer />
        </main>
    );
}
