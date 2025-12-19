const nodemailer = require('nodemailer');
const fs = require('fs');
const path = require('path');

// Load .env manualy
const envPath = path.resolve(process.cwd(), '.env');
const envContent = fs.readFileSync(envPath, 'utf-8');
envContent.split('\n').forEach(line => {
    const [key, ...values] = line.split('=');
    if (key && values) {
        process.env[key.trim()] = values.join('=').trim();
    }
});

async function main() {
    console.log("Testing SMTP connection...");
    console.log(`Host: ${process.env.SMTP_HOST}`);
    console.log(`Port: ${process.env.SMTP_PORT}`);
    console.log(`User: ${process.env.SMTP_USER}`);

    const transporter = nodemailer.createTransport({
        host: process.env.SMTP_HOST,
        port: Number(process.env.SMTP_PORT),
        secure: false,
        auth: {
            user: process.env.SMTP_USER,
            pass: process.env.SMTP_PASS,
        },
        tls: {
            rejectUnauthorized: false
        }
    });

    try {
        await transporter.verify();
        console.log("✅ SMTP Connection verified successfully.");

        console.log("Attempting to send test email...");
        const info = await transporter.sendMail({
            from: process.env.SMTP_USER,
            to: process.env.SMTP_USER,
            subject: "Test Email from Portfolio Debugger",
            text: "If you receive this, the SMTP configuration is correct."
        });
        console.log("✅ Message sent:", info.messageId);
    } catch (error) {
        console.error("❌ Error:", error);
    }
}

main();
