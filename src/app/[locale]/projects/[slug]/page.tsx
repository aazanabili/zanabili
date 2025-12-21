import { getProjectBySlug } from "@/backend/actions/projects";
import { Button } from "@/frontend/components/ui/button";
import Link from "next/link";
import { ArrowLeft, Github, ExternalLink } from "lucide-react";
import { notFound } from "next/navigation";
import { Metadata } from "next";
import { Navbar } from "@/frontend/components/Navbar";
import { Footer } from "@/frontend/components/Footer";

interface Props {
    params: Promise<{ locale: string; slug: string }>;
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
    const resolvedParams = await params;
    const project = await getProjectBySlug(resolvedParams.slug);
    if (!project) return {};

    const lang = resolvedParams.locale as 'en' | 'ar' | 'de';
    return {
        title: project.title[lang] || project.title.en,
        description: (project.description[lang] || project.description.en || "").substring(0, 150),
        openGraph: {
            images: project.image ? [project.image] : [],
        }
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

    return (
        <div className="flex min-h-screen flex-col">
            <Navbar />
            <main className="flex-grow">
                <article className="container mx-auto py-12 px-6 md:px-12 max-w-5xl">
                    <div className="mb-8">
                        <Link href={`/${locale}/#projects`}>
                            <Button variant="ghost" className="gap-2 pl-0">
                                <ArrowLeft className="w-4 h-4" />
                                {locale === 'ar' ? 'العودة للمشاريع' : 'Back to Projects'}
                            </Button>
                        </Link>
                    </div>

                    <div className="grid lg:grid-cols-2 gap-12 items-start">
                        {/* Image Section */}
                        <div className="rounded-2xl overflow-hidden shadow-2xl border border-neutral-200 dark:border-neutral-800 sticky top-24">
                            <img
                                src={project.image}
                                alt={title}
                                className="w-full h-auto object-cover"
                            />
                        </div>

                        {/* Content Section */}
                        <div className="space-y-8">
                            <div className="space-y-4">
                                <h1 className="text-4xl md:text-5xl font-extrabold tracking-tight leading-tight">
                                    {title}
                                </h1>

                                <div className="flex flex-wrap gap-2 pt-2">
                                    {project.tech_stack.map((tech: string) => (
                                        <span key={tech} className="px-3 py-1 bg-primary/10 text-primary rounded-full text-xs font-semibold border border-primary/20">
                                            {tech}
                                        </span>
                                    ))}
                                </div>
                            </div>

                            <div className="flex flex-wrap gap-4">
                                {project.live_url && (
                                    <Button asChild className="gap-2">
                                        <a href={project.live_url} target="_blank" rel="noopener noreferrer">
                                            <ExternalLink className="w-4 h-4" />
                                            {locale === 'ar' ? 'العرض المباشر' : 'Live Demo'}
                                        </a>
                                    </Button>
                                )}
                                {project.repo_url && (
                                    <Button variant="outline" asChild className="gap-2">
                                        <a href={project.repo_url} target="_blank" rel="noopener noreferrer">
                                            <Github className="w-4 h-4" />
                                            {locale === 'ar' ? 'كود المصدر' : 'Source Code'}
                                        </a>
                                    </Button>
                                )}
                            </div>

                            <hr className="border-neutral-200 dark:border-neutral-800" />

                            <div
                                className={`prose dark:prose-invert max-w-none lg:prose-lg ${isRtl ? 'rtl text-right' : ''}`}
                                dangerouslySetInnerHTML={{ __html: description }}
                            />
                        </div>
                    </div>
                </article>
            </main>
            <Footer />
        </div>
    );
}
