import { getPublicData } from "@/backend/actions/home";
import { getTranslations } from "next-intl/server";
import { NavbarContainer } from "@/frontend/components/NavbarContainer";
import { Footer } from "@/frontend/components/Footer";
import { SpotlightCard } from "@/frontend/components/SpotlightCard";
import { ProjectCTA } from "@/frontend/components/ProjectCTA";
import { Github, ExternalLink, ArrowRight } from "lucide-react";
import Link from "next/link";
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
            canonical: `/${locale}/projects`,
            languages: { en: "/en/projects", ar: "/ar/projects", de: "/de/projects" },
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
    const isRtl = locale === "ar";

    return (
        <main className="flex min-h-screen flex-col bg-transparent" dir={isRtl ? "rtl" : "ltr"}>
            <NavbarContainer />

            {/* ── Hero ── */}
            <section className="relative overflow-hidden pt-28 pb-12 md:pt-36 md:pb-16">
                <div className="pointer-events-none absolute -top-40 left-1/2 -translate-x-1/2 w-[700px] h-[700px] rounded-full bg-primary/5 blur-3xl" />
                <div className="container mx-auto px-4 text-center relative z-10">
                    <h1 className="text-4xl md:text-5xl font-black tracking-tighter bg-clip-text text-transparent bg-gradient-to-r from-primary via-foreground to-secondary leading-tight mb-4">
                        {tCommon("projects")}
                    </h1>
                    <div className="h-1 w-24 rounded-full bg-gradient-to-r from-primary to-secondary mt-6 mx-auto" />
                </div>
            </section>

            {/* ── Projects Grid ── */}
            <section className="container mx-auto px-4 pb-24">
                <div className="flex flex-wrap justify-center gap-8">
                    {projects.length === 0 ? (
                        <p className="text-center w-full text-muted-foreground py-20">No projects added yet.</p>
                    ) : (
                        projects.map((project: any) => {
                            // Localized Title
                            const projectTitle =
                                project.title?.[locale] ||
                                project.title?.["en"] ||
                                (typeof project.title === "string" ? project.title : "Project");
                            // Localized Description
                            const projectDesc =
                                project.description?.[locale] ||
                                project.description?.["en"] ||
                                (typeof project.description === "string" ? project.description : "No description");
                            const projectSlug = project.slug || project._id;

                            return (
                                <SpotlightCard
                                    key={project._id}
                                    className="flex flex-col h-full w-full md:w-[22rem] lg:w-[24rem] group border border-border/40 bg-card/50 hover:border-primary/40 transition-all duration-300"
                                >
                                    <Link href={`/${locale}/projects/${projectSlug}`} className="block">
                                        <div className="relative aspect-video w-full overflow-hidden bg-neutral-900 rounded-t-xl">
                                            {/* Project Image */}
                                            {project.image ? (
                                                <img
                                                    src={project.image}
                                                    alt={projectTitle}
                                                    className="object-cover w-full h-full transition-transform duration-500 group-hover:scale-110"
                                                />
                                            ) : (
                                                <div className="absolute inset-0 flex items-center justify-center text-neutral-700 font-mono">
                                                    {projectTitle}
                                                </div>
                                            )}
                                        </div>
                                    </Link>
                                    <div className="p-6 flex flex-col flex-grow">
                                        <Link href={`/${locale}/projects/${projectSlug}`}>
                                            <h3 className="text-xl font-bold mb-2 group-hover:text-primary transition-colors duration-300">
                                                {projectTitle}
                                            </h3>
                                        </Link>
                                        <div className="relative mb-4 flex-grow h-[100px] overflow-hidden">
                                            <div
                                                className="text-muted-foreground text-sm prose prose-sm dark:prose-invert max-w-none"
                                                dangerouslySetInnerHTML={{ __html: projectDesc }}
                                            />
                                            {/* Fade out effect */}
                                            <div className="absolute bottom-0 left-0 w-full h-12 bg-gradient-to-t from-card/50 dark:from-neutral-950 to-transparent pointer-events-none" />
                                        </div>
                                        <div className="flex flex-wrap gap-2 mb-6">
                                            {project.tech_stack?.map((tech: string) => (
                                                <span
                                                    key={tech}
                                                    className="px-2.5 py-1 bg-primary/10 border border-primary/20 rounded-md text-xs font-medium text-primary"
                                                >
                                                    {tech}
                                                </span>
                                            ))}
                                        </div>
                                        <div className="flex gap-4 mt-auto flex-wrap">
                                            {project.repo_url && (
                                                <a
                                                    href={project.repo_url}
                                                    target="_blank"
                                                    rel="noopener noreferrer"
                                                    className="flex items-center gap-2 text-sm font-semibold text-foreground/80 hover:text-primary transition-colors"
                                                >
                                                    <Github size={16} /> Code
                                                </a>
                                            )}
                                            {project.live_url && (
                                                <a
                                                    href={project.live_url}
                                                    target="_blank"
                                                    rel="noopener noreferrer"
                                                    className="flex items-center gap-2 text-sm font-semibold text-foreground/80 hover:text-primary transition-colors"
                                                >
                                                    <ExternalLink size={16} /> Live
                                                </a>
                                            )}
                                            <Link
                                                href={`/${locale}/#contact`}
                                                className="ms-auto flex items-center gap-1 text-xs font-semibold text-primary/70 hover:text-primary transition-colors"
                                                id={`project-similar-${project._id}`}
                                            >
                                                {locale === 'ar' ? 'أريد مشروعاً مشابهاً' : locale === 'de' ? 'Ähnliches Projekt' : 'Similar project?'}
                                                <ArrowRight size={12} />
                                            </Link>
                                        </div>
                                    </div>
                                </SpotlightCard>
                            );
                        })
                    )}
                </div>
                <ProjectCTA locale={locale} />
            </section>

            <Footer />
        </main>
    );
}
