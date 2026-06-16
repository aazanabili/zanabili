"use server";

import dbConnect from "@/backend/lib/db";
import { Project } from "@/backend/models/Project";
import { revalidatePath } from "next/cache";
import { saveUploadedFile, deleteFile } from "@/backend/lib/upload";
import { translateLocalizedField } from "@/backend/lib/translation-service";
import { requireAuth } from "@/backend/lib/auth";
import { z } from "zod";

const LocalizedString = z.object({
    en: z.string().max(50000),
    ar: z.string().max(50000).optional().default(""),
    de: z.string().max(50000).optional().default(""),
});

const ProjectSchema = z.object({
    title: LocalizedString.refine(d => d.en.length > 0, { message: "English title is required" }),
    description: LocalizedString.refine(d => d.en.length > 0, { message: "English description is required" }),
    slug: z.string().max(200).optional().default(""),
    tech_stack: z.array(z.string().max(50)).max(30).optional().default([]),
    live_url: z.string().url().max(500).optional().or(z.literal("")),
    repo_url: z.string().url().max(500).optional().or(z.literal("")),
    order: z.number().optional().default(0),
    isPinned: z.boolean().optional().default(false),
});

// Helper to generate slug from title
function generateSlug(title: string): string {
    return title
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, "-")
        .replace(/(^-|-$)+/g, "");
}

// --- Projects ---
export async function getProjects() {
    await dbConnect();
    const projects = await Project.find({}).sort({ isPinned: -1, order: 1, createdAt: -1, _id: -1 }).lean();
    return JSON.parse(JSON.stringify(projects));
}

export async function getProjectBySlug(slug: string) {
    await dbConnect();
    // Try find by slug first
    let project = await Project.findOne({ slug }).lean();

    // If not found, try by ID (fallback for old projects)
    if (!project && slug.match(/^[0-9a-fA-F]{24}$/)) {
        project = await Project.findById(slug).lean();
    }

    if (!project) return null;
    return JSON.parse(JSON.stringify(project));
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export async function addProject(formData: FormData) {
    await requireAuth();
    await dbConnect();

    try {
        // Construct data object manually from FormData, checking for nulls
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        const rawData = {
            title: {
                en: (formData.get("title[en]") as string) || "",
                ar: (formData.get("title[ar]") as string) || "",
                de: (formData.get("title[de]") as string) || "",
            },
            description: {
                en: (formData.get("description[en]") as string) || "",
                ar: (formData.get("description[ar]") as string) || "",
                de: (formData.get("description[de]") as string) || "",
            },
            slug: (formData.get("slug") as string) || "",
            tech_stack: (formData.get("tech_stack") as string)?.split(",").map(t => t.trim()).filter(Boolean) || [],
            live_url: (formData.get("live_url") as string) || "",
            repo_url: (formData.get("repo_url") as string) || "",
            order: 0,
            isPinned: false,
        };

        const validated = ProjectSchema.parse(rawData);
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        const data: any = { ...validated };

        const imageFile = formData.get("image");
        if (imageFile instanceof File && imageFile.size > 0) {
            const imageUrl = await saveUploadedFile(imageFile);
            if (imageUrl) {
                data.image = imageUrl;
            } else {
                console.error("Image upload failed");
                return { success: false, error: "Image upload failed" };
            }
        } else {
            // If no image provided at all (and it's required by schema)
            return { success: false, error: "Project image is required" };
        }

        console.log("[Project Action] Processing translation for Add Project...");
        if (data.title) {
            console.log("[Project Action] Translating title...");
            await translateLocalizedField(data.title);
        }
        if (data.description) {
            console.log("[Project Action] Translating description (HTML)...");
            await translateLocalizedField(data.description, true);
        }

        // Auto-generate slug from English title if not provided
        const slug = data.slug || generateSlug(data.title.en);

        // Check for unique slug
        let uniqueSlug = slug;
        let counter = 1;
        while (await Project.findOne({ slug: uniqueSlug })) {
            uniqueSlug = `${slug}-${counter}`;
            counter++;
        }
        data.slug = uniqueSlug;

        await Project.create(data);
        revalidatePath("/");
        revalidatePath("/admin");
        return { success: true };
    } catch (error: any) {
        console.error("Failed to create project:", error);
        return { success: false, error: error.message || "Failed to create project" };
    }
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export async function updateProject(id: string, formData: FormData) {
    await requireAuth();

    try {
        const oldProject = await Project.findById(id);

        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        const rawData = {
            title: {
                en: (formData.get("title[en]") as string) || "",
                ar: (formData.get("title[ar]") as string) || "",
                de: (formData.get("title[de]") as string) || "",
            },
            description: {
                en: (formData.get("description[en]") as string) || "",
                ar: (formData.get("description[ar]") as string) || "",
                de: (formData.get("description[de]") as string) || "",
            },
            slug: (formData.get("slug") as string) || "",
            tech_stack: (formData.get("tech_stack") as string)?.split(",").map(t => t.trim()).filter(Boolean) || [],
            live_url: (formData.get("live_url") as string) || "",
            repo_url: (formData.get("repo_url") as string) || "",
            order: 0,
            isPinned: false,
        };

        const validated = ProjectSchema.parse(rawData);
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        const data: any = { ...validated };

        const imageFile = formData.get("image");
        if (imageFile instanceof File && imageFile.size > 0) {
            const imageUrl = await saveUploadedFile(imageFile);
            if (imageUrl) {
                if (oldProject && oldProject.image) {
                    await deleteFile(oldProject.image);
                }
                data.image = imageUrl;
            }
        } else if (typeof imageFile === 'string') {
            // If passed as string (existing URL), keep it? 
            // Usually form doesn't send string for file input. 
            // But if we want to support it:
            // data.image = imageFile; 
            // Logic in ProjectForm usually sends file only if new one selected.
            // If not selected, we don't send "image" field?
            // Or we send nothing.
            // If we send nothing, we shouldn't overwrite existing image.
        }

        // If imageFile is null/undefined/empty string, we do NOT set data.image, so it updates only other fields.

        console.log("[Project Action] Processing translation for Update Project...");
        if (data.title) {
            console.log("[Project Action] Translating title...");
            await translateLocalizedField(data.title);
        }
        if (data.description) {
            console.log("[Project Action] Translating description (HTML)...");
            await translateLocalizedField(data.description, true);
        }

        // Slug logic for update
        if (data.title?.en && (!oldProject?.slug || data.slug !== oldProject?.slug)) {
            let slug = data.slug || generateSlug(data.title.en);
            let uniqueSlug = slug;
            let counter = 1;
            while (await Project.findOne({ slug: uniqueSlug, _id: { $ne: id } })) {
                uniqueSlug = `${slug}-${counter}`;
                counter++;
            }
            data.slug = uniqueSlug;
        }

        await Project.findByIdAndUpdate(id, data);
        revalidatePath("/");
        revalidatePath("/admin");
        return { success: true };
    } catch (error: any) {
        console.error("Failed to update project:", error);
        return { success: false, error: error.message || "Failed to update project" };
    }
}

export async function deleteProject(id: string) {
    await requireAuth();
    try {
        await dbConnect();
        const project = await Project.findById(id);
        if (project && project.image) {
            await deleteFile(project.image);
        }
        await Project.findByIdAndDelete(id);
        revalidatePath("/");
        revalidatePath("/admin");
        return { success: true };
    } catch (error) {
        console.error("Failed to delete project:", error);
        return { success: false, error: "Failed to delete project" };
    }
}

import mongoose from "mongoose";

// ... existing code ...

export async function reorderProjects(items: { _id: string; order: number }[]) {
    await requireAuth();
    try {
        await dbConnect();
        const operations = items.map((item) => ({
            updateOne: {
                filter: { _id: new mongoose.Types.ObjectId(item._id) },
                update: { $set: { order: item.order } },
            },
        }));
        await Project.bulkWrite(operations);
        revalidatePath("/");
        revalidatePath("/admin");
        return { success: true };
    } catch (error) {
        console.error("Error reordering projects:", error);
        return { success: false, error: "Failed to reorder projects" };
    }
}

export async function toggleProjectPin(id: string, isPinned: boolean) {
    await requireAuth();
    try {
        await dbConnect();
        await Project.findByIdAndUpdate(id, { isPinned });
        revalidatePath("/");
        revalidatePath("/admin");
        return { success: true };
    } catch (error) {
        console.error("Error toggling project pin:", error);
        return { success: false, error: "Failed to toggle pin" };
    }
}
