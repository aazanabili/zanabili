import { getProjectBySlug } from "@/backend/actions/projects";
import { Button } from "@/frontend/components/ui/button";
import Link from "next/link";
import { ArrowLeft, Github, ExternalLink, Calendar, Code } from "lucide-react";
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

                    {/* Header Section */}
                    <div className="text-center space-y-6 mb-12">
                        <h1 className="text-4xl md:text-5xl lg:text-6xl font-extrabold tracking-tight leading-tight bg-clip-text text-transparent bg-gradient-to-r from-gray-900 to-gray-600 dark:from-white dark:to-gray-400">
                            {title}
                        </h1>

                        <div className="flex flex-wrap justify-center gap-2">
                            {project.tech_stack.map((tech: string) => (
                                <span key={tech} className="px-3 py-1 bg-neutral-100 dark:bg-neutral-800 text-neutral-600 dark:text-neutral-300 rounded-full text-xs font-medium border border-neutral-200 dark:border-neutral-700 flex items-center gap-1.5">
                                    <Code size={12} />
                                    {tech}
                                </span>
                            ))}
                        </div>

                        <div className="flex flex-wrap justify-center gap-4 pt-2">
                            {project.live_url && (
                                <Button asChild className="gap-2 rounded-full px-6">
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
                    <div className="mb-12 rounded-2xl overflow-hidden shadow-2xl border border-neutral-200 dark:border-neutral-800 bg-neutral-100 dark:bg-neutral-900 aspect-video relative group">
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
                </article>
            </main>
            <Footer />
        </div>
    );
}
