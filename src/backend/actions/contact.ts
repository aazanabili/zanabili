"use server";

import { contactFormSchema, ContactFormValues } from "@/frontend/lib/validations/contact";
import dbConnect from "@/backend/lib/db";
import { ContactLog } from "@/backend/models/ContactLog";
import { z } from "zod";
import { rateLimit } from "@/backend/lib/rate-limit";
import { sendContactNotification } from "@/backend/lib/email";
import { headers } from "next/headers";

export async function sendContactEmail(data: ContactFormValues) {
    const result = contactFormSchema.safeParse(data);

    if (!result.success) {
        if (process.env.NODE_ENV === "development") {
            console.error("Validation error:", result.error);
        }
        return { success: false, error: "Invalid data" };
    }

    const { name, email, message } = result.data;

    try {
        // Rate limit: 3 submissions per IP per 15 minutes
        const ip = (await headers()).get("x-forwarded-for") || "unknown";
        try {
            await rateLimit(`contact:${ip}`);
        } catch {
            return { success: false, error: "Too many submissions. Please try again later." };
        }

        await dbConnect();

        // 1. Save to DB
        await ContactLog.create({
            name,
            email,
            message,
            ip_address: ip,
        });

        // 2. Send email notification (non-blocking)
        sendContactNotification(name, email, message).catch((err) =>
            console.error("Email notification failed:", err)
        );

        return { success: true };
    } catch (error: any) {
        console.error("Contact form error:", error);
        return { success: false, error: "Something went wrong. Please try again later." };
    }
}
