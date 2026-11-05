"use client";

import { useState } from "react";
import { useTranslations } from "next-intl";
import { Search } from "lucide-react";
import { Input } from "@/frontend/components/ui/input";
import { Reveal } from "@/frontend/components/motion/Reveal";
import { BlogRow } from "@/frontend/components/blog/BlogRow";

interface BlogListProps {
    posts: any[];
    locale: string;
}

export function BlogList({ posts, locale }: BlogListProps) {
    const [searchQuery, setSearchQuery] = useState("");
    const t = useTranslations("BlogPage");
    const currentLang = locale as 'en' | 'ar' | 'de';

    const filteredPosts = posts.filter(post => {
        const query = searchQuery.toLowerCase();
        if (!query) return true;

        // Search in title and content of current language, fallback to English
        const title = (post.title[currentLang] || post.title.en || "").toLowerCase();
        const content = (post.content[currentLang] || post.content.en || "").toLowerCase();

        return title.includes(query) || content.includes(query);
    });

    return (
        <div>
            {/* Search Bar */}
            <div className="relative max-w-md">
                <Search className="absolute start-3 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-muted" />
                <Input
                    placeholder={t("searchPlaceholder")}
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="ps-9"
                    aria-label={t("searchPlaceholder")}
                />
            </div>

            {/* Results */}
            {filteredPosts.length === 0 ? (
                <div className="py-20 text-center">
                    <p className="text-ink-muted">
                        {searchQuery ? t("noResults") : t("noPosts")}
                    </p>
                </div>
            ) : (
                <div className="mt-16 flex flex-col gap-16 md:gap-24">
                    {filteredPosts.map((post: any, index: number) => (
                        <Reveal key={post._id} delay={(index % 2) * 0.08}>
                            <BlogRow post={post} locale={locale} reverse={index % 2 === 1} />
                        </Reveal>
                    ))}
                </div>
            )}
        </div>
    );
}
