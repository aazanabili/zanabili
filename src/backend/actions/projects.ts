"use server";

import dbConnect from "@/backend/lib/db";
import { Project } from "@/backend/models/Project";
import { revalidatePath } from "next/cache";
import { saveUploadedFile, deleteFile } from "@/backend/lib/upload";
import { translateLocalizedField } from "@/backend/lib/translation-service";
import { requireAuth } from "@/backend/lib/auth";

// --- Projects ---
export async function getProjects() {
    await dbConnect();
    const projects = await Project.find({}).lean();
    return JSON.parse(JSON.stringify(projects));
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export async function addProject(data: any) {
    await requireAuth();
    await dbConnect();

    // Check if image is a File and save it
    if (data.image instanceof File) {
        const imageUrl = await saveUploadedFile(data.image);
        if (imageUrl) {
            data.image = imageUrl;
        } else {
            delete data.image; // failed or empty
        }
    }

    if (data.title) await translateLocalizedField(data.title);
    if (data.description) await translateLocalizedField(data.description);

    await Project.create(data);
    revalidatePath("/");
    revalidatePath("/admin");
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export async function updateProject(id: string, data: any) {
    await requireAuth();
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
        delete data.image;
    }

    if (data.title) await translateLocalizedField(data.title);
    if (data.description) await translateLocalizedField(data.description);

    await Project.findByIdAndUpdate(id, data);
    revalidatePath("/");
    revalidatePath("/admin");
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
