"use server";

import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { encrypt, verifyPassword, hashPassword, requireAuth } from "@/backend/lib/auth";
import dbConnect from "@/backend/lib/db";
import { SiteConfig } from "@/backend/models/SiteConfig";

import { rateLimit } from "@/backend/lib/rate-limit"; // Ensure this path is correct based on where you created the file
import { headers } from "next/headers";

export async function loginAdmin(formData: FormData) {
    const ip = (await headers()).get("x-forwarded-for") || "unknown";
    try {
        await rateLimit(ip);
    } catch (e) {
        return { error: "Too many login attempts. Please try again in 15 minutes." };
    }

    const password = formData.get("password") as string;

    await dbConnect();

    // Check if security config exists in database
    const securityConfig = await SiteConfig.findOne({ section: 'security' }).lean();
    let isPasswordCorrect = false;

    if (securityConfig && securityConfig.content?.adminPasswordHash) {
        // Verify against hashed password in database
        isPasswordCorrect = await verifyPassword(password, securityConfig.content.adminPasswordHash);
    } else {
        // Fallback to environment variable if no password in database
        const adminPassword = process.env.ADMIN_PASSWORD;
        if (!adminPassword) {
            return { error: "Authentication is not configured. Contact the administrator." };
        }
        isPasswordCorrect = password === adminPassword;
    }

    if (isPasswordCorrect) {
        // Create session
        const token = await encrypt({ role: 'admin', expires: Date.now() + 24 * 60 * 60 * 1000 });

        (await cookies()).set("admin_session", token, {
            httpOnly: true,
            secure: process.env.NODE_ENV === "production",
            sameSite: "strict" as const,
            path: "/",
            maxAge: 60 * 60 * 24, // 1 day
        });
        redirect("/admin");
    }

    return { error: "Invalid password" };
}

export async function logoutAdmin() {
    (await cookies()).delete("admin_session");
    redirect("/admin/login");
}

export async function changeAdminPassword(formData: FormData) {
    const session = await requireAuth();
    if (!session) return { error: "Unauthorized" };

    const oldPassword = formData.get("oldPassword") as string;
    const newPassword = formData.get("newPassword") as string;
    const confirmPassword = formData.get("confirmPassword") as string;

    if (newPassword !== confirmPassword) {
        return { error: "New passwords do not match" };
    }

    await dbConnect();

    // Verify old password
    const securityConfig = await SiteConfig.findOne({ section: 'security' }).lean();
    let isOldPasswordCorrect = false;

    if (securityConfig && securityConfig.content?.adminPasswordHash) {
        isOldPasswordCorrect = await verifyPassword(oldPassword, securityConfig.content.adminPasswordHash);
    } else {
        const adminPassword = process.env.ADMIN_PASSWORD;
        if (!adminPassword) {
            return { error: "Authentication is not configured." };
        }
        isOldPasswordCorrect = oldPassword === adminPassword;
    }

    if (!isOldPasswordCorrect) {
        return { error: "Incorrect old password" };
    }

    // Hash new password and save to database
    const hashedPassword = await hashPassword(newPassword);

    await SiteConfig.findOneAndUpdate(
        { section: 'security' },
        {
            $set: {
                section: 'security',
                content: {
                    adminPasswordHash: hashedPassword,
                    lastPasswordReset: Date.now()
                }
            }
        },
        { upsert: true, new: true }
    );

    return { success: "Password changed successfully" };
}
