"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { PostEditorDialog } from "./PostEditorDialog";
import { deletePost } from "@/actions/blog";
import { Badge } from "@/components/ui/badge";
import { Edit, Trash } from "lucide-react";

interface BlogManagerProps {
    posts: any[];
}

export function BlogManager({ posts }: BlogManagerProps) {
    const handleDelete = async (id: string) => {
        if (confirm("Are you sure you want to delete this post?")) {
            await deletePost(id);
        }
    };

    return (
        <Card>
            <CardHeader className="flex flex-row items-center justify-between">
                <CardTitle>Blog Posts</CardTitle>
                <PostEditorDialog />
            </CardHeader>
            <CardContent>
                {posts.length === 0 ? (
                    <p className="text-muted-foreground text-center py-8">No posts found.</p>
                ) : (
                    <div className="grid gap-4">
                        {posts.map((post) => (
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
