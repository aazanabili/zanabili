import { getPosts } from "@/backend/actions/blog";
import { BlogCard } from "@/frontend/components/blog/BlogCard";
import { Button } from "@/frontend/components/ui/button";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { Navbar } from "@/frontend/components/Navbar";

export default async function BlogPage({ params }: { params: Promise<{ locale: string }> }) {
    const { locale } = await params;

    // Waiting for params is required in Next js 15+ if dynamically accessed, 
    // but here we might get them as props. 
    // However, in Next 15, params is a promise. 
    // Wait, the project version is "next": "16.0.10" (which implies canary or RC? No, 15 is current stable. 16??)
    // The package.json said "next": "16.0.10". That's very new or a typo in package.json provided earlier?
    // "next": "16.0.10" -> Next.js 15 was release recently. 16 isn't out.
    // Maybe it's 15.0.x or actually 14. 
    // Checking package.json again... "next": "16.0.10" ?? 
    // Wait, let's assume standard Next.js 14/15 behavior.
    // If it's 15, params is a Promise.
    // I should await params if I can.

    // Safely handle params
    const resolvedParams = await Promise.resolve(params);
    const currentLocale = resolvedParams.locale;

    const posts = await getPosts({ publishedOnly: true, limit: 20 });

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
                        <h1 className="text-4xl font-bold tracking-tight">Blog</h1>
                        <p className="text-muted-foreground mt-2">Latest updates and articles.</p>
                    </div>
                </div>

                {posts.length === 0 ? (
                    <div className="text-center py-20">
                        <p className="text-xl text-muted-foreground">No posts found.</p>
                    </div>
                ) : (
                    <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
                        {posts.map((post: any) => (
                            <BlogCard key={post._id} post={post} locale={currentLocale} />
                        ))}
                    </div>
                )}
            </div>
        </div>
    );
}
