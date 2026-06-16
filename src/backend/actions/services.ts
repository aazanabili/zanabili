"use server";

import dbConnect from "@/backend/lib/db";
import { Service } from "@/backend/models/Service";
import { revalidatePath } from "next/cache";
import { translateLocalizedField } from "@/backend/lib/translation-service";
import { requireAuth } from "@/backend/lib/auth";
import { z } from "zod";

const LocalizedString = z.object({
    en: z.string().max(100000),
    ar: z.string().max(100000).optional().default(""),
    de: z.string().max(100000).optional().default(""),
});

const ServiceSchema = z.object({
    title: LocalizedString.refine(d => d.en.length > 0, { message: "English title is required" }).optional(),
    description: LocalizedString.optional(),
    icon: z.string().max(100).optional(),
    price: z.string().max(100).optional(),
    features: z.array(z.string().max(200)).max(20).optional(),
    order: z.number().optional(),
    isPinned: z.boolean().optional(),
});

// --- Services ---
export async function getServices() {
    await dbConnect();
    const services = await Service.find({}).sort({ isPinned: -1, order: 1, createdAt: -1, _id: -1 }).lean();
    return JSON.parse(JSON.stringify(services));
}

export async function addService(data: any) {
    await requireAuth();
    await dbConnect();
    try {
        const validated = ServiceSchema.parse(data);
        if (validated.title) await translateLocalizedField(validated.title);
        if (validated.description) await translateLocalizedField(validated.description, true);
        await Service.create(validated);
        revalidatePath("/");
        revalidatePath("/admin");
        return { success: true };
    } catch (error: any) {
        if (error instanceof z.ZodError) {
            return { success: false, error: error.issues.map(e => e.message).join(", ") };
        }
        console.error("Failed to add service:", error);
        return { success: false, error: error.message || "Failed to add service" };
    }
}

export async function updateService(id: string, data: any) {
    await requireAuth();
    try {
        await dbConnect();
        const validated = ServiceSchema.parse(data);
        if (validated.title) await translateLocalizedField(validated.title);
        if (validated.description) await translateLocalizedField(validated.description, true);
        await Service.findByIdAndUpdate(id, validated);
        revalidatePath("/");
        revalidatePath("/admin");
        return { success: true };
    } catch (error: any) {
        if (error instanceof z.ZodError) {
            return { success: false, error: error.issues.map(e => e.message).join(", ") };
        }
        console.error("Failed to update service:", error);
        return { success: false, error: "Failed to update service" };
    }
}

export async function deleteService(id: string) {
    await requireAuth();
    try {
        await dbConnect();
        await Service.findByIdAndDelete(id);
        revalidatePath("/");
        revalidatePath("/admin");
        return { success: true };
    } catch (error) {
        console.error("Failed to delete service:", error);
        return { success: false, error: "Failed to delete service" };
    }
}

import mongoose from "mongoose";

// ... existing code ...

export async function reorderServices(items: { _id: string; order: number }[]) {
    await requireAuth();
    try {
        await dbConnect();
        const operations = items.map((item) => ({
            updateOne: {
                filter: { _id: new mongoose.Types.ObjectId(item._id) },
                update: { $set: { order: item.order } },
            },
        }));
        await Service.bulkWrite(operations);
        revalidatePath("/");
        revalidatePath("/admin");
        return { success: true };
    } catch (error) {
        console.error("Error reordering services:", error);
        return { success: false, error: "Failed to reorder services" };
    }
}

export async function toggleServicePin(id: string, isPinned: boolean) {
    await requireAuth();
    try {
        await dbConnect();
        await Service.findByIdAndUpdate(id, { isPinned });
        revalidatePath("/");
        revalidatePath("/admin");
        return { success: true };
    } catch (error) {
        console.error("Error toggling service pin:", error);
        return { success: false, error: "Failed to toggle pin" };
    }
}
