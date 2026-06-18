import { Resend } from "resend";

const FROM_ADDRESS = "noreply@zanabili.dev";
const TO_ADDRESS = "info@zanabili.dev";

function getResend(): Resend | null {
    const apiKey = process.env.RESEND_API_KEY;
    if (!apiKey) {
        if (process.env.NODE_ENV === "development") {
            console.warn("RESEND_API_KEY not set — email sending disabled");
        }
        return null;
    }
    return new Resend(apiKey);
}

export async function sendContactNotification(
    name: string,
    email: string,
    message: string
): Promise<void> {
    const resend = getResend();
    if (!resend) return;

    try {
        await resend.emails.send({
            from: `Portfolio Contact <${FROM_ADDRESS}>`,
            to: [TO_ADDRESS],
            replyTo: email,
            subject: `New message from ${name}`,
            html: `
                <h2>New Contact Form Message</h2>
                <p><strong>Name:</strong> ${escapeHtml(name)}</p>
                <p><strong>Email:</strong> ${escapeHtml(email)}</p>
                <p><strong>Message:</strong></p>
                <pre style="white-space: pre-wrap; font-family: inherit;">${escapeHtml(message)}</pre>
            `,
        });
    } catch (error) {
        console.error("Failed to send contact notification email:", error);
    }
}

function escapeHtml(text: string): string {
    return text
        .replace(/&/g, "&amp;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;")
        .replace(/"/g, "&quot;")
        .replace(/'/g, "&#039;");
}
