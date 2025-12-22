"use server";

import { deleteFile } from "@/backend/lib/upload";

export async function deleteImage(url: string) {
    try {
        await deleteFile(url);
        return { success: true };
    } catch (error) {
        console.error("Failed to delete image:", error);
        return { success: false, error: "Failed to delete image" };
    }
}
