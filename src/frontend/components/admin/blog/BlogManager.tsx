"use client";

import { useState } from "react";
import { Button } from "@/frontend/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/frontend/components/ui/card";
import { PostEditorDialog } from "./PostEditorDialog";
import { deletePost } from "@/backend/actions/blog";
import { Badge } from "@/frontend/components/ui/badge";
import { Edit, Trash } from "lucide-react";

import { useRouter } from "next/navigation";
import { Input } from "@/frontend/components/ui/input";
import { Search } from "lucide-react";

interface BlogManagerProps {
    posts: any[];
}

export function BlogManager({ posts }: BlogManagerProps) {
    const router = useRouter();
    const [searchQuery, setSearchQuery] = useState("");

    const handleDelete = async (id: string) => {
        if (confirm("Are you sure you want to delete this post?")) {
            await deletePost(id);
            router.refresh();
        }
    };

    const filteredPosts = posts.filter(post => {
        const query = searchQuery.toLowerCase();
        const titleEn = post.title?.en?.toLowerCase() || "";
        const titleAr = post.title?.ar?.toLowerCase() || "";
        // const titleDe = post.title?.de?.toLowerCase() || ""; // Assuming 'de' exists if used elsewhere
        const contentEn = post.content?.en?.toLowerCase() || "";
        const contentAr = post.content?.ar?.toLowerCase() || "";
        const slug = post.slug?.toLowerCase() || "";

        return titleEn.includes(query) ||
            titleAr.includes(query) ||
            contentEn.includes(query) ||
            contentAr.includes(query) ||
            slug.includes(query);
    });

    return (
        <Card>
            <CardHeader className="flex flex-row items-center justify-between gap-4">
                <CardTitle>Blog Posts</CardTitle>
                <div className="flex items-center gap-2 flex-1 max-w-sm ml-auto mr-4">
                    <Search className="w-4 h-4 text-muted-foreground" />
                    <Input
                        placeholder="Search posts..."
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        className="h-8"
                    />
                </div>
                <PostEditorDialog />
            </CardHeader>
            <CardContent>
                {filteredPosts.length === 0 ? (
                    <p className="text-muted-foreground text-center py-8">
                        {searchQuery ? "No posts match your search." : "No posts found."}
                    </p>
                ) : (
                    <div className="grid gap-4">
                        {filteredPosts.map((post) => (
                            <div key={post._id} className="flex items-center justify-between p-4 border rounded-lg">
                                <div className="flex items-center gap-4">
                                    {post.coverImage ? (
                                        <img src={post.coverImage} alt={post.title.en} className="w-16 h-10 rounded object-cover" />
                                    ) : (
                                        <div className="w-16 h-10 rounded bg-secondary flex items-center justify-center text-xs">No Img</div>
                                    )}
                                    <div>
                                        <h4 className="font-semibold">{post.title.en || post.title.ar || "Untitled"}</h4>
                                        <div className="flex gap-2 text-xs text-muted-foreground">
                                            <span>{new Date(post.createdAt).toLocaleDateString()}</span>
                                            {post.published ? (
                                                <Badge variant="default" className="text-[10px] h-4">Published</Badge>
                                            ) : (
                                                <Badge variant="secondary" className="text-[10px] h-4">Draft</Badge>
                                            )}
                                        </div>
                                    </div>
                                </div>
                                <div className="flex gap-2">
                                    <PostEditorDialog post={post} trigger={
                                        <Button variant="outline" size="icon" className="h-8 w-8">
                                            <Edit className="h-4 w-4" />
                                        </Button>
                                    } />
                                    <Button
                                        variant="destructive"
                                        size="icon"
                                        className="h-8 w-8"
                                        onClick={() => handleDelete(post._id)}
                                    >
                                        <Trash className="h-4 w-4" />
                                    </Button>
                                </div>
                            </div>
                        ))}
                    </div>
                )}
            </CardContent>
        </Card>
    );
}
