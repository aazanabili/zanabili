"use server";

import dbConnect from "@/backend/lib/db";
import { saveUploadedFile } from "@/backend/lib/upload";

export async function uploadImage(formData: FormData) {
    // Helper to upload image from Tiptap or elsewhere
    const file = formData.get("file");
    if (file instanceof File) {
        const url = await saveUploadedFile(file);
        return { success: !!url, url };
    }
    return { success: false };
}
