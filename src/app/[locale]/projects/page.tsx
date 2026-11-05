import { getPublicData } from "@/backend/actions/home";
import { getTranslations } from "next-intl/server";
import { NavbarContainer } from "@/frontend/components/NavbarContainer";
import { Footer } from "@/frontend/components/Footer";
import { ProjectCTA } from "@/frontend/components/ProjectCTA";
import { SectionHeader } from "@/frontend/components/ui/SectionHeader";
import { Reveal } from "@/frontend/components/motion/Reveal";
import { ProjectCard } from "@/frontend/components/projects/ProjectCard";
import { languageAlternates, localizedUrl } from "@/localization/urls";
import type { Metadata } from "next";

export async function generateMetadata({
    params,
}: {
    params: Promise<{ locale: string }>;
}): Promise<Metadata> {
    const { locale } = await params;
    const tCommon = await getTranslations({ locale, namespace: "Navigation" });
    const descriptions: Record<string, string> = {
        en: "Explore my portfolio of full-stack web applications, APIs, and software solutions. Built with modern technologies.",
        ar: "استعرض مشاريعي في تطوير تطبيقات الويب، واجهات برمجية، وحلول برمجية متكاملة.",
        de: "Entdecken Sie mein Portfolio mit Full-Stack-Webanwendungen, APIs und Softwarelösungen.",
    };
    return {
        title: tCommon("projects"),
        description: descriptions[locale] || descriptions.en,
        alternates: {
            canonical: localizedUrl(locale, "/projects"),
            languages: languageAlternates("/projects"),
        },
        openGraph: {
            title: tCommon("projects") + " | Zanabili.dev",
            description: descriptions[locale] || descriptions.en,
            type: "website",
        },
    };
}

export default async function ProjectsPage({
    params,
}: {
    params: Promise<{ locale: string }>;
}) {
    const { locale } = await params;
    const { projects } = await getPublicData(locale);
    const tCommon = await getTranslations({ locale, namespace: "Navigation" });
    const tProjects = await getTranslations({ locale, namespace: "ProjectsPage" });
    const isRtl = locale === "ar";

    return (
        <>
            <NavbarContainer />

            <main className="flex min-h-screen flex-col" dir={isRtl ? "rtl" : "ltr"}>

            {/* ── Hero ── */}
            <section className="w-full pt-28 pb-12 md:pt-32 md:pb-16">
                <div className="container mx-auto px-4">
                    <SectionHeader
                        as="h1"
                        eyebrow={tProjects("eyebrow")}
                        title={tCommon("projects")}
                        sub={tProjects("subtitle")}
                    />
                </div>
            </section>

            {/* ── Projects Grid ── */}
            <section className="w-full pb-24">
                <div className="container mx-auto px-4">
                    {projects.length === 0 ? (
                        <p className="py-20 text-center text-ink-muted">{tProjects("empty")}</p>
                    ) : (
                        <div className="grid gap-8 md:grid-cols-2">
                            {projects.map((project: any, index: number) => (
                                <Reveal key={project._id} delay={(index % 2) * 0.08} className="h-full">
                                    <ProjectCard
                                        project={project}
                                        locale={locale}
                                        similarLabel={tProjects("similarProject")}
                                    />
                                </Reveal>
                            ))}
                        </div>
                    )}
                </div>
            </section>

            <ProjectCTA locale={locale} />
            </main>

            <Footer />
        </>
    );
}
