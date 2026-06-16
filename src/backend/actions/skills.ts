"use server";

import dbConnect from "@/backend/lib/db";
import { Skill } from "@/backend/models/Skill";
import { revalidatePath } from "next/cache";
import { saveUploadedFile, deleteFile } from "@/backend/lib/upload";
import { translateLocalizedField } from "@/backend/lib/translation-service";
import { requireAuth } from "@/backend/lib/auth";
import { z } from "zod";

const LocalizedString = z.object({
    en: z.string().max(100000),
    ar: z.string().max(100000).optional().default(""),
    de: z.string().max(100000).optional().default(""),
});

const SkillSchema = z.object({
    name: LocalizedString.refine(d => d.en.length > 0, { message: "English name is required" }).optional(),
    description: LocalizedString.optional(),
    category: z.string().max(100).optional(),
    proficiency: z.number().min(0).max(100).optional(),
    icon: z.string().max(500).optional(),
    image: z.any().optional(),
});

// --- Skills ---
export async function getSkills() {
    await dbConnect();
    const skills = await Skill.find({}).sort({ isPinned: -1, order: 1, createdAt: -1, _id: -1 }).lean();
    return JSON.parse(JSON.stringify(skills));
}

export async function addSkill(data: any) {
    await requireAuth();
    await dbConnect();

    try {
        const validated = SkillSchema.parse(data);
        // Check if image is a File and save it
        if (data.image instanceof File) {
            const imageUrl = await saveUploadedFile(data.image);
            if (imageUrl) {
                (validated as Record<string, unknown>).image = imageUrl;
            }
        }

        // Translation is best-effort — don't block saving
        try {
            if (validated.name) await translateLocalizedField(validated.name);
            if (validated.description) await translateLocalizedField(validated.description);
        } catch (translationError) {
            console.warn("Translation failed, saving without translations:", translationError);
        }

        await Skill.create(validated);
        revalidatePath("/");
        revalidatePath("/admin");
        return { success: true };
    } catch (error: any) {
        if (error instanceof z.ZodError) {
            return { success: false, error: error.issues.map(e => e.message).join(", ") };
        }
        console.error("Failed to add skill:", error);
        return { success: false, error: error.message || "Failed to add skill" };
    }
}

export async function deleteSkill(id: string) {
    await requireAuth();
    try {
        await dbConnect();
        const skill = await Skill.findById(id);
        if (skill && skill.image) {
            await deleteFile(skill.image);
        }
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
    await requireAuth();
    await dbConnect();

    try {
        const validated = SkillSchema.parse(data);
        const merged: Record<string, unknown> = { ...validated };
        const oldSkill = await Skill.findById(id);

        // Check if image is a File and save it
        if (data.image instanceof File && data.image.size > 0) {
            const imageUrl = await saveUploadedFile(data.image);
            if (imageUrl) {
                if (oldSkill && oldSkill.image) {
                    await deleteFile(oldSkill.image);
                }
                merged.image = imageUrl;
            }
        }

        // Translation is best-effort — don't block saving
        try {
            if (validated.name) await translateLocalizedField(validated.name);
            if (validated.description) await translateLocalizedField(validated.description);
        } catch (translationError) {
            console.warn("Translation failed, saving without translations:", translationError);
        }

        await Skill.findByIdAndUpdate(id, merged);
        revalidatePath("/");
        revalidatePath("/admin");
        return { success: true };
    } catch (error: any) {
        if (error instanceof z.ZodError) {
            return { success: false, error: error.issues.map(e => e.message).join(", ") };
        }
        console.error("Failed to update skill:", error);
        return { success: false, error: error.message || "Failed to update skill" };
    }
}

import mongoose from "mongoose";

// ... existing code ...

export async function reorderSkills(items: { _id: string; order: number }[]) {
    await requireAuth();
    try {
        await dbConnect();
        const operations = items.map((item) => ({
            updateOne: {
                filter: { _id: new mongoose.Types.ObjectId(item._id) },
                update: { $set: { order: item.order } },
            },
        }));
        await Skill.bulkWrite(operations);
        revalidatePath("/");
        revalidatePath("/admin");
        return { success: true };
    } catch (error) {
        console.error("Error reordering skills:", error);
        return { success: false, error: "Failed to reorder skills" };
    }
}

export async function toggleSkillPin(id: string, isPinned: boolean) {
    await requireAuth();
    try {
        await dbConnect();
        await Skill.findByIdAndUpdate(id, { isPinned });
        revalidatePath("/");
        revalidatePath("/admin");
        return { success: true };
    } catch (error) {
        console.error("Error toggling skill pin:", error);
        return { success: false, error: "Failed to toggle pin" };
    }
}
