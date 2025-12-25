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

        if (!parsed.data || !parsed.version) {
            return { success: false, error: "Invalid backup file format" };
        }

        const { posts, messages, projects, services, siteConfig, skills } = parsed.data;

        // Clear existing data
        await BlogPost.deleteMany({});
        await ContactLog.deleteMany({});
        await Project.deleteMany({});
        await Service.deleteMany({});
        await SiteConfig.deleteMany({});
        await Skill.deleteMany({});

        // Insert new data
        if (posts?.length) await BlogPost.insertMany(posts);
        if (messages?.length) await ContactLog.insertMany(messages);
        if (projects?.length) await Project.insertMany(projects);
        if (services?.length) await Service.insertMany(services);
        if (siteConfig?.length) await SiteConfig.insertMany(siteConfig);
        if (skills?.length) await Skill.insertMany(skills);

        revalidatePath("/");
        revalidatePath("/admin");

        return { success: true };
    } catch (error) {
        console.error("Restore backup failed:", error);
        return { success: false, error: "Failed to restore backup" };
    }
}
