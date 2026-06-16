"use server";

import { requireAuth } from "@/backend/lib/auth";

import connectToDatabase from "@/backend/lib/db";
import BlogPost, { IBlogPost } from "@/backend/models/BlogPost";
import { revalidatePath } from "next/cache";
import { translateLocalizedField } from "@/backend/lib/translation-service";
import { z } from "zod";

const localizedString = z.object({
    en: z.string().max(100000),
    ar: z.string().max(100000).optional().default(""),
    de: z.string().max(100000).optional().default(""),
});

const BlogPostSchema = z.object({
    title: localizedString.refine(d => d.en.length > 0, { message: "English title is required" }),
    content: localizedString.refine(d => d.en.length > 0, { message: "English content is required" }),
    slug: z.string().max(200).optional().default(""),
    tags: z.array(z.string().max(50)).max(20).optional().default([]),
    published: z.boolean().optional().default(false),
});

// Helper to generate slug from title
function generateSlug(title: string): string {
    return title
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, "-")
        .replace(/(^-|-$)+/g, "");
}

export async function getPosts({
    limit = 10,
    offset = 0,
    publishedOnly = false,
}: {
    limit?: number;
    offset?: number;
    publishedOnly?: boolean;
} = {}) {
    await connectToDatabase();
    const query = publishedOnly ? { published: true } : {};
    const posts = await BlogPost.find(query)
        .sort({ isPinned: -1, order: 1, createdAt: -1, _id: -1 })
        .skip(offset)
        .limit(limit)
        .lean();

    // Convert _id and dates to string for serialization
    return JSON.parse(JSON.stringify(posts));
}

export async function getPostBySlug(slug: string) {
    await connectToDatabase();
    const post = await BlogPost.findOne({ slug }).lean();
    if (!post) return null;
    return JSON.parse(JSON.stringify(post));
}

import { saveUploadedFile, deleteFile } from "@/backend/lib/upload";

export async function createPost(formData: FormData) {
    await requireAuth();
    try {
        await connectToDatabase();

        const rawData = {
            title: {
                en: (formData.get("title[en]") as string) || "",
                ar: (formData.get("title[ar]") as string) || "",
                de: (formData.get("title[de]") as string) || "",
            },
            content: {
                en: (formData.get("content[en]") as string) || "",
                ar: (formData.get("content[ar]") as string) || "",
                de: (formData.get("content[de]") as string) || "",
            },
            slug: (formData.get("slug") as string) || "",
            tags: (formData.get("tags") as string)?.split(",").map(t => t.trim()).filter(Boolean) || [],
            published: formData.get("published") === "true",
        };

        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        const data: any = BlogPostSchema.parse(rawData);

        // Auto-translate if needed
        await translateLocalizedField(data.title as { en: string; ar?: string; de?: string });
        await translateLocalizedField(data.content as { en: string; ar?: string; de?: string }, true);

        // Auto-generate slug from English title if not provided
        const titleData = data.title as { en: string; ar?: string; de?: string };
        const slug = ((data.slug as string) || generateSlug(titleData.en)) as string;

        // Check for unique slug
        let uniqueSlug = slug;
        let counter = 1;
        while (await BlogPost.findOne({ slug: uniqueSlug })) {
            uniqueSlug = `${slug}-${counter}`;
            counter++;
        }
        data.slug = uniqueSlug;

        const coverImageFile = formData.get("coverImage");
        if (coverImageFile instanceof File && coverImageFile.size > 0) {
            const imageUrl = await saveUploadedFile(coverImageFile);
            if (imageUrl) {
                data.coverImage = imageUrl;
            }
        }

        const newPost = await BlogPost.create(data);

        revalidatePath("/admin");
        revalidatePath("/blog");
        return { success: true, post: JSON.parse(JSON.stringify(newPost)) };
    } catch (error) {
        console.error("Error creating post:", error);
        return { success: false, error: "Failed to create post" };
    }
}

export async function updatePost(id: string, formData: FormData) {
    await requireAuth();
    try {
        await connectToDatabase();

        const rawData = {
            title: {
                en: (formData.get("title[en]") as string) || "",
                ar: (formData.get("title[ar]") as string) || "",
                de: (formData.get("title[de]") as string) || "",
            },
            content: {
                en: (formData.get("content[en]") as string) || "",
                ar: (formData.get("content[ar]") as string) || "",
                de: (formData.get("content[de]") as string) || "",
            },
            slug: (formData.get("slug") as string) || "",
            tags: (formData.get("tags") as string)?.split(",").map(t => t.trim()).filter(Boolean) || [],
            published: formData.get("published") === "true",
        };

        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        const data: any = BlogPostSchema.parse(rawData);

        // Auto-translate if needed
        await translateLocalizedField(data.title as { en: string; ar?: string; de?: string });
        await translateLocalizedField(data.content as { en: string; ar?: string; de?: string }, true);

        const oldPost = await BlogPost.findById(id);

        const coverImageFile = formData.get("coverImage");
        if (coverImageFile instanceof File && coverImageFile.size > 0) {
            const imageUrl = await saveUploadedFile(coverImageFile);
            if (imageUrl) {
                if (oldPost && oldPost.coverImage) {
                    await deleteFile(oldPost.coverImage);
                }
                data.coverImage = imageUrl;
            }
        } else if (typeof coverImageFile === 'string') {
            // Keep existing URL if passed as string (though logic in dialog prevents this usually, it sends file or nothing if unused)
            // Wait, if user didn't change image, we might send the existing URL string or nothing.
            // If we send nothing, we should not overwrite.
            // In dialog: if no new file, it checks `formData.coverImage` (url) and appends it.
            data.coverImage = coverImageFile;
        }

        // If specific fields are missing/empty in FormData, we should be careful not to overwrite with empty strings if that wasn't intended,
        // but here we intend to overwrite with whatever is in the form.

        const updatedPost = await BlogPost.findByIdAndUpdate(id, data, { new: true }).lean();

        revalidatePath("/admin");
        revalidatePath("/blog");
        if (updatedPost) {
            revalidatePath(`/blog/${updatedPost.slug}`);
        }

        return { success: true, post: JSON.parse(JSON.stringify(updatedPost)) };
    } catch (error) {
        console.error("Error updating post:", error);
        return { success: false, error: "Failed to update post" };
    }
}

export async function deletePost(id: string) {
    await requireAuth();
    try {
        await connectToDatabase();
        const post = await BlogPost.findById(id);
        if (post && post.coverImage) {
            await deleteFile(post.coverImage);
        }
        await BlogPost.findByIdAndDelete(id);

        revalidatePath("/admin");
        revalidatePath("/blog");
        return { success: true };
    } catch (error) {
        console.error("Error deleting post:", error);
        return { success: false, error: "Failed to delete post" };
    }
}


import mongoose from "mongoose";

// ... existing code ...

export async function reorderPosts(items: { _id: string; order: number }[]) {
    await requireAuth();
    try {
        await connectToDatabase();
        const operations = items.map((item) => ({
            updateOne: {
                filter: { _id: new mongoose.Types.ObjectId(item._id) },
                update: { $set: { order: item.order } },
            },
        }));
        await BlogPost.bulkWrite(operations);
        revalidatePath("/admin");
        revalidatePath("/", "layout"); // Revalidate everything to be safe
        revalidatePath("/blog");
        return { success: true };
    } catch (error) {
        console.error("Error reordering posts:", error);
        return { success: false, error: "Failed to reorder posts" };
    }
}

export async function togglePostPin(id: string, isPinned: boolean) {
    await requireAuth();
    try {
        await connectToDatabase();
        await BlogPost.findByIdAndUpdate(id, { isPinned });
        revalidatePath("/admin");
        revalidatePath("/", "layout");
        revalidatePath("/blog");
        return { success: true };
    } catch (error) {
        console.error("Error toggling post pin:", error);
        return { success: false, error: "Failed to toggle pin" };
    }
}
