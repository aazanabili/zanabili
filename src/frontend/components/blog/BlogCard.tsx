import Image from "next/image";
import { Link } from "@/localization/navigation";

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

function isLocalSrc(src: string): boolean {
    return src.startsWith("/");
}

export function BlogCard({ post, locale }: BlogCardProps) {
    const currentLang = locale as "en" | "ar" | "de";
    const title = post.title?.[currentLang] || post.title?.en || "";
    const coverImage: string = typeof post.coverImage === "string" ? post.coverImage : "";
    const date = post.createdAt
        ? new Date(post.createdAt).toLocaleDateString(locale)
        : "";

    return (
        <article className="glass h-full overflow-hidden rounded-[28px]">
            <Link href={`/blog/${post.slug}`} className="group block">
                <div className="relative aspect-[16/10] overflow-hidden bg-surface">
                    {coverImage ? (
                        <Image
                            src={coverImage}
                            alt={title}
                            fill
                            sizes="(max-width: 768px) 100vw, 33vw"
                            unoptimized={!isLocalSrc(coverImage)}
                            className="object-cover transition-transform duration-500 group-hover:scale-[1.03]"
                        />
                    ) : null}
                </div>
                <div className="p-6">
                {date ? <p className="text-xs text-ink-muted">{date}</p> : null}
                <h3 className="mt-2 text-lg font-semibold text-ink transition-colors group-hover:text-accent">
                    {title}
                </h3>
                </div>
            </Link>
        </article>
    );
}
