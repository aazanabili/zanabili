import { getPosts } from "@/backend/actions/blog";
import { BlogList } from "@/frontend/components/blog/BlogList";
import { Button } from "@/frontend/components/ui/button";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { Navbar } from "@/frontend/components/Navbar";

export default async function BlogPage({ params }: { params: Promise<{ locale: string }> }) {
    // Safely handle params
    const resolvedParams = await Promise.resolve(params);
    const currentLocale = resolvedParams.locale;

    const posts = await getPosts({ publishedOnly: true, limit: 100 }); // Increase limit for client-side search

    return (
        <div className="flex min-h-screen flex-col">
            <Navbar />
            <div className="container mx-auto py-12 px-4">
                <div className="flex items-center gap-4 mb-8">
                    <Link href={`/${currentLocale}`}>
                        <Button variant="ghost" size="icon">
                            <ArrowLeft className="w-5 h-5" />
                        </Button>
                    </Link>
                    <div>
                        <h1 className="text-4xl md:text-5xl font-extrabold tracking-tight bg-clip-text text-transparent bg-gradient-to-r from-foreground to-muted-foreground/80">Blog</h1>
                        <p className="text-muted-foreground mt-2 text-lg">Latest updates and articles.</p>
                    </div>
                </div>

                <BlogList posts={posts} locale={currentLocale} />
            </div>
        </div>
    );
}
