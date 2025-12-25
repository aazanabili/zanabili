"use server";

import dbConnect from "@/backend/lib/db";
import { saveUploadedFile } from "@/backend/lib/upload";

import { translateText, translateHtml } from "@/backend/lib/translation-service";
import { rateLimit } from "@/backend/lib/rate-limit";
import { headers } from "next/headers";

export async function uploadImage(formData: FormData) {
    // Helper to upload image from Tiptap or elsewhere
    const file = formData.get("file");
    if (file instanceof File) {
        const url = await saveUploadedFile(file);
        return { success: !!url, url };
    }
    return { success: false };
}

export async function translateFieldAction(text: string, sourceLang: string, isHtml: boolean = false) {
    try {
        const ip = (await headers()).get("x-forwarded-for") || "unknown";
        await rateLimit(ip);

        const langs = ['en', 'ar', 'de'];
        const targetLangs = langs.filter(l => l !== sourceLang);

        const results: Record<string, string> = {};

        for (const target of targetLangs) {
            const targetName = target === 'en' ? 'English' : target === 'ar' ? 'Arabic' : 'German';
            results[target] = isHtml ? await translateHtml(text, targetName) : await translateText(text, targetName);
            console.log(`Translated [${sourceLang} -> ${target}]: "${results[target].substring(0, 50)}..."`);
        }

        return { success: true, translations: results };
    } catch (error) {
        console.error("Translation action failed:", error);
        return { success: false, error: "Translation failed" };
    }
}
