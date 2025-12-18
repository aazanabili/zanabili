"use server";

import { contactFormSchema, ContactFormValues } from "@/lib/validations/contact";
import dbConnect from "@/lib/db";
import { ContactLog } from "@/models/ContactLog";
import nodemailer from "nodemailer";
import { z } from "zod";

export async function sendContactEmail(data: ContactFormValues) {
    const result = contactFormSchema.safeParse(data);

    if (!result.success) {
        return { success: false, error: "Invalid data" };
    }

    const { name, email, message } = result.data;

    try {
        await dbConnect();

        // 1. Save to DB
        await ContactLog.create({
            name,
            email,
            message,
        });

        // 2. Send Email
        const transporter = nodemailer.createTransport({
            host: process.env.SMTP_HOST,
            port: Number(process.env.SMTP_PORT),
            secure: false, // true for 465, false for other ports
            auth: {
                user: process.env.SMTP_USER,
                pass: process.env.SMTP_PASS,
            },
            tls: {
                rejectUnauthorized: false
            }
        });

        await transporter.sendMail({
            from: `"${name}" <${process.env.SMTP_USER}>`, // Sender address
            to: "info@zanabili.work", // Receiver address
            replyTo: email,
            subject: `New Contact from Portfolio: ${name}`,
            text: message,
            html: `<p><strong>Name:</strong> ${name}</p><p><strong>Email:</strong> ${email}</p><p><strong>Message:</strong><br/>${message}</p>`,
        });

        return { success: true };
    } catch (error) {
        console.error("Contact form error:", error);
        return { success: false, error: "Something went wrong." };
    }
}
