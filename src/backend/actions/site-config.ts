"use server";

import dbConnect from "@/backend/lib/db";
import { SiteConfig } from "@/backend/models/SiteConfig";
import { revalidatePath } from "next/cache";
import { translateLocalizedField } from "@/backend/lib/translation-service";
import { requireAuth } from "@/backend/lib/auth";
import { deleteFile } from "@/backend/lib/upload";

// --- Site Config ---

export async function getSiteConfig(section: string) {
    await dbConnect();
    const config = await SiteConfig.findOne({ section }).lean();
    return JSON.parse(JSON.stringify(config)) || null;
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export async function updateSiteConfig(section: string, content: any) {
    await requireAuth();
    try {
        await dbConnect();

        // If updating 'about' section, check if profileImage has changed and delete old file
        if (section === "about") {
            const oldConfig = await SiteConfig.findOne({ section }).lean();
            if (oldConfig?.content?.profileImage && oldConfig.content.profileImage !== content.profileImage) {
                await deleteFile(oldConfig.content.profileImage);
            }
        }

        // If updating 'global' section, check if favicon has changed and delete old file
        if (section === "global") {
            const oldConfig = await SiteConfig.findOne({ section }).lean();
            if (oldConfig?.content?.favicon && oldConfig.content.favicon !== content.favicon) {
                await deleteFile(oldConfig.content.favicon);
            }
        }

        // Auto-translate fields in content
        for (const key in content) {
            if (Object.prototype.hasOwnProperty.call(content, key)) {
                // If the value is an object with 'en', 'ar', or 'de', try to translate it
                if (content[key] && typeof content[key] === 'object' && ('en' in content[key] || 'ar' in content[key] || 'de' in content[key])) {
                    // Check if it's HTML content (like philosophyContent) or plain text
                    // A simple heuristic: if key includes "Content", treat as HTML.
                    const keyLower = key.toLowerCase();
                    const isHtml = keyLower.includes("content") ||
                        keyLower.includes("html") ||
                        keyLower === "intro" ||
                        keyLower === "introduction";
                    await translateLocalizedField(content[key], isHtml);
                }
            }
        }

        // Upsert: update if exists, insert if not
        const updatedConfig = await SiteConfig.findOneAndUpdate(
            { section },
            { $set: { section, content } },
            { upsert: true, new: true }
        );
        revalidatePath("/");
        revalidatePath("/admin");
        return { success: true, config: JSON.parse(JSON.stringify(updatedConfig)) };
    } catch (error) {
        console.error("Failed to update site config:", error);
        return { success: false, error: "Failed to update configuration" };
    }
}
