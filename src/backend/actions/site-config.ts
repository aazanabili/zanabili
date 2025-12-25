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

import { z } from "zod";
import DOMPurify from "isomorphic-dompurify";

// Define strict schemas for known sections
const GlobalConfigSchema = z.object({
    siteTitle: z.object({
        en: z.string().max(100),
        ar: z.string().max(100),
        de: z.string().max(100)
    }),
    favicon: z.string().optional()
});

const AboutConfigSchema = z.record(z.string(), z.any()); // Flexible for now, but should ideally be stricter

// Helper to validate content based on section
function validateContent(section: string, content: any) {
    if (section === "global") {
        return GlobalConfigSchema.parse(content);
    }
    // Add other sections as needed
    return content;
}

// Helper to sanitize recursive content
function sanitizeContent(content: any): any {
    if (typeof content === 'string') {
        return DOMPurify.sanitize(content);
    }
    if (Array.isArray(content)) {
        return content.map(item => sanitizeContent(item));
    }
    if (typeof content === 'object' && content !== null) {
        const result: any = {};
        for (const key in content) {
            result[key] = sanitizeContent(content[key]);
        }
        return result;
    }
    return content;
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export async function updateSiteConfig(section: string, content: any) {
    await requireAuth();
    try {
        await dbConnect();

        // 1. Validation
        const validatedContent = validateContent(section, content);

        // 2. Sanitization (XSS Prevention)
        const sanitizedContent = sanitizeContent(validatedContent);

        // If updating 'about' section, check if profileImage has changed and delete old file
        if (section === "about") {
            const oldConfig = await SiteConfig.findOne({ section }).lean();
            if (oldConfig?.content?.profileImage && oldConfig.content.profileImage !== sanitizedContent.profileImage) {
                await deleteFile(oldConfig.content.profileImage);
            }
        }

        // If updating 'global' section, check if favicon has changed and delete old file
        if (section === "global") {
            const oldConfig = await SiteConfig.findOne({ section }).lean();
            if (oldConfig?.content?.favicon && oldConfig.content.favicon !== sanitizedContent.favicon) {
                await deleteFile(oldConfig.content.favicon);
            }
        }

        // Auto-translate fields in content
        // Use sanitizedContent for translation
        for (const key in sanitizedContent) {
            if (Object.prototype.hasOwnProperty.call(sanitizedContent, key)) {
                // If the value is an object with 'en', 'ar', or 'de', try to translate it
                if (sanitizedContent[key] && typeof sanitizedContent[key] === 'object' && ('en' in sanitizedContent[key] || 'ar' in sanitizedContent[key] || 'de' in sanitizedContent[key])) {
                    // Check if it's HTML content (like philosophyContent) or plain text
                    // A simple heuristic: if key includes "Content", treat as HTML.
                    const keyLower = key.toLowerCase();
                    const isHtml = keyLower.includes("content") ||
                        keyLower.includes("html") ||
                        keyLower === "intro" ||
                        keyLower === "introduction";
                    await translateLocalizedField(sanitizedContent[key], isHtml);
                }
            }
        }

        // Upsert: update if exists, insert if not
        const updatedConfig = await SiteConfig.findOneAndUpdate(
            { section },
            { $set: { section, content: sanitizedContent } },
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
