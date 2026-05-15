"use server";

import dbConnect from "@/backend/lib/db";
import { Skill } from "@/backend/models/Skill";
import { revalidatePath } from "next/cache";
import { saveUploadedFile, deleteFile } from "@/backend/lib/upload";
import { translateLocalizedField } from "@/backend/lib/translation-service";
import { requireAuth } from "@/backend/lib/auth";

// --- Skills ---
export async function getSkills() {
    await dbConnect();
    const skills = await Skill.find({}).sort({ isPinned: -1, order: 1, createdAt: -1, _id: -1 }).lean();
    return JSON.parse(JSON.stringify(skills));
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export async function addSkill(data: any) {
    await requireAuth();
    await dbConnect();

    try {
        // Check if image is a File and save it
        if (data.image instanceof File) {
            const imageUrl = await saveUploadedFile(data.image);
            if (imageUrl) {
                data.image = imageUrl;
            } else {
                delete data.image; // failed or empty
            }
        }

        // Translation is best-effort — don't block saving
        try {
            if (data.name) await translateLocalizedField(data.name);
            if (data.description) await translateLocalizedField(data.description);
        } catch (translationError) {
            console.warn("Translation failed, saving without translations:", translationError);
        }

        await Skill.create(data);
        revalidatePath("/");
        revalidatePath("/admin");
        return { success: true };
    } catch (error: any) {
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

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export async function updateSkill(id: string, data: any) {
    await requireAuth();
    await dbConnect();

    try {
        const oldSkill = await Skill.findById(id);

        // Check if image is a File and save it
        if (data.image instanceof File && data.image.size > 0) {
            const imageUrl = await saveUploadedFile(data.image);
            if (imageUrl) {
                if (oldSkill && oldSkill.image) {
                    await deleteFile(oldSkill.image);
                }
                data.image = imageUrl;
            }
        } else {
            // If not a new file, don't overwrite with "undefined" or empty object
            delete data.image;
        }

        // Translation is best-effort — don't block saving
        try {
            if (data.name) await translateLocalizedField(data.name);
            if (data.description) await translateLocalizedField(data.description);
        } catch (translationError) {
            console.warn("Translation failed, saving without translations:", translationError);
        }

        await Skill.findByIdAndUpdate(id, data);
        revalidatePath("/");
        revalidatePath("/admin");
        return { success: true };
    } catch (error: any) {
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
