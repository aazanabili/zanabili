"use client";

import { useState, useEffect } from "react";
import { Button } from "@/frontend/components/ui/button";
import { Input } from "@/frontend/components/ui/input";
import { Label } from "@/frontend/components/ui/label";
import { Card, CardContent, CardHeader, CardTitle } from "@/frontend/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/frontend/components/ui/tabs";
import { updateSiteConfig, getSiteConfig } from "@/backend/actions/features/site-config";

export function SiteConfigForm() {
    const [loading, setLoading] = useState(false);
    // Initialize with empty structure to avoid undefined errors
    const [content, setContent] = useState({
        title: { en: "", ar: "", de: "" },
        subtitle: { en: "", ar: "", de: "" }
    });

    useEffect(() => {
        const fetchConfig = async () => {
            const config = await getSiteConfig("hero");
            if (config && config.content) {
                // Merge with default structure to ensure all keys exist
                setContent(prev => ({
                    title: { ...prev.title, ...config.content.title },
                    subtitle: { ...prev.subtitle, ...config.content.subtitle }
                }));
            }
        };
        fetchConfig();
    }, []);

    const handleChange = (field: 'title' | 'subtitle', lang: 'en' | 'ar' | 'de', value: string) => {
        setContent(prev => ({
            ...prev,
            [field]: {
                ...prev[field],
                [lang]: value
            }
        }));
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setLoading(true);
        try {
            const result = await updateSiteConfig("hero", content);
            if (result.success && result.config) {
                // Update local state with the auto-translated content from server
                setContent(prev => ({
                    title: { ...prev.title, ...result.config.content.title },
                    subtitle: { ...prev.subtitle, ...result.config.content.subtitle }
                }));
                alert("Configuration saved successfully! Translations updated.");
            } else {
                alert("Failed to save configuration.");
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
                <CardTitle>Hero Section Text</CardTitle>
            </CardHeader>
            <CardContent>
                <form onSubmit={handleSubmit} className="space-y-6">
                    <Tabs defaultValue="en">
                        <TabsList className="grid w-full grid-cols-3">
                            <TabsTrigger value="en">English</TabsTrigger>
                            <TabsTrigger value="ar">Arabic</TabsTrigger>
                            <TabsTrigger value="de">German</TabsTrigger>
                        </TabsList>

                        {/* English Tab */}
                        <TabsContent value="en" className="space-y-4 mt-4">
                            <div>
                                <Label htmlFor="title-en">Title (English)</Label>
                                <Input
                                    id="title-en"
                                    value={content.title.en}
                                    onChange={(e) => handleChange('title', 'en', e.target.value)}
                                    placeholder="Full Stack Developer"
                                />
                            </div>
                            <div>
                                <Label htmlFor="subtitle-en">Subtitle (English)</Label>
                                <Input
                                    id="subtitle-en"
                                    value={content.subtitle.en}
                                    onChange={(e) => handleChange('subtitle', 'en', e.target.value)}
                                    placeholder="Building modern web applications."
                                />
                            </div>
                        </TabsContent>

                        {/* Arabic Tab */}
                        <TabsContent value="ar" className="space-y-4 mt-4" dir="rtl">
                            <div>
                                <Label htmlFor="title-ar">Title (Arabic)</Label>
                                <Input
                                    id="title-ar"
                                    value={content.title.ar}
                                    onChange={(e) => handleChange('title', 'ar', e.target.value)}
                                    placeholder="مطور واجهات كاملة"
                                />
                            </div>
                            <div>
                                <Label htmlFor="subtitle-ar">Subtitle (Arabic)</Label>
                                <Input
                                    id="subtitle-ar"
                                    value={content.subtitle.ar}
                                    onChange={(e) => handleChange('subtitle', 'ar', e.target.value)}
                                    placeholder="بناء تطبيقات ويب حديثة."
                                />
                            </div>
                        </TabsContent>

                        {/* German Tab */}
                        <TabsContent value="de" className="space-y-4 mt-4">
                            <div>
                                <Label htmlFor="title-de">Title (German)</Label>
                                <Input
                                    id="title-de"
                                    value={content.title.de}
                                    onChange={(e) => handleChange('title', 'de', e.target.value)}
                                />
                            </div>
                            <div>
                                <Label htmlFor="subtitle-de">Subtitle (German)</Label>
                                <Input
                                    id="subtitle-de"
                                    value={content.subtitle.de}
                                    onChange={(e) => handleChange('subtitle', 'de', e.target.value)}
                                />
                            </div>
                        </TabsContent>
                    </Tabs>

                    <Button type="submit" disabled={loading}>
                        {loading ? "Saving..." : "Save Changes"}
                    </Button>
                </form>
            </CardContent>
        </Card>
    );
}
