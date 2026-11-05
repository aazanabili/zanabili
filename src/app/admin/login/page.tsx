"use client";

import { loginAdmin } from "@/backend/actions/auth";
import { Button } from "@/frontend/components/ui/button";
import { Input } from "@/frontend/components/ui/input";
import { Card, CardContent } from "@/frontend/components/ui/card";
import { useState } from "react";

export default function AdminLogin() {
    const [error, setError] = useState("");

    async function handleSubmit(formData: FormData) {
        const res = await loginAdmin(formData);
        if (res?.error) setError(res.error);
    }

    return (
        <div className="flex min-h-screen items-center justify-center bg-bg px-4">
            <Card className="w-full max-w-md rounded-[28px] border-0 p-10 shadow-lift">
                <CardContent className="p-0">
                    <p className="text-lg font-extrabold tracking-tight text-ink">
                        Zanabili<span className="font-medium text-ink-muted">.dev</span>
                    </p>
                    <h1 className="mt-6 text-2xl font-semibold tracking-[-0.01em] text-ink">
                        Admin access
                    </h1>
                    <p className="mt-2 text-sm text-ink-muted">
                        Enter the admin password to manage site content.
                    </p>

                    <form action={handleSubmit} className="mt-8 space-y-4">
                        <label htmlFor="admin-password" className="sr-only">
                            Password
                        </label>
                        <Input
                            id="admin-password"
                            type="password"
                            name="password"
                            placeholder="Password"
                            required
                            autoComplete="current-password"
                        />
                        {error && (
                            <p role="alert" className="text-sm text-red-600 dark:text-red-400">
                                {error}
                            </p>
                        )}
                        <Button type="submit" className="w-full">
                            Sign in
                        </Button>
                    </form>
                </CardContent>
            </Card>
        </div>
    );
}
