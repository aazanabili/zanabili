"use client";

import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { updateSiteConfig } from "@/actions/features/site-config";
import { uploadImage, generateAiProfilePic } from "@/actions/features/ai";
import { RichTextEditor } from "@/components/admin/shared/RichTextEditor";
import { ImageUpload } from "@/components/admin/shared/ImageUpload";
import { Sparkles } from "lucide-react";

export function AboutManager({ initialConfig }: { initialConfig: any }) {
    const [loading, setLoading] = useState(false);
    const [data, setData] = useState<any>({
        profileImage: "", // New field
        intro: { en: "", ar: "", de: "" },
        philosophy: { en: "", ar: "", de: "" },
        philosophyContent: { en: "", ar: "", de: "" },
        experience: { en: "", ar: "", de: "" },
        experienceContent: { en: "", ar: "", de: "" },
    });

    useEffect(() => {
        if (initialConfig && initialConfig.content) {
            setData((prev: any) => ({ ...prev, ...initialConfig.content }));
        }
    }, [initialConfig]);

    const handleChange = (field: string, lang: string, value: string) => {
        setData((prev: any) => ({
            ...prev,
            [field]: { ...prev[field], [lang]: value }
        }));
    };



    // AI Enhancement Handler
    const handleAiEnhance = async () => {
        if (!data.profileImage) {
            alert("Please upload an image first.");
            return;
        }

        setLoading(true);
        try {
            const result = await generateAiProfilePic(data.profileImage);
            if (result.success && result.newImageUrl) {
                setData((prev: any) => ({ ...prev, profileImage: result.newImageUrl }));
                alert(result.message || "Image enhanced successfully!");
            } else {
                console.error("AI Error:", result.error);
                alert("Failed to enhance image: " + (result.error || "Unknown error"));
            }
        } catch (error) {
            console.error(error);
            alert("An error occurred during AI enhancement.");
        } finally {
            setLoading(false);
        }
    };

    const handleImageUpload = async (file: File | null) => {
        if (file) {
            const formData = new FormData();
            formData.append("file", file);
            // We need to use the uploadImage action we essentially have or create a helper
            // `uploadImage` is exported from admin.ts, let's use it.
            try {
                const res = await uploadImage(formData);
                if (res.success && res.url) {
                    setData((prev: any) => ({ ...prev, profileImage: res.url }));
                }
            } catch (e) {
                console.error("Upload failed", e);
                alert("Upload failed");
            }
        } else {
            setData((prev: any) => ({ ...prev, profileImage: "" }));
        }
    };

    const handleSave = async () => {
        setLoading(true);
        try {
            const result: any = await updateSiteConfig("about", data);
            if (result.success && result.config) {
                setData((prev: any) => ({ ...prev, ...result.config.content }));
                alert("About page updated successfully! Translations updated.");
            }
        } catch (error) {
            console.error(error);
            alert("Failed to update About page");
        } finally {
            setLoading(false);
        }
    };

    const renderLanguageInputs = (fieldKey: string, label: string, useRichText = true) => (
        <div className="space-y-4 p-4 border rounded-lg bg-card/50">
            <h3 className="font-semibold text-primary">{label}</h3>

            <Tabs defaultValue="en" className="w-full">
                <TabsList className="grid w-full grid-cols-3 mb-4">
                    <TabsTrigger value="en">English</TabsTrigger>
                    <TabsTrigger value="ar">Arabic</TabsTrigger>
                    <TabsTrigger value="de">German</TabsTrigger>
                </TabsList>

                <TabsContent value="en" className="space-y-2">
                    <label className="text-xs text-muted-foreground">English Content</label>
                    {useRichText ? (
                        <RichTextEditor
                            content={data[fieldKey]?.en || ""}
                            onChange={val => handleChange(fieldKey, 'en', val)}
                            lang="en"
                        />
                    ) : (
                        <Input
                            value={data[fieldKey]?.en || ""}
                            onChange={e => handleChange(fieldKey, 'en', e.target.value)}
                        />
                    )}
                </TabsContent>

                <TabsContent value="ar" className="space-y-2" dir="rtl">
                    <label className="text-xs text-muted-foreground">Arabic Content</label>
                    {useRichText ? (
                        <RichTextEditor
                            content={data[fieldKey]?.ar || ""}
                            onChange={val => handleChange(fieldKey, 'ar', val)}
                            lang="ar"
                        />
                    ) : (
                        <Input
                            value={data[fieldKey]?.ar || ""}
                            onChange={e => handleChange(fieldKey, 'ar', e.target.value)}
                            className="text-right"
                        />
                    )}
                </TabsContent>

                <TabsContent value="de" className="space-y-2">
                    <label className="text-xs text-muted-foreground">German Content</label>
                    {useRichText ? (
                        <RichTextEditor
                            content={data[fieldKey]?.de || ""}
                            onChange={val => handleChange(fieldKey, 'de', val)}
                            lang="de"
                        />
                    ) : (
                        <Input
                            value={data[fieldKey]?.de || ""}
                            onChange={e => handleChange(fieldKey, 'de', e.target.value)}
                        />
                    )}
                </TabsContent>
            </Tabs>
        </div>
    );

    return (
        <Card>
            <CardHeader className="flex flex-row items-center justify-between">
                <CardTitle>Manage About Page Content</CardTitle>
                <Button onClick={handleSave} disabled={loading}>
                    {loading ? "Saving..." : "Save Changes"}
                </Button>
            </CardHeader>
            <CardContent>
                <div className="space-y-6">
                    {/* Profile Picture Section */}
                    <div className="p-4 border rounded-lg bg-card/50 space-y-4">
                        <div className="flex items-center justify-between">
                            <h3 className="font-semibold text-primary">Profile Picture</h3>
                            {data.profileImage && (
                                <Button
                                    size="sm"
                                    variant="secondary"
                                    className="gap-2 bg-gradient-to-r from-yellow-400 to-orange-500 text-white hover:from-yellow-500 hover:to-orange-600 border-none animate-in fade-in"
                                    onClick={handleAiEnhance}
                                    type="button"
                                    title="Enhance with Nano Banana AI"
                                >
                                    <Sparkles className="w-4 h-4" />
                                    Edit with Nano Banana
                                </Button>
                            )}
                        </div>
                        <div className="grid md:grid-cols-2 gap-6">
                            <ImageUpload
                                name="profileImage"
                                label="Upload Profile Photo"
                                defaultValue={data.profileImage}
                                onFileSelect={handleImageUpload}
                            />
                            <div className="flex items-center justify-center p-4 bg-muted/20 rounded-lg text-sm text-muted-foreground text-center">
                                {data.profileImage ? (
                                    "Image ready. Click 'Edit with Nano Banana' to enhance using AI."
                                ) : (
                                    "Upload an image to replace the default emoji."
                                )}
                            </div>
                        </div>
                    </div>

                    {renderLanguageInputs("intro", "Introduction Text")}

                    <div className="grid md:grid-cols-2 gap-6">
                        {renderLanguageInputs("philosophy", "Philosophy Title", false)}
                        {renderLanguageInputs("experience", "Experience Title", false)}
                    </div>

                    {renderLanguageInputs("philosophyContent", "Philosophy Content")}
                    {renderLanguageInputs("experienceContent", "Experience Content")}
                </div>
            </CardContent>
        </Card>
    );
}
