import { getPostBySlug } from "@/backend/actions/blog";
import { Button } from "@/frontend/components/ui/button";
import Link from "next/link";
import { ArrowLeft, Calendar } from "lucide-react";
import { notFound } from "next/navigation";
import { Metadata } from "next";
import { Navbar } from "@/frontend/components/Navbar";

interface Props {
    params: Promise<{ locale: string; slug: string }>;
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
    const resolvedParams = await params;
    const post = await getPostBySlug(resolvedParams.slug);
    if (!post) return {};

    const lang = resolvedParams.locale as 'en' | 'ar' | 'de';
    return {
        title: post.title[lang] || post.title.en,
        description: (post.content[lang] || post.content.en || "").substring(0, 150),
        openGraph: {
            images: post.coverImage ? [post.coverImage] : [],
        }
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

    return (
        <div className="flex min-h-screen flex-col">
            <Navbar />
            <article className="container mx-auto py-12 px-6 md:px-12 max-w-4xl">
                <div className="mb-8">
                    <Link href={`/${locale}/blog`}>
                        <Button variant="ghost" className="gap-2 pl-0">
                            <ArrowLeft className="w-4 h-4" />
                            Back to Blog
                        </Button>
                    </Link>
                </div>

                <div className={`space-y-6 text-center mb-12`}>
                    <div className="flex items-center justify-center gap-2 text-sm text-muted-foreground">
                        <Calendar className="w-4 h-4" />
                        <span>{new Date(post.createdAt).toLocaleDateString(locale)}</span>
                    </div>
                    <h1 className="text-4xl md:text-6xl font-extrabold tracking-tight leading-tight">{title}</h1>
                    {post.tags && post.tags.length > 0 && (
                        <div className="flex justify-center gap-2 pt-2">
                            {post.tags.map((tag: string) => (
                                <span key={tag} className="px-2 py-1 bg-secondary rounded text-xs font-medium">
                                    #{tag}
                                </span>
                            ))}
                        </div>
                    )}
                </div>

                {post.coverImage && (
                    <div className="mb-12 rounded-xl overflow-hidden shadow-md max-w-3xl mx-auto">
                        <img
                            src={post.coverImage}
                            alt={title}
                            className="w-full max-h-[500px] object-cover"
                        />
                    </div>
                )}

                <div
                    className={`prose dark:prose-invert max-w-3xl mx-auto lg:prose-xl ${isRtl ? 'rtl text-right' : ''}`}
                    dangerouslySetInnerHTML={{ __html: content }}
                />
            </article>
        </div>
    );
}
