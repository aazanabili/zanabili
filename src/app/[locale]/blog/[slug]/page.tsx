import { getPostBySlug, getPosts } from "@/backend/actions/blog";
import { Button } from "@/frontend/components/ui/button";
import { Link } from "@/localization/navigation";
import Image from "next/image";
import { ArrowLeft, ArrowRight, MessageCircle, User } from "lucide-react";
import { notFound } from "next/navigation";
import { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { NavbarContainer } from "@/frontend/components/NavbarContainer";
import { Footer } from "@/frontend/components/Footer";
import { ImageZoomWrapper } from "@/frontend/components/ui/ImageZoomWrapper";
import { SectionHeader } from "@/frontend/components/ui/SectionHeader";
import { Reveal } from "@/frontend/components/motion/Reveal";
import { BlogCard } from "@/frontend/components/blog/BlogCard";
import { sanitize } from "@/frontend/lib/sanitize";

const BASE_URL = process.env.NEXT_PUBLIC_BASE_URL || 'https://my.zanabili.dev';

interface Props {
    params: Promise<{ locale: string; slug: string }>;
}

function estimateReadingTime(html: string): number {
    const text = html.replace(/<[^>]+>/g, '');
    const words = text.trim().split(/\s+/).length;
    return Math.max(1, Math.ceil(words / 200));
}

function isLocalSrc(src: string): boolean {
    return src.startsWith("/");
}

const backLabel: Record<string, string> = { en: "Back to Blog", ar: "العودة للمدونة", de: "Zurück zum Blog" };
const readTimeLabel: Record<string, (n: number) => string> = {
    en: (n) => `${n} min read`,
    ar: (n) => `${n} دقيقة قراءة`,
    de: (n) => `${n} Min. Lesezeit`,
};
const ctaHeading: Record<string, string> = {
    en: "Need help with a similar project?",
    ar: "تحتاج مساعدة في مشروع مشابه؟",
    de: "Benötigen Sie Hilfe bei einem ähnlichen Projekt?",
};
const ctaSub: Record<string, string> = {
    en: "I build modern, scalable web applications. Let's talk about your idea.",
    ar: "أقوم ببناء تطبيقات ويب حديثة وقابلة للتوسع. دعنا نتحدث عن فكرتك.",
    de: "Ich entwickle moderne, skalierbare Webanwendungen. Lassen Sie uns über Ihre Idee sprechen.",
};
const ctaBtn: Record<string, string> = { en: "Get in Touch", ar: "تواصل الآن", de: "Kontakt aufnehmen" };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
    const { locale, slug } = await params;
    const post = await getPostBySlug(slug);

    if (!post || !post.published) return {};

    const lang = locale as 'en' | 'ar' | 'de';
    const title = post.title[lang] || post.title.en;
    const rawContent = post.content[lang] || post.content.en;
    const description = rawContent.replace(/<[^>]+>/g, '').slice(0, 160);
    const ogImage = post.coverImage || `${BASE_URL}/og-default.png`;

    return {
        title: `${title} | Zanabili.dev Blog`,
        description,
        keywords: post.tags || [],
        alternates: {
            canonical: `${BASE_URL}/${locale}/blog/${slug}`,
            languages: {
                en: `${BASE_URL}/en/blog/${slug}`,
                ar: `${BASE_URL}/ar/blog/${slug}`,
                de: `${BASE_URL}/de/blog/${slug}`,
            },
        },
        openGraph: {
            title: `${title} | Zanabili.dev`,
            description,
            type: 'article',
            url: `${BASE_URL}/${locale}/blog/${slug}`,
            images: [{ url: ogImage, width: 1200, height: 630, alt: title }],
            siteName: 'Zanabili.dev',
            publishedTime: new Date(post.createdAt).toISOString(),
            modifiedTime: post.updatedAt ? new Date(post.updatedAt).toISOString() : undefined,
            tags: post.tags || [],
        },
        twitter: {
            card: 'summary_large_image',
            title: `${title} | Zanabili.dev`,
            description,
            images: [ogImage],
        },
    };
}

export default async function BlogPostPage({ params }: Props) {
    const resolvedParams = await params;
    const { locale, slug } = resolvedParams;
    const post = await getPostBySlug(slug);

    if (!post || !post.published) {
        notFound();
    }

    const lang = locale as 'en' | 'ar' | 'de';
    const title = post.title[lang] || post.title.en;
    const content = post.content[lang] || post.content.en;
    const readingTime = estimateReadingTime(content);
    const t = await getTranslations({ locale, namespace: "BlogPage" });

    // JSON-LD: BlogPosting schema
    const jsonLd = {
        "@context": "https://schema.org",
        "@type": "BlogPosting",
        "headline": title,
        "description": content.replace(/<[^>]+>/g, '').slice(0, 300),
        "url": `${BASE_URL}/${locale}/blog/${slug}`,
        "image": post.coverImage || undefined,
        "datePublished": new Date(post.createdAt).toISOString(),
        "dateModified": post.updatedAt ? new Date(post.updatedAt).toISOString() : new Date(post.createdAt).toISOString(),
        "author": {
            "@type": "Person",
            "name": "Zanabili",
            "url": BASE_URL,
        },
        "publisher": {
            "@type": "Person",
            "name": "Zanabili",
            "url": BASE_URL,
        },
        "keywords": (post.tags || []).join(', '),
        "inLanguage": locale,
    };

    const breadcrumbLabels: Record<string, [string, string]> = {
        en: ["Home", "Blog"],
        ar: ["الرئيسية", "المدونة"],
        de: ["Startseite", "Blog"],
    };
    const [homeLabel, blogLabel] = breadcrumbLabels[locale] || breadcrumbLabels.en;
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
                "name": blogLabel,
                "item": `${BASE_URL}/${locale}/blog`,
            },
            {
                "@type": "ListItem",
                "position": 3,
                "name": title,
            },
        ],
    };

    // Related posts: other published articles, preferring shared tags.
    const allPosts = await getPosts({ publishedOnly: true, limit: 50 });
    const currentTags = post.tags || [];
    const related = (allPosts || [])
        .filter((p: any) => p.slug !== slug)
        .map((p: any) => ({
            post: p,
            score: (p.tags || []).filter((tag: string) => currentTags.includes(tag)).length,
        }))
        .sort((a: any, b: any) => b.score - a.score)
        .slice(0, 3)
        .map((entry: any) => entry.post);

    return (
        <main className="flex min-h-screen flex-col">
            <NavbarContainer />
            <script
                type="application/ld+json"
                dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
            />
            <script
                type="application/ld+json"
                dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbLd) }}
            />

            <article className="w-full pt-10 pb-16 md:pt-16 md:pb-24">
                <div className="container mx-auto px-4">
                    <Link
                        href="/blog"
                        className="inline-flex items-center gap-2 text-sm font-medium text-ink-muted transition-colors hover:text-ink"
                    >
                        <ArrowLeft className="size-4 rtl:rotate-180" />
                        {backLabel[locale] || backLabel.en}
                    </Link>

                    {/* ── Header ── */}
                    <header className="mx-auto mt-8 max-w-[42rem]">
                        <div className="flex flex-wrap items-center gap-3 text-sm text-ink-muted">
                            <span>{new Date(post.createdAt).toLocaleDateString(locale)}</span>
                            <span aria-hidden="true" className="text-line">•</span>
                            <span>{(readTimeLabel[locale] || readTimeLabel.en)(readingTime)}</span>
                        </div>

                        <h1 className="mt-4 text-[clamp(2.25rem,5vw,3.5rem)] font-bold tracking-[-0.02em] text-ink leading-[1.1]">
                            {title}
                        </h1>

                        {post.author ? (
                            <div className="mt-5 flex items-center gap-2 text-sm text-ink-muted">
                                <User className="size-4" />
                                <span>{post.author}</span>
                            </div>
                        ) : null}
                    </header>

                    <ImageZoomWrapper>
                        {post.coverImage ? (
                            <div className="relative mx-auto mt-10 aspect-[16/9] w-full max-w-[56rem] overflow-hidden rounded-[20px] bg-surface">
                                <Image
                                    src={post.coverImage}
                                    alt={title}
                                    fill
                                    priority
                                    sizes="(max-width: 1024px) 100vw, 896px"
                                    unoptimized={!isLocalSrc(post.coverImage)}
                                    className="object-cover"
                                />
                            </div>
                        ) : null}

                        <div
                            className="prose prose-lg dark:prose-invert prose-headings:text-ink prose-p:text-ink-muted prose-a:text-accent mx-auto mt-12 max-w-[42rem]"
                            dangerouslySetInnerHTML={{ __html: sanitize(content) }}
                        />
                    </ImageZoomWrapper>

                    {/* ── End-of-article CTA ── */}
                    <div className="mx-auto mt-16 max-w-[42rem] rounded-card bg-surface p-8 text-center md:p-12">
                        <MessageCircle className="mx-auto size-8 text-accent" />
                        <h2 className="mt-4 text-2xl font-semibold text-ink md:text-3xl">
                            {ctaHeading[locale] || ctaHeading.en}
                        </h2>
                        <p className="mx-auto mt-3 max-w-lg text-ink-muted">
                            {ctaSub[locale] || ctaSub.en}
                        </p>
                        <Button asChild className="mt-8">
                            <Link href="/#contact" id="blog-post-cta-contact">
                                {ctaBtn[locale] || ctaBtn.en}
                                <ArrowRight className="size-4 rtl:rotate-180" />
                            </Link>
                        </Button>
                    </div>
                </div>
            </article>

            {/* ── Related posts ── */}
            {related.length > 0 ? (
                <section className="border-t border-line pt-12 mt-16">
                    <div className="container mx-auto px-4">
                        <Reveal>
                            <SectionHeader eyebrow={t("eyebrow")} title={t("relatedPosts")} />
                        </Reveal>

                        <div className="mt-10 grid gap-8 md:grid-cols-3">
                            {related.map((p: any, index: number) => (
                                <Reveal key={p._id} delay={(index % 3) * 0.08} className="h-full">
                                    <BlogCard post={p} locale={locale} />
                                </Reveal>
                            ))}
                        </div>
                    </div>
                </section>
            ) : null}

            <Footer />
        </main>
    );
}
