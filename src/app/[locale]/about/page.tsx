import { useTranslations } from "next-intl";
import { getTranslations } from "next-intl/server";
import { Navbar } from "@/frontend/components/Navbar";
import { Footer } from "@/frontend/components/Footer";
import { getSiteConfig } from "@/backend/actions/site-config";
import { Hero3DContainer } from "@/frontend/components/3d/Hero3DContainer";
import { ExperienceTimeline } from "@/frontend/components/about/ExperienceTimeline";
import { Philosophy3DContainer } from "@/frontend/components/3d/Philosophy3DContainer";
import { SectionWrapper } from "@/frontend/components/about/SectionWrapper";
import { ProfileHero } from "@/frontend/components/about/ProfileHero";
import { sanitize } from "@/frontend/lib/sanitize";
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
        <main className="flex min-h-screen flex-col bg-background selection:bg-primary/20">
            <Navbar />

            <div className="flex-1">
                {/* Hero Section */}
                <section className="relative h-[60vh] min-h-[500px] flex items-center justify-center overflow-hidden">
                    <Hero3DContainer />
                    <div className="absolute inset-0 bg-background/60 backdrop-blur-[2px]"></div>
                    <div className="container relative z-10 px-4 text-center">
                        <div className="inline-block mb-6 px-4 py-1.5 rounded-full bg-primary/10 border border-primary/20 text-primary text-sm font-medium animate-in fade-in slide-in-from-top-4 duration-500">
                            About Me
                        </div>
                        <h1 className="text-6xl md:text-8xl font-extrabold tracking-tight mb-8 animate-in fade-in zoom-in-95 duration-700 delay-100">
                            <span className="bg-clip-text text-transparent bg-gradient-to-b from-foreground to-foreground/50">
                                {t("title")}
                            </span>
                        </h1>

                        {/* Interactive Profile Hero */}
                        <ProfileHero profileImage={content.profileImage} />

                        <p className="max-w-xl mx-auto text-xl text-muted-foreground animate-in fade-in slide-in-from-bottom-4 duration-700 delay-300">
                            Developer, Designer, and Creator.
                        </p>
                    </div>
                </section>

                {/* Main Content Sections - Unified Design */}
                <div className="container mx-auto px-4 pb-32 -mt-10 relative z-20 flex flex-col gap-0">

                    {/* 1. Introduction */}
                    <SectionWrapper
                        id="intro"
                        title="Introduction"
                        icon={<svg xmlns="http://www.w3.org/2000/svg" width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" /><circle cx="12" cy="7" r="4" /></svg>}
                        color="green"
                        delay={1}
                    >
                        <div
                            className="prose prose-lg dark:prose-invert max-w-none text-muted-foreground leading-relaxed text-center"
                            dangerouslySetInnerHTML={{ __html: sanitize(intro) }}
                        />
                    </SectionWrapper>

                    {/* 2. Philosophy */}
                    <SectionWrapper
                        id="philosophy"
                        title={philosophyTitle}
                        icon={<svg xmlns="http://www.w3.org/2000/svg" width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="10" /><path d="M9.09 9a3 3 0 0 1 5.83 1c0 2-3 3-3 3" /><path d="M12 17h.01" /></svg>}
                        color="blue"
                        delay={2}
                    >
                        {/* 3D Element Background - Subtle */}
                        <div className="absolute right-0 top-0 w-48 h-48 md:w-64 md:h-64 opacity-20 pointer-events-none mix-blend-screen">
                            <Philosophy3DContainer />
                        </div>
                        <div
                            className="prose prose-lg dark:prose-invert max-w-none text-muted-foreground leading-relaxed text-center relative z-10"
                            dangerouslySetInnerHTML={{ __html: sanitize(philosophyContent) }}
                        />
                    </SectionWrapper>

                    {/* 3. Experience */}
                    <SectionWrapper
                        id="experience"
                        title={experienceTitle}
                        icon={<svg xmlns="http://www.w3.org/2000/svg" width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M22 12h-4l-3 9L9 3l-3 9H2" /></svg>}
                        color="purple"
                        delay={3}
                    >
                        <ExperienceTimeline content={sanitize(experienceContent)} />
                    </SectionWrapper>

                </div>
            </div>
            <Footer />
        </main>
    );
}
