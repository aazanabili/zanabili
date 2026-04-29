"use client";

import { useState, useEffect } from "react";
import { Button } from "@/frontend/components/ui/button";
import { Input } from "@/frontend/components/ui/input";
import { Label } from "@/frontend/components/ui/label";
import { Card, CardContent, CardHeader, CardTitle } from "@/frontend/components/ui/card";
import { updateSiteConfig, getSiteConfig } from "@/backend/actions/site-config";

export function SocialLinksForm() {
    const [loading, setLoading] = useState(false);
    const [links, setLinks] = useState({
        github: "",
        linkedin: "",
        whatsapp: "",
        email: ""
    });

    useEffect(() => {
        const fetchConfig = async () => {
            const config = await getSiteConfig("social");
            if (config && config.content) {
                setLinks(prev => ({
                    ...prev,
                    ...config.content
                }));
            }
        };
        fetchConfig();
    }, []);

    const handleChange = (field: string, value: string) => {
        setLinks(prev => ({
            ...prev,
            [field]: value
        }));
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setLoading(true);
        try {
            const result = await updateSiteConfig("social", links);
            if (result.success) {
                alert("Social links saved successfully!");
            } else {
                alert("Failed to save social links.");
            }
        } catch (error) {
            console.error(error);
            alert("An error occurred.");
        } finally {
            setLoading(false);
        }
    };

    return (
        <Card>
            <CardHeader>
                <CardTitle>Social Media Links</CardTitle>
            </CardHeader>
            <CardContent>
                <form onSubmit={handleSubmit} className="space-y-4">
                    <div className="space-y-2">
                        <Label htmlFor="github">GitHub URL</Label>
                        <Input
                            id="github"
                            placeholder="https://github.com/username"
                            value={links.github}
                            onChange={(e) => handleChange("github", e.target.value)}
                        />
                    </div>
                    <div className="space-y-2">
                        <Label htmlFor="linkedin">LinkedIn URL</Label>
                        <Input
                            id="linkedin"
                            placeholder="https://linkedin.com/in/username"
                            value={links.linkedin}
                            onChange={(e) => handleChange("linkedin", e.target.value)}
                        />
                    </div>
                    <div className="space-y-2">
                        <Label htmlFor="whatsapp">WhatsApp Number</Label>
                        <Input
                            id="whatsapp"
                            placeholder="4916397308884 (international digits only)"
                            value={links.whatsapp}
                            onChange={(e) => handleChange("whatsapp", e.target.value)}
                        />
                        <p className="text-xs text-muted-foreground">Digits only, e.g. 4916397308884</p>
                    </div>
                    <div className="space-y-2">
                        <Label htmlFor="email">Email Address</Label>
                        <Input
                            id="email"
                            placeholder="email@example.com"
                            value={links.email}
                            onChange={(e) => handleChange("email", e.target.value)}
                        />
                    </div>
                    <Button type="submit" disabled={loading}>
                        {loading ? "Saving..." : "Save Links"}
                    </Button>
                </form>
            </CardContent>
        </Card>
    );
}
