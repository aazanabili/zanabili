"use client";

import { useState, useEffect } from "react";
import { Button } from "@/frontend/components/ui/button";
import { Input } from "@/frontend/components/ui/input";
import { Label } from "@/frontend/components/ui/label";
import { Card, CardContent, CardHeader, CardTitle } from "@/frontend/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/frontend/components/ui/tabs";
import { updateSiteConfig, getSiteConfig } from "@/backend/actions/site-config";
import { uploadImage } from "@/backend/actions/ai";
import { ImageUpload } from "@/frontend/components/admin/shared/ImageUpload";

export function GlobalConfigForm() {
    const [loading, setLoading] = useState(false);
    const [content, setContent] = useState({
        siteTitle: { en: "", ar: "", de: "" },
        favicon: "",
        ogImage: ""
    });

    useEffect(() => {
        const fetchConfig = async () => {
            const config = await getSiteConfig("global");
            if (config && config.content) {
                setContent(prev => ({
                    siteTitle: { ...prev.siteTitle, ...config.content.siteTitle },
                    favicon: config.content.favicon || "",
                    ogImage: config.content.ogImage || ""
                }));
            }
        };
        fetchConfig();
    }, []);

    const handleChange = (lang: 'en' | 'ar' | 'de', value: string) => {
        setContent(prev => ({
            ...prev,
            siteTitle: {
                ...prev.siteTitle,
                [lang]: value
            }
        }));
    };

    const handleImageUpload = (field: 'favicon' | 'ogImage') => async (file: File | null) => {
        if (file) {
            const formData = new FormData();
            formData.append("file", file);
            try {
                const res = await uploadImage(formData);
                if (res.success && res.url) {
                    setContent((prev: any) => ({ ...prev, [field]: res.url }));
                    alert(`${field === 'favicon' ? 'Favicon' : 'Image'} uploaded`);
                }
            } catch (e) {
                console.error("Upload failed", e);
                alert("Upload failed");
            }
        } else {
            setContent((prev: any) => ({ ...prev, [field]: "" }));
        }
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setLoading(true);
        try {
            const result = await updateSiteConfig("global", content);
            if (result.success && result.config) {
                setContent(prev => ({
                    siteTitle: { ...prev.siteTitle, ...result.config.content.siteTitle },
                    favicon: result.config.content.favicon || "",
                    ogImage: result.config.content.ogImage || ""
                }));
                alert("Global settings saved successfully!");
            } else {
                alert("Failed to save settings.");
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
                <CardTitle>Global Site Settings</CardTitle>
            </CardHeader>
            <CardContent>
                <form onSubmit={handleSubmit} className="space-y-6">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        <div>
                            <Label>Favicon</Label>
                            <div className="mt-2">
                                <ImageUpload
                                    name="favicon"
                                    defaultValue={content.favicon}
                                    onFileSelect={handleImageUpload('favicon')}
                                />
                            </div>
                            <p className="text-sm text-muted-foreground mt-1">
                                Upload a square image (32x32 or 16x16) for the browser tab.
                            </p>
                        </div>
                        <div>
                            <Label>Social Share Image</Label>
                            <div className="mt-2">
                                <ImageUpload
                                    name="ogImage"
                                    defaultValue={content.ogImage}
                                    onFileSelect={handleImageUpload('ogImage')}
                                />
                            </div>
                            <p className="text-sm text-muted-foreground mt-1">
                                Recommended size: 1200x630. Appears on generic link previews.
                            </p>
                        </div>
                    </div>

                    <Tabs defaultValue="en">
                        <TabsList className="grid w-full grid-cols-3">
                            <TabsTrigger value="en">English</TabsTrigger>
                            <TabsTrigger value="ar">Arabic</TabsTrigger>
                            <TabsTrigger value="de">German</TabsTrigger>
                        </TabsList>

                        <TabsContent value="en" className="space-y-4 mt-4">
                            <div>
                                <Label htmlFor="siteTitle-en">Site Title (English)</Label>
                                <Input
                                    id="siteTitle-en"
                                    value={content.siteTitle.en}
                                    onChange={(e) => handleChange('en', e.target.value)}
                                    placeholder="Zanabili.work"
                                />
                                <p className="text-sm text-muted-foreground mt-1">
                                    Displayed in Navbar and Footer.
                                </p>
                            </div>
                        </TabsContent>

                        <TabsContent value="ar" className="space-y-4 mt-4" dir="rtl">
                            <div>
                                <Label htmlFor="siteTitle-ar">Site Title (Arabic)</Label>
                                <Input
                                    id="siteTitle-ar"
                                    value={content.siteTitle.ar}
                                    onChange={(e) => handleChange('ar', e.target.value)}
                                    placeholder="Zanabili.work"
                                />
                            </div>
                        </TabsContent>

                        <TabsContent value="de" className="space-y-4 mt-4">
                            <div>
                                <Label htmlFor="siteTitle-de">Site Title (German)</Label>
                                <Input
                                    id="siteTitle-de"
                                    value={content.siteTitle.de}
                                    onChange={(e) => handleChange('de', e.target.value)}
                                    placeholder="Zanabili.work"
                                />
                            </div>
                        </TabsContent>
                    </Tabs>

                    <Button type="submit" disabled={loading}>
                        {loading ? "Saving..." : "Save Settings"}
                    </Button>
                </form>
            </CardContent>
        </Card>
    );
}
