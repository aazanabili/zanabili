import Link from "next/link";
import { Badge } from "@/frontend/components/ui/badge";
import { Card, CardContent, CardFooter, CardHeader } from "@/frontend/components/ui/card";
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
        <Card className="h-full flex flex-col overflow-hidden transition-all hover:shadow-lg">
            <Link href={`/${locale}/blog/${post.slug}`} className="block h-48 overflow-hidden bg-muted relative group">
                {post.coverImage ? (
                    <img
                        src={post.coverImage}
                        alt={title}
                        className="w-full h-full object-cover transition-transform group-hover:scale-105"
                    />
                ) : (
                    <div className="w-full h-full flex items-center justify-center bg-secondary text-muted-foreground">
                        No Image
                    </div>
                )}
            </Link>
            <CardHeader className="p-4 pb-2">
                <div className="flex gap-2 mb-2 flex-wrap">
                    {post.tags.slice(0, 3).map(tag => (
                        <Badge key={tag} variant="secondary" className="text-xs">{tag}</Badge>
                    ))}
                </div>
                <Link href={`/${locale}/blog/${post.slug}`} className="hover:underline">
                    <h3 className="font-bold text-xl leading-tight line-clamp-2">{title}</h3>
                </Link>
            </CardHeader>
            <CardContent className="p-4 pt-0 flex-1">
                <p className="text-sm text-muted-foreground line-clamp-3">{excerpt}</p>
            </CardContent>
            <CardFooter className="p-4 pt-0 text-xs text-muted-foreground flex items-center gap-2">
                <CalendarIcon className="w-3 h-3" />
                {new Date(post.createdAt).toLocaleDateString(locale)}
            </CardFooter>
        </Card>
    );
}
