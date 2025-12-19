"use server";

import dbConnect from "@/lib/db";
import { Skill, ISkill } from "@/models/Skill";
import { Project, IProject } from "@/models/Project";
import { SiteConfig } from "@/models/SiteConfig";
import { revalidatePath } from "next/cache";

// --- Skills ---
export async function getSkills() {
    await dbConnect();
    const skills = await Skill.find({}).lean();
    return JSON.parse(JSON.stringify(skills));
}

import { saveUploadedFile } from "@/lib/upload";

// ...

export async function addSkill(data: any) {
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

    await Skill.create(data);
    revalidatePath("/");
    revalidatePath("/admin");
}

export async function deleteSkill(id: string) {
    try {
        await dbConnect();
        await Skill.findByIdAndDelete(id);
        revalidatePath("/");
        revalidatePath("/admin");
        return { success: true };
    } catch (error) {
        console.error("Failed to delete skill:", error);
        return { success: false, error: "Failed to delete skill" };
    }
}

export async function updateSkill(id: string, data: any) {
    await dbConnect();

    // Check if image is a File and save it
    if (data.image instanceof File && data.image.size > 0) {
        const imageUrl = await saveUploadedFile(data.image);
        if (imageUrl) {
            data.image = imageUrl;
        }
    } else {
        // If not a new file, don't overwrite with "undefined" or empty object
        delete data.image;
    }

    await Skill.findByIdAndUpdate(id, data);
    revalidatePath("/");
    revalidatePath("/admin");
}

// --- Projects ---
export async function getProjects() {
    await dbConnect();
    const projects = await Project.find({}).lean();
    return JSON.parse(JSON.stringify(projects));
}

export async function addProject(data: any) {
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

    await Project.create(data);
    revalidatePath("/");
    revalidatePath("/admin");
}

export async function updateProject(id: string, data: any) {
    await dbConnect();

    // Check if image is a File and save it
    if (data.image instanceof File && data.image.size > 0) {
        const imageUrl = await saveUploadedFile(data.image);
        if (imageUrl) {
            data.image = imageUrl;
        }
    } else {
        delete data.image;
    }

    await Project.findByIdAndUpdate(id, data);
    revalidatePath("/");
    revalidatePath("/admin");
}

export async function deleteProject(id: string) {
    try {
        await dbConnect();
        await Project.findByIdAndDelete(id);
        revalidatePath("/");
        revalidatePath("/admin");
        return { success: true };
    } catch (error) {
        console.error("Failed to delete project:", error);
        return { success: false, error: "Failed to delete project" };
    }
}

// --- Site Config ---

export async function getSiteConfig(section: string) {
    await dbConnect();
    const config = await SiteConfig.findOne({ section }).lean();
    return JSON.parse(JSON.stringify(config)) || null;
}

export async function updateSiteConfig(section: string, content: any) {
    try {
        await dbConnect();
        // Upsert: update if exists, insert if not
        await SiteConfig.findOneAndUpdate(
            { section },
            { $set: { section, content } },
            { upsert: true, new: true }
        );
        revalidatePath("/");
        revalidatePath("/admin");
        return { success: true };
    } catch (error) {
        console.error("Failed to update site config:", error);
        return { success: false, error: "Failed to update configuration" };
    }
}
