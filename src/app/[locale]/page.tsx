import { getPublicData } from "@/backend/actions/home";
import { getSiteConfig } from "@/backend/actions/site-config";
import { getPosts } from "@/backend/actions/blog";
import { getTestimonials } from "@/backend/actions/testimonials";
import { NavbarContainer } from "@/frontend/components/NavbarContainer";
import { Footer } from "@/frontend/components/Footer";
import { CookieConsent } from "@/frontend/components/CookieConsent";
import { getTranslations } from "next-intl/server";
import { languageAlternates, localizedUrl } from "@/localization/urls";

import { HeroHeader } from "@/frontend/components/HeroHeader";
import { SocialProof } from "@/frontend/components/SocialProof";
import { TestimonialsSection } from "@/frontend/components/TestimonialsSection";
import { ProjectCTA } from "@/frontend/components/ProjectCTA";
import { ServicesPreview } from "@/frontend/components/home/ServicesPreview";
import { SelectedWork } from "@/frontend/components/home/SelectedWork";
import { SkillsStrip } from "@/frontend/components/home/SkillsStrip";
import { LatestPosts } from "@/frontend/components/home/LatestPosts";

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }) {
    const { locale } = await params;
    const t = await getTranslations({ locale, namespace: 'HomePage' });
    return {
        title: t('title'),
        description: t('description'),
        alternates: {
            canonical: localizedUrl(locale),
            languages: languageAlternates(),
        },
    };
}

export default async function Home({ params }: { params: Promise<{ locale: string }> }) {
    const { locale } = await params;
    const { skills, projects } = await getPublicData(locale);
    const heroConfig = await getSiteConfig('hero');
    const socialProofConfig = await getSiteConfig('social_proof');
    const socialConfig = await getSiteConfig('social');
    const testimonials = await getTestimonials({ publishedOnly: true }).catch(() => []);
    const posts = await getPosts({ publishedOnly: true, limit: 3 }).catch(() => []);

    const links = socialConfig?.content || {};
    const waRaw = (links.whatsapp || "").replace(/\D/g, "");
    const waUrl = waRaw ? `https://wa.me/${waRaw}` : null;

    const t = await getTranslations({ locale, namespace: 'HomePage' });

    // Fallback precedence: DB (localized) -> DB (en) -> i18n file
    const heroTitle = heroConfig?.content?.title?.[locale] || heroConfig?.content?.title?.['en'] || t('title');
    const heroSubtitle = heroConfig?.content?.subtitle?.[locale] || heroConfig?.content?.subtitle?.['en'] || t('description');
    const availabilityStatus = (heroConfig?.content?.availabilityStatus as 'available' | 'busy' | 'limited') || 'available';

    // Social Proof stats — configurable from admin via SiteConfig('social_proof'), with sensible defaults
    const spContent = socialProofConfig?.content || {};
    const socialProofStats = [
        {
            value: Number(spContent.yearsExperience ?? 14),
            suffix: "+",
            label: t('yearsExperience'),
        },
        {
            value: Number(spContent.clientSatisfaction ?? 98),
            suffix: "%",
            label: t('clientSatisfaction'),
        },
    ];

    return (
        <>
            <NavbarContainer />

            <main className="flex min-h-screen flex-col">

            {/* ── Hero ── */}
            <section id="about" className="relative flex min-h-[92vh] w-full items-center overflow-hidden">
                <div
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-0 bg-[radial-gradient(60%_50%_at_50%_0%,rgba(0,113,227,0.08),transparent)]"
                />
                <div className="container relative mx-auto w-full px-4 pt-28 pb-16 md:pt-32 md:pb-24">
                    <HeroHeader
                        title={heroTitle}
                        subtitle={heroSubtitle}
                        availabilityStatus={availabilityStatus}
                        whatsappUrl={waUrl}
                    />
                </div>
            </section>

            {/* ── Trust bar ── */}
            <SocialProof stats={socialProofStats} />

            {/* ── Services preview ── */}
            <ServicesPreview />

            {/* ── Selected work ── */}
            <SelectedWork projects={projects} locale={locale} />

            {/* ── Skills ── */}
            <SkillsStrip skills={skills} locale={locale} />

            {/* ── Testimonial ── */}
            {testimonials.length > 0 && (
                <TestimonialsSection testimonials={testimonials} locale={locale} />
            )}

            {/* ── Latest posts ── */}
            <LatestPosts posts={posts} locale={locale} />

            {/* ── Final CTA + contact ── */}
            <ProjectCTA locale={locale} showContact />

            </main>

            <Footer />
            <CookieConsent />
        </>
    );
}
