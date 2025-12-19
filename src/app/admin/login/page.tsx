"use client";

import { loginAdmin } from "@/backend/actions/auth";
import { Button } from "@/frontend/components/ui/button";
import { Input } from "@/frontend/components/ui/input";
import { Card, CardHeader, CardTitle, CardContent } from "@/frontend/components/ui/card";
import { useState } from "react";

export default function AdminLogin() {
    const [error, setError] = useState("");

    async function handleSubmit(formData: FormData) {
        const res = await loginAdmin(formData);
        if (res?.error) setError(res.error);
    }

    return (
        <div className="flex items-center justify-center min-h-screen bg-neutral-950">
            <Card className="w-[350px]">
                <CardHeader>
                    <CardTitle>Admin Access</CardTitle>
                </CardHeader>
                <CardContent>
                    <form action={handleSubmit} className="space-y-4">
                        <Input
                            type="password"
                            name="password"
                            placeholder="Enter Password"
                            required
                        />
                        {error && <p className="text-red-500 text-sm">{error}</p>}
                        <Button type="submit" className="w-full">Login</Button>
                    </form>
                </CardContent>
            </Card>
        </div>
    );
}
