"use server";

import dbConnect from "@/backend/lib/db";
import { Testimonial } from "@/backend/models/Testimonial";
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

const TestimonialSchema = z.object({
    clientName: LocalizedString.refine(d => d.en.length > 0, { message: "English client name is required" }).optional(),
    clientTitle: LocalizedString.optional(),
    clientCompany: z.string().max(200).optional(),
    content: LocalizedString.refine(d => d.en.length > 0, { message: "English content is required" }).optional(),
    rating: z.number().min(1).max(5).optional(),
    clientImage: z.any().optional(),
    isPublished: z.boolean().optional().default(false),
    isPinned: z.boolean().optional().default(false),
    order: z.number().optional().default(0),
});

// ── Public ────────────────────────────────────────────────────────────────
export async function getTestimonials({ publishedOnly = false }: { publishedOnly?: boolean } = {}) {
    await dbConnect();
    const filter = publishedOnly ? { isPublished: true } : {};
    const testimonials = await Testimonial
        .find(filter)
        .sort({ isPinned: -1, order: 1, createdAt: -1 })
        .lean();
    return JSON.parse(JSON.stringify(testimonials));
}

// ── Admin CRUD ─────────────────────────────────────────────────────────────
export async function addTestimonial(data: any) {
    await requireAuth();
    await dbConnect();
    try {
        const validated = TestimonialSchema.parse(data);
        if (data.clientImage instanceof File && data.clientImage.size > 0) {
            const url = await saveUploadedFile(data.clientImage);
            (validated as Record<string, unknown>).clientImage = url || undefined;
        }

        if (validated.clientName) await translateLocalizedField(validated.clientName);
        if (validated.clientTitle) await translateLocalizedField(validated.clientTitle);
        if (validated.content) await translateLocalizedField(validated.content);

        await Testimonial.create(validated);
        revalidatePath("/");
        revalidatePath("/admin/testimonials");
        return { success: true };
    } catch (error: any) {
        if (error instanceof z.ZodError) {
            return { success: false, error: error.issues.map(e => e.message).join(", ") };
        }
        console.error("Failed to add testimonial:", error);
        return { success: false, error: error.message || "Failed to add testimonial" };
    }
}

export async function updateTestimonial(id: string, data: any) {
    await requireAuth();
    await dbConnect();
    try {
        const validated = TestimonialSchema.parse(data);
        const oldTestimonial = await Testimonial.findById(id);
        const merged: Record<string, unknown> = { ...validated };

        if (data.clientImage instanceof File && data.clientImage.size > 0) {
            const url = await saveUploadedFile(data.clientImage);
            if (url && oldTestimonial?.clientImage) {
                await deleteFile(oldTestimonial.clientImage);
            }
            merged.clientImage = url || undefined;
        }

        if (validated.clientName) await translateLocalizedField(validated.clientName);
        if (validated.clientTitle) await translateLocalizedField(validated.clientTitle);
        if (validated.content) await translateLocalizedField(validated.content);

        await Testimonial.findByIdAndUpdate(id, merged);
        revalidatePath("/");
        revalidatePath("/admin/testimonials");
        return { success: true };
    } catch (error: any) {
        if (error instanceof z.ZodError) {
            return { success: false, error: error.issues.map(e => e.message).join(", ") };
        }
        console.error("Failed to update testimonial:", error);
        return { success: false, error: error.message || "Failed to update testimonial" };
    }
}

export async function deleteTestimonial(id: string) {
    await requireAuth();
    await dbConnect();
    try {
        const t = await Testimonial.findById(id);
        if (t?.clientImage) await deleteFile(t.clientImage);
        await Testimonial.findByIdAndDelete(id);
        revalidatePath("/");
        revalidatePath("/admin/testimonials");
        return { success: true };
    } catch (error: any) {
        console.error("Failed to delete testimonial:", error);
        return { success: false, error: error.message || "Failed to delete testimonial" };
    }
}

export async function toggleTestimonialPublish(id: string, isPublished: boolean) {
    await requireAuth();
    await dbConnect();
    try {
        await Testimonial.findByIdAndUpdate(id, { isPublished });
        revalidatePath("/");
        revalidatePath("/admin/testimonials");
        return { success: true };
    } catch (error: any) {
        return { success: false, error: error.message };
    }
}

export async function toggleTestimonialPin(id: string, isPinned: boolean) {
    await requireAuth();
    await dbConnect();
    try {
        await Testimonial.findByIdAndUpdate(id, { isPinned });
        revalidatePath("/");
        revalidatePath("/admin/testimonials");
        return { success: true };
    } catch (error: any) {
        return { success: false, error: error.message };
    }
}
