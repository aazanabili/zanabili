"use server";

import { requireAuth } from "@/backend/lib/auth";
import dbConnect from "@/backend/lib/db";
import BlogPost from "@/backend/models/BlogPost";
import { ContactLog } from "@/backend/models/ContactLog";
import { Project } from "@/backend/models/Project";
import { Service } from "@/backend/models/Service";
import { SiteConfig } from "@/backend/models/SiteConfig";
import { Skill } from "@/backend/models/Skill";
import { revalidatePath } from "next/cache";
import mongoose from "mongoose";
import { z } from "zod";

const BackupSchema = z.object({
    version: z.literal("1.0"),
    timestamp: z.string(),
    data: z.object({
        posts: z.array(z.any()).optional(),
        messages: z.array(z.any()).optional(),
        projects: z.array(z.any()).optional(),
        services: z.array(z.any()).optional(),
        siteConfig: z.array(z.any()).optional(),
        skills: z.array(z.any()).optional(),
    }),
});

export async function exportBackup() {
    await requireAuth();
    await dbConnect();

    try {
        const posts = await BlogPost.find({}).lean();
        const messages = await ContactLog.find({}).lean();
        const projects = await Project.find({}).lean();
        const services = await Service.find({}).lean();
        const siteConfig = await SiteConfig.find({}).lean();
        const skills = await Skill.find({}).lean();

        const backupData = {
            version: "1.0",
            timestamp: new Date().toISOString(),
            data: {
                posts,
                messages,
                projects,
                services,
                siteConfig,
                skills,
            }
        };

        return { success: true, backup: JSON.stringify(backupData, null, 2) };
    } catch (error) {
        console.error("Export backup failed:", error);
        return { success: false, error: "Failed to export backup" };
    }
}

export async function restoreBackup(backupJson: string) {
    await requireAuth();
    await dbConnect();

    try {
        const parsed = JSON.parse(backupJson);

        // Validate backup structure
        const validation = BackupSchema.safeParse(parsed);
        if (!validation.success) {
            return { success: false, error: "Invalid backup file format: " + validation.error.message };
        }

        const { posts, messages, projects, services, siteConfig, skills } = validation.data.data;

        // Use a MongoDB transaction for atomic restore
        const session = await mongoose.startSession();
        try {
            await session.withTransaction(async () => {
                // Clear existing data within transaction
                await BlogPost.deleteMany({}, { session });
                await ContactLog.deleteMany({}, { session });
                await Project.deleteMany({}, { session });
                await Service.deleteMany({}, { session });
                await SiteConfig.deleteMany({}, { session });
                await Skill.deleteMany({}, { session });

                // Insert new data within transaction
                if (posts?.length) await BlogPost.insertMany(posts, { session });
                if (messages?.length) await ContactLog.insertMany(messages, { session });
                if (projects?.length) await Project.insertMany(projects, { session });
                if (services?.length) await Service.insertMany(services, { session });
                if (siteConfig?.length) await SiteConfig.insertMany(siteConfig, { session });
                if (skills?.length) await Skill.insertMany(skills, { session });
            });
        } finally {
            await session.endSession();
        }

        revalidatePath("/");
        revalidatePath("/admin");

        return { success: true };
    } catch (error) {
        console.error("Restore backup failed:", error);
        return { success: false, error: "Failed to restore backup" };
    }
}
