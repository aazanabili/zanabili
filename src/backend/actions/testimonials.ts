"use server";

import dbConnect from "@/backend/lib/db";
import { Testimonial } from "@/backend/models/Testimonial";
import { revalidatePath } from "next/cache";
import { saveUploadedFile, deleteFile } from "@/backend/lib/upload";
import { translateLocalizedField } from "@/backend/lib/translation-service";
import { requireAuth } from "@/backend/lib/auth";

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
        if (data.clientImage instanceof File && data.clientImage.size > 0) {
            const url = await saveUploadedFile(data.clientImage);
            data.clientImage = url || undefined;
        } else {
            delete data.clientImage;
        }

        if (data.clientName) await translateLocalizedField(data.clientName);
        if (data.clientTitle) await translateLocalizedField(data.clientTitle);
        if (data.content) await translateLocalizedField(data.content);

        await Testimonial.create(data);
        revalidatePath("/");
        revalidatePath("/admin/testimonials");
        return { success: true };
    } catch (error: any) {
        console.error("Failed to add testimonial:", error);
        return { success: false, error: error.message || "Failed to add testimonial" };
    }
}

export async function updateTestimonial(id: string, data: any) {
    await requireAuth();
    await dbConnect();
    try {
        const existing = await Testimonial.findById(id);

        if (data.clientImage instanceof File && data.clientImage.size > 0) {
            const url = await saveUploadedFile(data.clientImage);
            if (url) {
                if (existing?.clientImage) await deleteFile(existing.clientImage);
                data.clientImage = url;
            }
        } else {
            delete data.clientImage;
        }

        if (data.clientName) await translateLocalizedField(data.clientName);
        if (data.clientTitle) await translateLocalizedField(data.clientTitle);
        if (data.content) await translateLocalizedField(data.content);

        await Testimonial.findByIdAndUpdate(id, data);
        revalidatePath("/");
        revalidatePath("/admin/testimonials");
        return { success: true };
    } catch (error: any) {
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
