"use client";

import { useState, useEffect } from "react";
import { Button } from "@/frontend/components/ui/button";
import { Input } from "@/frontend/components/ui/input";
import { Label } from "@/frontend/components/ui/label";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/frontend/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/frontend/components/ui/tabs";
import { updateSiteConfig } from "@/backend/actions/site-config";
import { uploadImage } from "@/backend/actions/ai";
import { RichTextEditor } from "@/frontend/components/admin/shared/RichTextEditor";
import { ImageUpload } from "@/frontend/components/admin/shared/ImageUpload";
import { Loader2, Save } from "lucide-react";

export function AboutManager({ initialConfig }: { initialConfig: any }) {
    const [loading, setLoading] = useState(false);
    const [data, setData] = useState<any>({
        profileImage: "",
        intro: { en: "", ar: "", de: "" },
        philosophy: { en: "", ar: "", de: "" },
        philosophyContent: { en: "", ar: "", de: "" },
        experience: { en: "", ar: "", de: "" },
        experienceContent: { en: "", ar: "", de: "" },
    });

    useEffect(() => {
        if (initialConfig && initialConfig.content) {
            setData((prev: any) => ({
                ...prev,
                ...initialConfig.content,
                // Handle potential key mismatches (legacy data support)
                intro: initialConfig.content.intro || initialConfig.content.introduction || prev.intro,
                philosophyContent: initialConfig.content.philosophyContent || initialConfig.content.philosophy_content || prev.philosophyContent,
                experienceContent: initialConfig.content.experienceContent || initialConfig.content.experience_content || prev.experienceContent,
            }));
        }
    }, [initialConfig]);

    const handleChange = (field: string, lang: string, value: string) => {
        setData((prev: any) => ({
            ...prev,
            [field]: { ...prev[field], [lang]: value }
        }));
    };

    const handleImageUpload = async (file: File | null) => {
        if (file) {
            const formData = new FormData();
            formData.append("file", file);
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
                alert("About page updated successfully! Auto-translations applied to empty fields.");
            }
        } catch (error) {
            console.error(error);
            alert("Failed to update About page");
        } finally {
            setLoading(false);
        }
    };

    const renderFormForLanguage = (lang: 'en' | 'ar' | 'de') => {
        const isRtl = lang === 'ar';
        return (
            <div className={`space-y-6 ${isRtl ? 'rtl' : 'ltr'}`} dir={isRtl ? 'rtl' : 'ltr'}>
                {/* Introduction */}
                <div className="space-y-2">
                    <Label className="text-base font-semibold">Introduction</Label>
                    <p className="text-sm text-muted-foreground mb-2">The main introductory text at the top of the page.</p>
                    <RichTextEditor
                        content={data.intro?.[lang] || ""}
                        onChange={val => handleChange('intro', lang, val)}
                        lang={lang}
                    />
                </div>

                <div className="grid md:grid-cols-2 gap-6">
                    {/* Philosophy Title */}
                    <div className="space-y-2">
                        <Label className="text-base font-semibold">Philosophy Section Title</Label>
                        <Input
                            value={data.philosophy?.[lang] || ""}
                            onChange={e => handleChange('philosophy', lang, e.target.value)}
                            placeholder={lang === 'en' ? "e.g. My Philosophy" : ""}
                        />
                    </div>
                    {/* Experience Title */}
                    <div className="space-y-2">
                        <Label className="text-base font-semibold">Experience Section Title</Label>
                        <Input
                            value={data.experience?.[lang] || ""}
                            onChange={e => handleChange('experience', lang, e.target.value)}
                            placeholder={lang === 'en' ? "e.g. My Experience" : ""}
                        />
                    </div>
                </div>

                {/* Philosophy Content */}
                <div className="space-y-2">
                    <Label className="text-base font-semibold">Philosophy Content</Label>
                    <p className="text-sm text-muted-foreground mb-2">Detailed text about your work philosophy or approach.</p>
                    <RichTextEditor
                        content={data.philosophyContent?.[lang] || ""}
                        onChange={val => handleChange('philosophyContent', lang, val)}
                        lang={lang}
                    />
                </div>

                {/* Experience Content */}
                <div className="space-y-2">
                    <Label className="text-base font-semibold">Experience Content</Label>
                    <p className="text-sm text-muted-foreground mb-2">Details about your professional background.</p>
                    <RichTextEditor
                        content={data.experienceContent?.[lang] || ""}
                        onChange={val => handleChange('experienceContent', lang, val)}
                        lang={lang}
                    />
                </div>
            </div>
        );
    };

    return (
        <div className="max-w-5xl mx-auto p-6 space-y-8">
            <div className="flex items-center justify-between">
                <div>
                    <h1 className="text-3xl font-bold tracking-tight">Manage About Page</h1>
                    <p className="text-muted-foreground mt-2">Update your profile information and localized content.</p>
                </div>
                <Button onClick={handleSave} disabled={loading} size="lg" className="gap-2">
                    {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
                    {loading ? "Saving..." : "Save Changes"}
                </Button>
            </div>

            <div className="grid gap-6">
                {/* Global Settings (Image) */}
                <Card>
                    <CardHeader>
                        <CardTitle>Global Identity</CardTitle>
                        <CardDescription>This image will be used across all languages.</CardDescription>
                    </CardHeader>
                    <CardContent>
                        <div className="grid md:grid-cols-2 gap-8 items-start">
                            <div className="space-y-4">
                                <Label>Profile Picture</Label>
                                <ImageUpload
                                    name="profileImage"
                                    label="Upload Photo"
                                    defaultValue={data.profileImage}
                                    onFileSelect={handleImageUpload}
                                />
                            </div>
                            <div className="bg-muted/30 p-6 rounded-xl flex items-center gap-4 text-sm text-muted-foreground border border-dashed">
                                <div className="text-2xl">💡</div>
                                <p>
                                    Tip: Use a high-quality professional photo.
                                    The design works best with square or portrait aspect ratios.
                                </p>
                            </div>
                        </div>
                    </CardContent>
                </Card>

                {/* Content Tabs */}
                <Card className="overflow-hidden">
                    <CardHeader className="bg-muted/20 border-b pb-0 pt-6 px-0">
                        <div className="px-6 mb-4">
                            <CardTitle>Localized Content</CardTitle>
                            <CardDescription>
                                Edit content for each language. Leaving a language blank will auto-translate it from the filled language upon saving.
                            </CardDescription>
                        </div>
                        <Tabs defaultValue="en" className="w-full">
                            <TabsList className="w-full justify-start rounded-none bg-transparent border-b h-auto p-0 px-6 gap-6">
                                <TabsTrigger
                                    value="en"
                                    className="data-[state=active]:bg-transparent data-[state=active]:shadow-none data-[state=active]:border-b-2 data-[state=active]:border-primary rounded-none pb-4 pt-2 px-1"
                                >
                                    English
                                </TabsTrigger>
                                <TabsTrigger
                                    value="ar"
                                    className="data-[state=active]:bg-transparent data-[state=active]:shadow-none data-[state=active]:border-b-2 data-[state=active]:border-primary rounded-none pb-4 pt-2 px-1"
                                >
                                    Arabic (العربية)
                                </TabsTrigger>
                                <TabsTrigger
                                    value="de"
                                    className="data-[state=active]:bg-transparent data-[state=active]:shadow-none data-[state=active]:border-b-2 data-[state=active]:border-primary rounded-none pb-4 pt-2 px-1"
                                >
                                    German (Deutsch)
                                </TabsTrigger>
                            </TabsList>
                            <div className="p-6">
                                <TabsContent value="en" className="m-0 focus-visible:ring-0">
                                    {renderFormForLanguage('en')}
                                </TabsContent>
                                <TabsContent value="ar" className="m-0 focus-visible:ring-0">
                                    {renderFormForLanguage('ar')}
                                </TabsContent>
                                <TabsContent value="de" className="m-0 focus-visible:ring-0">
                                    {renderFormForLanguage('de')}
                                </TabsContent>
                            </div>
                        </Tabs>
                    </CardHeader>
                </Card>
            </div>
        </div>
    );
}
