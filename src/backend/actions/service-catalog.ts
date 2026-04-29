"use server";

import dbConnect from "@/backend/lib/db";
import { ServiceCatalog } from "@/backend/models/ServiceCatalog";
import { SiteConfig } from "@/backend/models/SiteConfig";
import { revalidatePath } from "next/cache";
import { translateLocalizedField } from "@/backend/lib/translation-service";
import { requireAuth } from "@/backend/lib/auth";
import DOMPurify from "isomorphic-dompurify";

// ── Helpers ────────────────────────────────────────────────────────────────

function sanitizeStr(val: any): any {
    if (typeof val === "string") return DOMPurify.sanitize(val);
    if (Array.isArray(val)) return val.map(sanitizeStr);
    if (val && typeof val === "object") {
        const out: any = {};
        for (const k in val) out[k] = sanitizeStr(val[k]);
        return out;
    }
    return val;
}

// ── Public reads ───────────────────────────────────────────────────────────

export async function getServiceCatalog() {
    try {
        await dbConnect();
        const doc = await ServiceCatalog.findOne({}).lean();
        if (!doc) return { categories: [] };
        return JSON.parse(JSON.stringify(doc));
    } catch (e) {
        console.error("getServiceCatalog error:", e);
        return { categories: [] };
    }
}

export async function getCatalogMeta() {
    try {
        await dbConnect();
        const doc = await SiteConfig.findOne({ section: "services_catalog_meta" }).lean();
        return JSON.parse(JSON.stringify(doc?.content || {}));
    } catch (e) {
        console.error("getCatalogMeta error:", e);
        return {};
    }
}

// ── Protected mutations ────────────────────────────────────────────────────

export async function saveServiceCatalog(categories: any[]) {
    await requireAuth();
    try {
        await dbConnect();

        const sanitized: any[] = sanitizeStr(categories);

        // Auto-translate localized fields for each category and its items
        for (const cat of sanitized) {
            await translateLocalizedField(cat.title, false);
            await translateLocalizedField(cat.description, false);
            for (const item of cat.items || []) {
                await translateLocalizedField(item.name, false);
                await translateLocalizedField(item.details, false);
            }
        }

        await ServiceCatalog.findOneAndUpdate(
            {},
            { $set: { categories: sanitized } },
            { upsert: true, new: true }
        );

        revalidatePath("/");
        revalidatePath("/services");
        revalidatePath("/admin");
        return { success: true };
    } catch (e: any) {
        console.error("saveServiceCatalog error:", e);
        return { success: false, error: e.message || "Failed to save catalog" };
    }
}

export async function saveCatalogMeta(data: { general_note?: any; terms?: any }) {
    await requireAuth();
    try {
        await dbConnect();

        const sanitized = sanitizeStr(data);

        if (sanitized.general_note) await translateLocalizedField(sanitized.general_note, false);
        if (sanitized.terms) await translateLocalizedField(sanitized.terms, false);

        await SiteConfig.findOneAndUpdate(
            { section: "services_catalog_meta" },
            { $set: { section: "services_catalog_meta", content: sanitized } },
            { upsert: true, new: true }
        );

        revalidatePath("/");
        revalidatePath("/services");
        revalidatePath("/admin");
        return { success: true };
    } catch (e: any) {
        console.error("saveCatalogMeta error:", e);
        return { success: false, error: e.message || "Failed to save meta" };
    }
}
