import Link from "next/link";
import Image from "next/image";
import { Badge } from "@/frontend/components/ui/badge";
import { SpotlightCard } from "@/frontend/components/SpotlightCard";
import { CalendarIcon } from "lucide-react";

interface BlogPost {
    _id: string;
    title: { en: string; ar: string; de: string };
    content: { en: string; ar: string; de: string };
    slug: string;
    coverImage?: string;
    createdAt: string;
    tags: string[];
}

interface BlogCardProps {
    post: BlogPost;
    locale: string;
}

export function BlogCard({ post, locale }: BlogCardProps) {
    const currentLang = locale as 'en' | 'ar' | 'de';
    const title = post.title[currentLang] || post.title.en;

    // Strip HTML for excerpt
    const contentHtml = post.content[currentLang] || post.content.en || "";
    const excerpt = contentHtml.replace(/<[^>]*>?/gm, '').substring(0, 150) + "...";

    return (
        <SpotlightCard className="h-full flex flex-col overflow-hidden border-border/50 bg-card group hover:shadow-xl transition-all duration-300">
            <Link href={`/${locale}/blog/${post.slug}`} className="block h-48 overflow-hidden bg-muted relative">
                {post.coverImage ? (
                    <Image
                        src={post.coverImage}
                        alt={title}
                        fill
                        sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
                        className="object-cover transition-transform duration-500 group-hover:scale-110"
                    />
                ) : (
                    <div className="w-full h-full flex items-center justify-center bg-secondary text-muted-foreground">
                        No Image
                    </div>
                )}
            </Link>
            <div className="p-5 flex flex-col flex-grow">
                <div className="flex gap-2 mb-3 flex-wrap">
                    {post.tags.slice(0, 3).map(tag => (
                        <Badge key={tag} variant="secondary" className="text-[10px] px-2 py-0.5 pointer-events-none hover:bg-secondary">{tag}</Badge>
                    ))}
                </div>
                <Link href={`/${locale}/blog/${post.slug}`} className="block mb-2">
                    <h3 className="font-bold text-xl leading-tight line-clamp-2 group-hover:text-primary transition-colors">{title}</h3>
                </Link>
                <div className="flex-1 mb-4">
                    <p className="text-sm text-muted-foreground line-clamp-3">{excerpt}</p>
                </div>

                <div className="flex items-center gap-2 text-xs text-muted-foreground mt-auto pt-4 border-t border-neutral-100 dark:border-neutral-800">
                    <CalendarIcon className="w-3 h-3" />
                    {new Date(post.createdAt).toLocaleDateString(locale)}
                </div>
            </div>
        </SpotlightCard>
    );
}
