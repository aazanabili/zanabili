"use client";

import { useState } from "react";
import { BlogCard } from "@/frontend/components/blog/BlogCard";
import { Input } from "@/frontend/components/ui/input";
import { Search } from "lucide-react";

interface BlogListProps {
    posts: any[];
    locale: string;
}

export function BlogList({ posts, locale }: BlogListProps) {
    const [searchQuery, setSearchQuery] = useState("");

    const filteredPosts = posts.filter(post => {
        const query = searchQuery.toLowerCase();
        const currentLang = locale as 'en' | 'ar' | 'de';

        // Search in title and content of current language, fallback to English
        const title = (post.title[currentLang] || post.title.en || "").toLowerCase();
        const content = (post.content[currentLang] || post.content.en || "").toLowerCase();

        return title.includes(query) || content.includes(query);
    });

    return (
        <div className="space-y-8">
            {/* Search Bar */}
            <div className="relative max-w-md mx-auto md:mx-0">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Input
                    placeholder="Search articles..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="pl-9"
                />
            </div>

            {/* Results */}
            {filteredPosts.length === 0 ? (
                <div className="text-center py-20">
                    <p className="text-xl text-muted-foreground">
                        {searchQuery ? "No articles match your search." : "No posts found."}
                    </p>
                </div>
            ) : (
                <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
                    {filteredPosts.map((post: any) => (
                        <BlogCard key={post._id} post={post} locale={locale} />
                    ))}
                </div>
            )}
        </div>
    );
}
