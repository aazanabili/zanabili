import { getPostBySlug } from "@/backend/actions/blog";
import { Button } from "@/frontend/components/ui/button";
import Link from "next/link";
import { ArrowLeft, Calendar, Clock, MessageCircle, ArrowRight } from "lucide-react";
import { notFound } from "next/navigation";
import { Metadata } from "next";
import { NavbarContainer } from "@/frontend/components/NavbarContainer";
import { Footer } from "@/frontend/components/Footer";
import { ImageZoomWrapper } from "@/frontend/components/ui/ImageZoomWrapper";

const BASE_URL = process.env.NEXT_PUBLIC_BASE_URL || 'https://my.zanabili.dev';

interface Props {
    params: Promise<{ locale: string; slug: string }>;
}

function estimateReadingTime(html: string): number {
    const text = html.replace(/<[^>]+>/g, '');
    const words = text.trim().split(/\s+/).length;
    return Math.max(1, Math.ceil(words / 200));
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
    const isRtl = locale === 'ar';
    const readingTime = estimateReadingTime(content);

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
            <article className="container mx-auto py-12 px-2 md:px-4 max-w-[98vw]" dir={isRtl ? 'rtl' : 'ltr'}>
                <div className="mb-8">
                    <Link href={`/${locale}/blog`}>
                        <Button variant="ghost" className="gap-2 pl-0">
                            <ArrowLeft className="w-4 h-4" />
                            {backLabel[locale] || backLabel.en}
                        </Button>
                    </Link>
                </div>

                <ImageZoomWrapper>
                    <div className={`space-y-6 text-center mb-12`}>
                        {/* Meta row: date + reading time */}
                        <div className="flex items-center justify-center gap-4 text-sm text-muted-foreground flex-wrap">
                            <span className="flex items-center gap-1.5">
                                <Calendar className="w-4 h-4" />
                                {new Date(post.createdAt).toLocaleDateString(locale)}
                            </span>
                            <span className="w-1 h-1 rounded-full bg-muted-foreground/50" />
                            <span className="flex items-center gap-1.5">
                                <Clock className="w-4 h-4" />
                                {(readTimeLabel[locale] || readTimeLabel.en)(readingTime)}
                            </span>
                        </div>
                        <h1 className="text-4xl md:text-6xl font-extrabold tracking-tight leading-tight">{title}</h1>
                        {post.tags && post.tags.length > 0 && (
                            <div className="flex justify-center gap-2 pt-2 flex-wrap">
                                {post.tags.map((tag: string) => (
                                    <span key={tag} className="px-2 py-1 bg-secondary rounded text-xs font-medium">
                                        #{tag}
                                    </span>
                                ))}
                            </div>
                        )}
                    </div>

                    {post.coverImage && (
                        <div className="mb-12 rounded-xl overflow-hidden shadow-md w-full">
                            <img
                                src={post.coverImage}
                                alt={title}
                                className="w-full max-h-[250px] object-cover"
                            />
                        </div>
                    )}

                    <div
                        className={`prose dark:prose-invert max-w-none w-full mx-auto ${isRtl ? 'rtl text-right' : ''}`}
                        dangerouslySetInnerHTML={{ __html: content }}
                    />
                </ImageZoomWrapper>

                {/* End-of-article CTA */}
                <div className="mt-16 mb-8 rounded-2xl border border-primary/20 bg-gradient-to-br from-primary/5 via-card/80 to-secondary/5 p-8 md:p-12 text-center relative overflow-hidden">
                    <div className="pointer-events-none absolute -top-16 left-1/2 -translate-x-1/2 w-64 h-64 rounded-full bg-primary/10 blur-3xl" />
                    <MessageCircle className="w-10 h-10 text-primary mx-auto mb-4 relative" />
                    <h2 className="text-2xl md:text-3xl font-black text-foreground mb-3 relative">
                        {ctaHeading[locale] || ctaHeading.en}
                    </h2>
                    <p className="text-muted-foreground mb-6 max-w-lg mx-auto relative">
                        {ctaSub[locale] || ctaSub.en}
                    </p>
                    <Link
                        href={`/${locale}/#contact`}
                        id="blog-post-cta-contact"
                        className="group relative inline-flex items-center gap-2 bg-primary text-black font-bold px-8 py-3.5 rounded-full shadow-lg shadow-primary/30 hover:shadow-primary/50 hover:scale-105 active:scale-95 transition-all duration-300"
                    >
                        {ctaBtn[locale] || ctaBtn.en}
                        <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                    </Link>
                </div>
            </article>
            <Footer />
        </div>
    );
}
