"use server";

import { cookies } from "next/headers";
import { redirect } from "next/navigation";

export async function loginAdmin(formData: FormData) {
    const password = formData.get("password");
    const secret = process.env.ADMIN_SECRET;

    // Simple password check (In real app, use hashed password/env comparison)
    // Here we compare against the secret used for session cookie content for simplicity
    // Ideally: compare password input against a stored password, then set session cookie.
    // For this demo: Password is the SECRET itself.

    // Use environment variable or default
    const adminPassword = process.env.ADMIN_PASSWORD || "admin123";

    if (password === adminPassword) {
        (await cookies()).set("admin_session", process.env.ADMIN_SECRET!, {
            httpOnly: true,
            secure: process.env.NODE_ENV === "production",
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
