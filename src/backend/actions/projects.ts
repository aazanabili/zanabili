"use server";

import dbConnect from "@/backend/lib/db";
import { Project } from "@/backend/models/Project";
import { revalidatePath } from "next/cache";
import { saveUploadedFile, deleteFile } from "@/backend/lib/upload";
import { translateLocalizedField } from "@/backend/lib/translation-service";
import { requireAuth } from "@/backend/lib/auth";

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
export async function addProject(data: any) {
    await requireAuth();
    await dbConnect();

    try {
        // Check if image is a File and save it
        if (data.image instanceof File) {
            const imageUrl = await saveUploadedFile(data.image);
            if (imageUrl) {
                data.image = imageUrl;
            } else {
                console.error("Image upload failed");
                return { success: false, error: "Image upload failed" };
            }
        } else if (!data.image) {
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
export async function updateProject(id: string, data: any) {
    await requireAuth();

    try {
        const oldProject = await Project.findById(id);

        // Check if image is a File and save it
        if (data.image instanceof File && data.image.size > 0) {
            const imageUrl = await saveUploadedFile(data.image);
            if (imageUrl) {
                if (oldProject && oldProject.image) {
                    await deleteFile(oldProject.image);
                }
                data.image = imageUrl;
            }
        } else {
            delete data.image; // Don't overwrite with null/empty if not present
        }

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
