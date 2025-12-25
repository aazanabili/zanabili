import { getTranslations } from "next-intl/server";
import { NavbarContainer } from "@/frontend/components/NavbarContainer";
import { Footer } from "@/frontend/components/Footer";
import { getSiteConfig } from "@/backend/actions/site-config";
import { ExperienceTimeline } from "@/frontend/components/about/ExperienceTimeline";
import { SectionWrapper } from "@/frontend/components/about/SectionWrapper";
import { ProfileHero } from "@/frontend/components/about/ProfileHero";
import { PersonalDetails } from "@/frontend/components/about/PersonalDetails";
import { sanitize } from "@/frontend/lib/sanitize";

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
    const userName = getLoc(content, "userName", locale, "Zanabili");
    const userDescription = getLoc(content, "userDescription", locale, t("description") || "Developer, Designer, and Creator");
    const intro = getLoc(content, "intro", locale, t("intro"));
    const philosophyTitle = getLoc(content, "philosophy", locale, t("philosophy"));
    const philosophyContent = getLoc(content, "philosophyContent", locale, t("philosophyContent"));
    const experienceTitle = getLoc(content, "experience", locale, t("experience"));
    const experienceContent = getLoc(content, "experienceContent", locale, t("experienceContent"));

    return (
        <main className="flex min-h-screen flex-col bg-transparent selection:bg-primary/20">
            <NavbarContainer />

            <div className="flex-1">
                <div className="container mx-auto px-4 py-12 lg:py-24">
                    <div className="flex flex-col lg:flex-row gap-12 lg:gap-20 items-start">

                        {/* Sticky Sidebar (Left) */}
                        <div className="w-full lg:w-1/3 lg:sticky lg:top-32 order-1 lg:order-1">
                            <div className="relative group">
                                <div className="absolute -inset-4 bg-primary/20 rounded-full blur-3xl opacity-50 animate-pulse"></div>
                                <ProfileHero profileImage={content.profileImage} />
                                <PersonalDetails userName={userName} userDescription={userDescription} />
                            </div>
                        </div>

                        {/* Scrollable Content (Right) */}
                        <div className="w-full lg:w-2/3 order-2 lg:order-2 space-y-12 lg:space-y-20">
                            {/* Sections */}
                            <div className="flex flex-col gap-0 border-l border-border/20 pl-0 md:pl-8">
                                {/* 1. Introduction */}
                                <SectionWrapper
                                    id="intro"
                                    title="Introduction"
                                    icon={<svg xmlns="http://www.w3.org/2000/svg" width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" /><circle cx="12" cy="7" r="4" /></svg>}
                                    color="green"
                                    delay={0.1}
                                >
                                    <div
                                        className="max-w-none text-black dark:text-foreground font-semibold leading-relaxed"
                                        dangerouslySetInnerHTML={{ __html: sanitize(intro) }}
                                    />
                                </SectionWrapper>

                                {/* 2. Philosophy */}
                                <SectionWrapper
                                    id="philosophy"
                                    title={philosophyTitle}
                                    icon={<svg xmlns="http://www.w3.org/2000/svg" width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="10" /><path d="M9.09 9a3 3 0 0 1 5.83 1c0 2-3 3-3 3" /><path d="M12 17h.01" /></svg>}
                                    color="blue"
                                    delay={0.2}
                                >
                                    <ExperienceTimeline content={sanitize(philosophyContent)} />
                                </SectionWrapper>

                                {/* 3. Experience */}
                                <SectionWrapper
                                    id="experience"
                                    title={experienceTitle}
                                    icon={<svg xmlns="http://www.w3.org/2000/svg" width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M22 12h-4l-3 9L9 3l-3 9H2" /></svg>}
                                    color="purple"
                                    delay={0.3}
                                >
                                    <ExperienceTimeline content={sanitize(experienceContent)} />
                                </SectionWrapper>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
            <Footer />
        </main>
    );
}
