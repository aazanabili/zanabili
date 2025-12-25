"use client";

import { useState, useEffect } from "react";
import { Button } from "@/frontend/components/ui/button";
import { Input } from "@/frontend/components/ui/input";
import { Label } from "@/frontend/components/ui/label";
import { Card, CardContent, CardHeader, CardTitle } from "@/frontend/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/frontend/components/ui/tabs";
import { updateSiteConfig, getSiteConfig } from "@/backend/actions/site-config";

export function GlobalConfigForm() {
    const [loading, setLoading] = useState(false);
    const [content, setContent] = useState({
        siteTitle: { en: "", ar: "", de: "" }
    });

    useEffect(() => {
        const fetchConfig = async () => {
            const config = await getSiteConfig("global");
            if (config && config.content) {
                setContent(prev => ({
                    siteTitle: { ...prev.siteTitle, ...config.content.siteTitle }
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

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setLoading(true);
        try {
            const result = await updateSiteConfig("global", content);
            if (result.success && result.config) {
                setContent(prev => ({
                    siteTitle: { ...prev.siteTitle, ...result.config.content.siteTitle }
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
