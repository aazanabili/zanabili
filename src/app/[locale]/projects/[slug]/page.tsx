import { getProjectBySlug, getProjects } from "@/backend/actions/projects";
import { getTranslations } from "next-intl/server";
import { Link } from "@/localization/navigation";
import { ArrowRight, ArrowLeft, ExternalLink, Github } from "lucide-react";
import { notFound } from "next/navigation";
import { Metadata } from "next";
import Image from "next/image";
import { NavbarContainer } from "@/frontend/components/NavbarContainer";
import { Footer } from "@/frontend/components/Footer";
import { ImageZoomWrapper } from "@/frontend/components/ui/ImageZoomWrapper";
import { Button } from "@/frontend/components/ui/button";
import { Reveal } from "@/frontend/components/motion/Reveal";
import { CaseStudySection } from "@/frontend/components/projects/CaseStudySection";
import { RichText } from "@/frontend/components/projects/RichText";
import { parseNarrative } from "@/frontend/components/projects/parseNarrative";
import { isLocalSrc, projectYear } from "@/frontend/components/projects/utils";
import { sanitize } from "@/frontend/lib/sanitize";

const BASE_URL = process.env.NEXT_PUBLIC_BASE_URL || 'https://my.zanabili.dev';

interface Props {
    params: Promise<{ locale: string; slug: string }>;
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
    const { locale, slug } = await params;
    const project = await getProjectBySlug(slug);

    if (!project) return {};

    const lang = locale as 'en' | 'ar' | 'de';
    const title = project.title[lang] || project.title.en;
    const rawDesc = project.description[lang] || project.description.en;
    // Strip HTML tags for meta description
    const description = rawDesc.replace(/<[^>]+>/g, '').slice(0, 160);
    const techList = (project.tech_stack || []).join(', ');
    const ogImage = project.image
        || `${BASE_URL}/api/og?title=${encodeURIComponent(title)}&subtitle=${encodeURIComponent(techList)}&type=project`;

    return {
        title: `${title} | Zanabili.dev`,
        description: description,
        keywords: project.tech_stack || [],
        alternates: {
            canonical: `${BASE_URL}/${locale}/projects/${slug}`,
            languages: {
                en: `${BASE_URL}/en/projects/${slug}`,
                ar: `${BASE_URL}/ar/projects/${slug}`,
                de: `${BASE_URL}/de/projects/${slug}`,
            },
        },
        openGraph: {
            title: `${title} | Zanabili.dev`,
            description: description,
            type: 'article',
            url: `${BASE_URL}/${locale}/projects/${slug}`,
            images: [{ url: ogImage, width: 1200, height: 630, alt: title }],
            siteName: 'Zanabili.dev',
        },
        twitter: {
            card: 'summary_large_image',
            title: `${title} | Zanabili.dev`,
            description: description,
            images: [ogImage],
        },
    };
}

export default async function ProjectDetailPage({ params }: Props) {
    const resolvedParams = await params;
    const { locale, slug } = resolvedParams;
    const project = await getProjectBySlug(slug);

    if (!project) {
        notFound();
    }

    const lang = locale as 'en' | 'ar' | 'de';
    const title = project.title[lang] || project.title.en;
    const description = project.description[lang] || project.description.en;
    const isRtl = locale === "ar";

    const t = await getTranslations({ locale, namespace: "ProjectsPage" });
    const tHome = await getTranslations({ locale, namespace: "HomePage" });

    // JSON-LD: CreativeWork schema for this project
    const jsonLd = {
        "@context": "https://schema.org",
        "@type": "CreativeWork",
        "name": title,
        "description": description.replace(/<[^>]+>/g, '').slice(0, 300),
        "url": `${BASE_URL}/${locale}/projects/${slug}`,
        "image": project.image || undefined,
        "creator": {
            "@type": "Person",
            "name": "Zanabili",
            "url": BASE_URL,
        },
        "keywords": (project.tech_stack || []).join(', '),
        ...(project.live_url ? { "mainEntityOfPage": project.live_url } : {}),
        ...(project.createdAt ? { "dateCreated": new Date(project.createdAt).toISOString() } : {}),
    };

    const breadcrumbLabels: Record<string, [string, string]> = {
        en: ["Home", "Projects"],
        ar: ["الرئيسية", "المشاريع"],
        de: ["Startseite", "Projekte"],
    };
    const [homeLabel, projectsLabel] = breadcrumbLabels[locale] || breadcrumbLabels.en;
    const breadcrumbLd = {
        "@context": "https://schema.org",
        "@type": "BreadcrumbList",
        "itemListElement": [
            {
                "@type": "ListItem",
                "position": 1,
                "name": homeLabel,
                "item": `${BASE_URL}/${locale}`,
            },
            {
                "@type": "ListItem",
                "position": 2,
                "name": projectsLabel,
                "item": `${BASE_URL}/${locale}/projects`,
            },
            {
                "@type": "ListItem",
                "position": 3,
                "name": title,
            },
        ],
    };

    // ── Narrative ───────────────────────────────────────────────────────────
    // The Project model stores a single rich-text body. There are no separate
    // "challenge / approach / result" fields, so the case-study sections are
    // derived from the headings the author wrote inside that body. Nothing is
    // invented; a body without headings yields a single "Overview" section.
    const chapters = parseNarrative(sanitize(description), t("overview"));

    const tags: string[] = Array.isArray(project.tech_stack) ? project.tech_stack : [];
    const year = projectYear(project);

    // ── Role ────────────────────────────────────────────────────────────────
    // The Project model has no per-project role field, and this portfolio is
    // single-author, so the meta strip shows the owner's role from i18n
    // (`HomePage.title`) rather than inventing a per-project value.
    const role = tHome("title");

    // ── Next project ────────────────────────────────────────────────────────
    let nextProject: any = null;
    try {
        const allProjects = await getProjects();
        const list = Array.isArray(allProjects) ? allProjects : [];
        const index = list.findIndex(
            (p: any) => (p.slug || p._id) === (project.slug || project._id)
        );
        if (list.length > 1) {
            nextProject = list[(index + 1 + list.length) % list.length];
        }
    } catch {
        nextProject = null;
    }

    const nextTitle = nextProject
        ? nextProject.title?.[locale] ||
          nextProject.title?.["en"] ||
          (typeof nextProject.title === "string" ? nextProject.title : "")
        : "";
    const nextSlug = nextProject ? nextProject.slug || nextProject._id : "";

    return (
        <div className="flex min-h-screen flex-col">
            <NavbarContainer />
            <script
                type="application/ld+json"
                dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
            />
            <script
                type="application/ld+json"
                dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbLd) }}
            />
            <main className="flex-grow" dir={isRtl ? "rtl" : "ltr"}>
                {/* ── Back link ── */}
                <div className="container mx-auto px-4 pt-8 md:pt-10">
                    <Link
                        href="/projects"
                        className="inline-flex items-center gap-1 text-sm font-medium text-ink-muted transition-colors hover:text-accent"
                    >
                        <ArrowLeft className="size-4 rtl:rotate-180" />
                        {t("backToProjects")}
                    </Link>
                </div>

                {/* ── Hero ── */}
                <section className="relative mt-6 w-full overflow-hidden md:mt-8">
                    <div className="relative h-[60vh] w-full bg-surface">
                        {project.image ? (
                            <Image
                                src={project.image}
                                alt={title}
                                fill
                                priority
                                sizes="100vw"
                                unoptimized={!isLocalSrc(project.image)}
                                className="object-cover"
                            />
                        ) : null}
                    </div>
                    <div
                        aria-hidden="true"
                        className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent"
                    />
                    <div className="absolute inset-x-0 bottom-0 p-8 md:p-16">
                        <h1 className="text-white text-[clamp(2.25rem,5vw,4rem)] font-bold leading-[1.05]">
                            {title}
                        </h1>
                    </div>
                </section>

                {/* ── Meta strip ── */}
                <div className="border-b border-line">
                    <div className="container mx-auto px-4 py-6">
                        <dl className="flex flex-wrap gap-x-12 gap-y-3">
                            {role ? (
                                <div>
                                    <dt className="text-xs uppercase tracking-[0.08em] text-ink-muted">
                                        {t("metaRole")}
                                    </dt>
                                    <dd className="mt-1 font-medium text-ink">{role}</dd>
                                </div>
                            ) : null}

                            {year ? (
                                <div>
                                    <dt className="text-xs uppercase tracking-[0.08em] text-ink-muted">
                                        {t("metaYear")}
                                    </dt>
                                    <dd className="mt-1 font-medium text-ink">{year}</dd>
                                </div>
                            ) : null}

                            {tags.length > 0 ? (
                                <div>
                                    <dt className="text-xs uppercase tracking-[0.08em] text-ink-muted">
                                        {t("metaStack")}
                                    </dt>
                                    <dd className="mt-1 flex flex-wrap gap-2">
                                        {tags.map((tech: string) => (
                                            <span
                                                key={tech}
                                                className="rounded-full bg-surface px-3 py-1 text-xs text-ink-muted"
                                            >
                                                {tech}
                                            </span>
                                        ))}
                                    </dd>
                                </div>
                            ) : null}
                        </dl>
                    </div>
                </div>

                {/* ── Actions ── */}
                {project.live_url || project.repo_url ? (
                    <div className="container mx-auto px-4 pt-8">
                        <div className="flex flex-wrap items-center gap-3">
                            {project.live_url ? (
                                <Button asChild>
                                    <a href={project.live_url} target="_blank" rel="noopener noreferrer">
                                        <ExternalLink className="size-4" />
                                        {t("liveDemo")}
                                    </a>
                                </Button>
                            ) : null}
                            {project.repo_url ? (
                                <Button asChild variant="outline">
                                    <a href={project.repo_url} target="_blank" rel="noopener noreferrer">
                                        <Github className="size-4" />
                                        {t("sourceCode")}
                                    </a>
                                </Button>
                            ) : null}
                        </div>
                    </div>
                ) : null}

                {/* ── Narrative ── */}
                <ImageZoomWrapper>
                    <article className="container mx-auto px-4 py-16 md:py-24">
                        {chapters.length > 0 ? (
                            <div className="space-y-20 md:space-y-28">
                                {chapters.map((chapter, chapterIndex) => (
                                    <section key={`${chapter.title}-${chapterIndex}`}>
                                        <CaseStudySection title={chapter.title}>
                                            <div className="space-y-12 md:space-y-16">
                                                {chapter.items.map((item, itemIndex) =>
                                                    item.type === "text" ? (
                                                        <div
                                                            key={`text-${itemIndex}`}
                                                            className="max-w-[42rem]"
                                                        >
                                                            <RichText html={item.html} />
                                                        </div>
                                                    ) : (
                                                        <Reveal key={`image-${itemIndex}`} delay={0.05}>
                                                            <div className="relative aspect-[16/10] w-full overflow-hidden rounded-[28px] bg-surface shadow-card">
                                                                <Image
                                                                    src={item.src}
                                                                    alt={item.alt || title}
                                                                    fill
                                                                    sizes="100vw"
                                                                    unoptimized={!isLocalSrc(item.src)}
                                                                    className="object-cover"
                                                                />
                                                            </div>
                                                        </Reveal>
                                                    )
                                                )}
                                            </div>
                                        </CaseStudySection>
                                    </section>
                                ))}
                            </div>
                        ) : null}
                    </article>
                </ImageZoomWrapper>

                {/* ── Next project ── */}
                {nextProject ? (
                    <div className="container mx-auto px-4 pb-24">
                        <Link
                            href={`/projects/${nextSlug}`}
                            className="group block rounded-[28px] bg-surface p-10 transition-colors hover:bg-surface/70"
                        >
                            <p className="text-xs uppercase tracking-[0.08em] text-ink-muted">
                                {t("nextProject")}
                            </p>
                            <div className="mt-3 flex items-center justify-between gap-6">
                                <span className="text-2xl font-semibold text-ink transition-colors group-hover:text-accent">
                                    {nextTitle}
                                </span>
                                <ArrowRight className="size-6 shrink-0 text-ink-muted transition-transform group-hover:translate-x-1 rtl:rotate-180 rtl:group-hover:-translate-x-1" />
                            </div>
                        </Link>
                    </div>
                ) : null}
            </main>
            <Footer />
        </div>
    );
}
