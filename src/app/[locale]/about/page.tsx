import { getTranslations } from "next-intl/server";
import { NavbarContainer } from "@/frontend/components/NavbarContainer";
import { Footer } from "@/frontend/components/Footer";
import { getSiteConfig } from "@/backend/actions/site-config";
import { ProfileHero } from "@/frontend/components/about/ProfileHero";
import { StorySection } from "@/frontend/components/about/StorySection";
import { TimelineSection } from "@/frontend/components/about/TimelineSection";
import { ExpertiseSection } from "@/frontend/components/about/ExpertiseSection";
import { AboutCTA } from "@/frontend/components/about/AboutCTA";
import {
    parseBio,
    parseLabeledList,
    parseParagraphs,
    parseTimeline,
} from "@/frontend/components/about/content";
import { languageAlternates, localizedUrl } from "@/localization/urls";
import type { Metadata } from "next";

// ── helpers ────────────────────────────────────────────────────────────────
const getLoc = (content: any, key: string, locale: string, fallback: string) => {
    if (content[key] && typeof content[key] === "object") {
        return content[key][locale] || content[key]["en"] || fallback;
    }
    return typeof content[key] === "string" ? content[key] : fallback;
};

export async function generateMetadata({
    params,
}: {
    params: Promise<{ locale: string }>;
}): Promise<Metadata> {
    const { locale } = await params;
    const t = await getTranslations({ locale, namespace: "AboutPage" });
    return {
        title: t("title"),
        description: t("description"),
        alternates: {
            canonical: localizedUrl(locale, "/about"),
            languages: languageAlternates("/about"),
        },
    };
}

// ── page ───────────────────────────────────────────────────────────────────
export default async function About({ params }: { params: Promise<{ locale: string }> }) {
    const { locale } = await params;
    const t = await getTranslations({ locale, namespace: "AboutPage" });
    const tNav = await getTranslations({ locale, namespace: "Navigation" });

    const config = await getSiteConfig("about");
    const content = config?.content || {};

    const userName = getLoc(content, "userName", locale, "Zanabili");
    const userDescription = getLoc(content, "userDescription", locale, t("description"));
    const intro = getLoc(content, "intro", locale, t("intro"));
    const philosophyTitle = getLoc(content, "philosophy", locale, t("philosophy"));
    const philosophyContent = getLoc(content, "philosophyContent", locale, t("philosophyContent"));
    const experienceTitle = getLoc(content, "experience", locale, t("experience"));
    const experienceContent = getLoc(content, "experienceContent", locale, t("experienceContent"));

    // The admin-managed fields are rich text; they are flattened into structured
    // plain text so the new layout can style every part on its own.
    const bio = parseBio(userDescription);
    const storyParagraphs = parseParagraphs(intro);
    const timelineGroups = parseTimeline(philosophyContent);
    const expertiseItems = parseLabeledList(experienceContent);

    return (
        <>
            <NavbarContainer />

            <main className="flex min-h-screen flex-col">

            {/* ── Hero ── */}
            <section className="relative overflow-hidden pt-28 pb-16 md:pt-32 md:pb-24">
                <div
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-x-0 -top-40 h-[520px] bg-[radial-gradient(60%_50%_at_50%_0%,var(--accent),transparent)] opacity-10"
                />
                <div className="container relative mx-auto px-4">
                    <ProfileHero
                        name={userName}
                        role={bio.role}
                        meta={bio.meta}
                        profileImage={content.profileImage}
                    />
                </div>
            </section>

            {/* ── Story ── */}
            <StorySection eyebrow={tNav("about")} title={t("story")} paragraphs={storyParagraphs} />

            {/* ── Timeline ── */}
            <TimelineSection
                eyebrow={philosophyTitle}
                title={t("timeline")}
                groups={timelineGroups}
            />

            {/* ── Expertise ── */}
            <ExpertiseSection
                eyebrow={experienceTitle}
                title={t("expertise")}
                items={expertiseItems}
            />

            {/* ── CTA ── */}
            <AboutCTA />

            </main>

            <Footer />
        </>
    );
}
