"use client";

import Image from "next/image";
import { useTranslations } from "next-intl";
import { ArrowRight } from "lucide-react";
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

interface BlogRowProps {
    post: BlogPost;
    locale: string;
    /** Mirrors the row so the image and text swap sides on wide screens. */
    reverse?: boolean;
}

function isLocalSrc(src: string): boolean {
    return src.startsWith("/");
}

function toPlainText(html: string): string {
    return html
        .replace(/<[^>]*>/g, " ")
        .replace(/&nbsp;/g, " ")
        .replace(/\s+/g, " ")
        .trim();
}

export function BlogRow({ post, locale, reverse = false }: BlogRowProps) {
    const t = useTranslations("Common.actions");
    const currentLang = locale as "en" | "ar" | "de";

    const title = post.title?.[currentLang] || post.title?.en || "";
    const contentHtml = post.content?.[currentLang] || post.content?.en || "";
    const excerpt = toPlainText(contentHtml).slice(0, 400);
    const coverImage: string = typeof post.coverImage === "string" ? post.coverImage : "";
    const date = post.createdAt
        ? new Date(post.createdAt).toLocaleDateString(locale)
        : "";

    return (
        <article
            className={`grid md:grid-cols-[2fr,3fr] gap-10 items-center ${
                reverse ? "md:[&>*:first-child]:order-2" : ""
            }`}
        >
            <Link href={`/blog/${post.slug}`} className="group block" aria-label={title}>
                <div className="relative aspect-[16/10] overflow-hidden rounded-[20px] bg-surface">
                    {coverImage ? (
                        <Image
                            src={coverImage}
                            alt={title}
                            fill
                            sizes="(max-width: 768px) 100vw, 40vw"
                            unoptimized={!isLocalSrc(coverImage)}
                            className="object-cover transition-transform duration-500 group-hover:scale-[1.03]"
                        />
                    ) : null}
                </div>
            </Link>

            <div>
                {date ? <p className="text-xs text-ink-muted">{date}</p> : null}
                <h2 className="mt-2 text-[clamp(1.375rem,2.5vw,2rem)] font-semibold leading-tight text-ink">
                    <Link
                        href={`/blog/${post.slug}`}
                        className="transition-colors hover:text-accent"
                    >
                        {title}
                    </Link>
                </h2>
                {excerpt ? (
                    <p className="mt-2 line-clamp-2 text-ink-muted">{excerpt}</p>
                ) : null}
                <Link
                    href={`/blog/${post.slug}`}
                    className="mt-4 inline-flex items-center gap-1.5 text-sm font-medium text-accent transition-colors hover:underline"
                >
                    {t("readMore")}
                    <ArrowRight className="size-4 rtl:rotate-180" />
                </Link>
            </div>
        </article>
    );
}
