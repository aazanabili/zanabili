import { getProjectBySlug } from "@/backend/actions/projects";
import { Button } from "@/frontend/components/ui/button";
import Link from "next/link";
import { ArrowLeft, Github, ExternalLink, Calendar, Code } from "lucide-react";
import { notFound } from "next/navigation";
import { Metadata } from "next";
import { NavbarContainer } from "@/frontend/components/NavbarContainer";
import { Footer } from "@/frontend/components/Footer";
import { ImageZoomWrapper } from "@/frontend/components/ui/ImageZoomWrapper";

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
    const isRtl = locale === 'ar';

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
            <main className="flex-grow">
                <article className="container mx-auto py-12 px-4 md:px-6 max-w-5xl">
                    {/* Back Button */}
                    <div className="mb-8">
                        <Link href={`/${locale}/#projects`}>
                            <Button variant="ghost" className="gap-2 pl-0 hover:bg-transparent hover:text-primary transition-colors">
                                <ArrowLeft className="w-4 h-4" />
                                {locale === 'ar' ? 'العودة للمشاريع' : 'Back to Projects'}
                            </Button>
                        </Link>
                    </div>

                    <ImageZoomWrapper>
                        {/* Header Section */}
                        <div className="text-center space-y-6 mb-12">
                            <h1 className="text-4xl md:text-5xl lg:text-6xl font-extrabold tracking-tight leading-tight bg-clip-text text-transparent bg-gradient-to-r from-foreground to-muted-foreground">
                                {title}
                            </h1>

                            <div className="flex flex-wrap justify-center gap-2">
                                {project.tech_stack.map((tech: string) => (
                                    <span key={tech} className="px-3 py-1 bg-muted text-muted-foreground rounded-full text-xs font-medium border border-border flex items-center gap-1.5">
                                        <Code size={12} />
                                        {tech}
                                    </span>
                                ))}
                            </div>

                            <div className="flex flex-wrap justify-center gap-4 pt-2">
                                {project.live_url && (
                                    <Button asChild className="gap-2 rounded-full px-6 shadow-lg shadow-primary/20">
                                        <a href={project.live_url} target="_blank" rel="noopener noreferrer">
                                            <ExternalLink className="w-4 h-4" />
                                            {locale === 'ar' ? 'معاينة المشروع' : 'Live Demo'}
                                        </a>
                                    </Button>
                                )}
                                {project.repo_url && (
                                    <Button variant="outline" asChild className="gap-2 rounded-full px-6">
                                        <a href={project.repo_url} target="_blank" rel="noopener noreferrer">
                                            <Github className="w-4 h-4" />
                                            {locale === 'ar' ? 'الكود المصدري' : 'Source Code'}
                                        </a>
                                    </Button>
                                )}
                            </div>
                        </div>

                        {/* Featured Image */}
                        <div className="mb-12 rounded-2xl overflow-hidden shadow-2xl border border-border bg-card aspect-video relative group">
                            <img
                                src={project.image}
                                alt={title}
                                className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
                            />
                        </div>

                        {/* Content Section */}
                        <div
                            className={`prose dark:prose-invert max-w-none prose-lg prose-headings:font-bold prose-a:text-primary hover:prose-a:text-primary/80 ${isRtl ? 'rtl text-right' : ''}`}
                            dangerouslySetInnerHTML={{ __html: description }}
                        />
                    </ImageZoomWrapper>
                </article>
            </main>
            <Footer />
        </div>
    );
}
