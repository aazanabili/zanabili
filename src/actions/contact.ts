"use server";

import { contactFormSchema, ContactFormValues } from "@/lib/validations/contact";
import dbConnect from "@/lib/db";
import { ContactLog } from "@/models/ContactLog";
import { z } from "zod";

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
        await dbConnect();

        // 1. Save to DB (This is now the only action)
        await ContactLog.create({
            name,
            email,
            message,
        });

        return { success: true };
    } catch (error: any) {
        console.error("Contact form error:", error);
        return { success: false, error: "Something went wrong. Please try again later." };
    }
}
