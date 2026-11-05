"use client";

import { useState, useEffect } from "react";
import { Button } from "@/frontend/components/ui/button";
import { Input } from "@/frontend/components/ui/input";
import { Label } from "@/frontend/components/ui/label";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/frontend/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/frontend/components/ui/tabs";
import { updateSiteConfig } from "@/backend/actions/site-config";
import { uploadImage, translateFieldAction } from "@/backend/actions/ai";
import { RichTextEditor } from "@/frontend/components/admin/shared/RichTextEditor";
import { ImageUpload } from "@/frontend/components/admin/shared/ImageUpload";
import { Loader2, Save, Sparkles, Languages, Info, History } from "lucide-react";

export function AboutManager({ initialConfig }: { initialConfig: any }) {
    const [loading, setLoading] = useState(false);
    const [translatingFields, setTranslatingFields] = useState<Record<string, boolean>>({});

    const [data, setData] = useState<any>({
        profileImage: "",
        userName: { en: "", ar: "", de: "" },
        userDescription: { en: "", ar: "", de: "" },
        intro: { en: "", ar: "", de: "" },
        philosophy: { en: "", ar: "", de: "" },
        philosophyContent: { en: "", ar: "", de: "" },
        experience: { en: "", ar: "", de: "" },
        experienceContent: { en: "", ar: "", de: "" },
    });

    const isFieldEmpty = (value: string | undefined | null) => {
        if (!value) return true;
        const trimmed = value.trim();
        if (!trimmed) return true;
        // Check for common empty HTML patterns
        // We strip tags and check if any non-whitespace text remains
        const textOnly = trimmed.replace(/<[^>]*>/g, '').replace(/&nbsp;/g, ' ').trim();
        return textOnly.length === 0;
    };

    const normalizeLocalizedField = (field: any) => {
        if (field && typeof field === 'object' && ('en' in field || 'ar' in field || 'de' in field)) {
            return {
                en: field.en || "",
                ar: field.ar || "",
                de: field.de || ""
            };
        }
        // If it's a string, treat it as English and provide empty for others
        if (typeof field === 'string') {
            return { en: field, ar: "", de: "" };
        }
        // Default empty state
        return { en: "", ar: "", de: "" };
    };

    useEffect(() => {
        if (initialConfig && initialConfig.content) {
            const content = initialConfig.content;
            // eslint-disable-next-line react-hooks/set-state-in-effect -- resync local editable state when the server sends fresh props
            setData((prev: any) => ({
                ...prev,
                profileImage: content.profileImage || prev.profileImage,
                userName: normalizeLocalizedField(content.userName),
                userDescription: normalizeLocalizedField(content.userDescription),
                intro: normalizeLocalizedField(content.intro || content.introduction),
                philosophy: normalizeLocalizedField(content.philosophy),
                philosophyContent: normalizeLocalizedField(content.philosophyContent),
                experience: normalizeLocalizedField(content.experience),
                experienceContent: normalizeLocalizedField(content.experienceContent),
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
                    alert("Profile image updated");
                }
            } catch (e) {
                console.error("Upload failed", e);
                alert("Upload failed");
            }
        } else {
            setData((prev: any) => ({ ...prev, profileImage: "" }));
        }
    };

    const handleTranslate = async (fieldKey: string, isHtml: boolean = true) => {
        // Find which language has content. 
        // We favor the one currently being edited if possible, but for simplicity:
        const currentField = data[fieldKey];

        // Explicitly check for the first available content to use as source
        let sourceLang: string | null = null;
        if (!isFieldEmpty(currentField.en)) sourceLang = 'en';
        else if (!isFieldEmpty(currentField.ar)) sourceLang = 'ar';
        else if (!isFieldEmpty(currentField.de)) sourceLang = 'de';

        if (!sourceLang || isFieldEmpty(currentField[sourceLang])) {
            alert("Please enter content in at least one language first.");
            return;
        }

        setTranslatingFields(prev => ({ ...prev, [fieldKey]: true }));
        try {
            const result = await translateFieldAction(currentField[sourceLang], sourceLang, isHtml);
            if (result.success && result.translations) {
                setData((prev: any) => {
                    const fieldCopy = { ...prev[fieldKey] };
                    const translations = result.translations;

                    Object.entries(translations).forEach(([lang, translatedText]) => {
                        const currentVal = fieldCopy[lang];
                        if (isFieldEmpty(currentVal) || currentVal?.trim() === currentField[sourceLang]?.trim()) {
                            fieldCopy[lang] = translatedText;
                        }
                    });

                    return {
                        ...prev,
                        [fieldKey]: fieldCopy
                    };
                });
                alert("Translations updated successfully!");
            } else {
                alert("AI Translation failed: " + (result.error || "Unknown error"));
            }
        } catch (error) {
            console.error("Translation event error:", error);
            alert("An error occurred during translation processing.");
        } finally {
            setTranslatingFields(prev => ({ ...prev, [fieldKey]: false }));
        }
    };

    const translateAllMissingFields = async (currentData: any) => {
        const fieldKeys = ["userName", "userDescription", "intro", "philosophy", "philosophyContent", "experience", "experienceContent"];
        const updatedData = { ...currentData };
        let anyChanges = false;

        for (const key of fieldKeys) {
            const field = updatedData[key];
            const isHtml = key.toLowerCase().includes("content") || key === "intro" || key === "userDescription";

            // Find source language
            let sourceLang: string | null = null;
            if (!isFieldEmpty(field.en)) sourceLang = 'en';
            else if (!isFieldEmpty(field.ar)) sourceLang = 'ar';
            else if (!isFieldEmpty(field.de)) sourceLang = 'de';

            if (sourceLang) {
                const langs = ['en', 'ar', 'de'];
                const targetLangs = langs.filter(l => l !== sourceLang && isFieldEmpty(field[l]));

                if (targetLangs.length > 0) {
                    try {
                        const result = await translateFieldAction(field[sourceLang], sourceLang, isHtml);
                        if (result.success && result.translations) {
                            const fieldCopy = { ...field };
                            Object.entries(result.translations).forEach(([lang, text]) => {
                                if (isFieldEmpty(fieldCopy[lang])) {
                                    fieldCopy[lang] = text;
                                }
                            });
                            updatedData[key] = fieldCopy;
                            anyChanges = true;
                        }
                    } catch (e) {
                        console.error(`Auto-save translation failed for ${key}:`, e);
                    }
                }
            }
        }

        if (anyChanges) {
            setData(updatedData);
            return updatedData;
        }
        return currentData;
    };

    const handleSave = async () => {
        setLoading(true);
        try {
            // Step 1: Translate missing fields first
            const dataToSave = await translateAllMissingFields(data);

            // Step 2: Save everything
            const result: any = await updateSiteConfig("about", dataToSave);
            if (result.success && result.config) {
                const content = result.config.content;
                setData((prev: any) => ({
                    ...prev,
                    profileImage: content.profileImage || prev.profileImage,
                    userName: normalizeLocalizedField(content.userName),
                    userDescription: normalizeLocalizedField(content.userDescription),
                    intro: normalizeLocalizedField(content.intro || content.introduction),
                    philosophy: normalizeLocalizedField(content.philosophy),
                    philosophyContent: normalizeLocalizedField(content.philosophyContent),
                    experience: normalizeLocalizedField(content.experience),
                    experienceContent: normalizeLocalizedField(content.experienceContent),
                }));
                alert("About page updated successfully! Auto-translations completed and saved.");
            }
        } catch (error) {
            console.error(error);
            alert("Failed to update About page");
        } finally {
            setLoading(false);
        }
    };

    const renderFieldTabs = (fieldKey: string, label: string, isHtml: boolean = true) => {
        const isTranslating = translatingFields[fieldKey];

        return (
            <Card className="overflow-hidden">
                <CardHeader className="flex flex-row items-center justify-between pb-4 bg-muted/20">
                    <div className="space-y-1">
                        <CardTitle className="text-lg flex items-center gap-2">
                            {label}
                        </CardTitle>
                        <CardDescription>Edit content for each language.</CardDescription>
                    </div>
                    <Button
                        variant="outline"
                        size="sm"
                        className="gap-2 text-primary border-primary/20 hover:bg-primary/5 active:scale-95 transition-all"
                        onClick={() => handleTranslate(fieldKey, isHtml)}
                        disabled={isTranslating}
                    >
                        {isTranslating ? (
                            <Loader2 className="w-4 h-4 animate-spin" />
                        ) : (
                            <Sparkles className="w-4 h-4" />
                        )}
                        {isTranslating ? "Translating..." : "Auto-Translate"}
                    </Button>
                </CardHeader>
                <CardContent className="pt-6">
                    <Tabs defaultValue="en" className="w-full">
                        <TabsList className="grid w-full grid-cols-3 mb-6 bg-muted/50 p-1">
                            <TabsTrigger value="en" className="gap-2">English</TabsTrigger>
                            <TabsTrigger value="ar" className="gap-2">Arabic</TabsTrigger>
                            <TabsTrigger value="de" className="gap-2">German</TabsTrigger>
                        </TabsList>

                        <TabsContent value="en" className="space-y-4 focus-visible:ring-0">
                            <div className="flex items-center gap-2 text-xs font-medium text-muted-foreground mb-2">
                                <Languages className="w-3 h-3" /> English Version
                            </div>
                            {isHtml ? (
                                <RichTextEditor
                                    content={data[fieldKey]?.en || ""}
                                    onChange={val => handleChange(fieldKey, 'en', val)}
                                    lang="en"
                                />
                            ) : (
                                <Input
                                    value={data[fieldKey]?.en || ""}
                                    onChange={e => handleChange(fieldKey, 'en', e.target.value)}
                                    placeholder={`Enter ${label} in English...`}
                                    className="h-12 text-base"
                                />
                            )}
                        </TabsContent>

                        <TabsContent value="ar" dir="rtl" className="space-y-4 focus-visible:ring-0">
                            <div className="flex items-center gap-2 text-xs font-medium text-muted-foreground mb-2">
                                <Languages className="w-3 h-3" /> Arabic (العربية)
                            </div>
                            {isHtml ? (
                                <RichTextEditor
                                    content={data[fieldKey]?.ar || ""}
                                    onChange={val => handleChange(fieldKey, 'ar', val)}
                                    lang="ar"
                                />
                            ) : (
                                <Input
                                    value={data[fieldKey]?.ar || ""}
                                    onChange={e => handleChange(fieldKey, 'ar', e.target.value)}
                                    placeholder={`أدخل ${label} باللغة العربية...`}
                                    className="h-12 text-base text-right"
                                />
                            )}
                        </TabsContent>

                        <TabsContent value="de" className="space-y-4 focus-visible:ring-0">
                            <div className="flex items-center gap-2 text-xs font-medium text-muted-foreground mb-2">
                                <Languages className="w-3 h-3" /> German (Deutsch)
                            </div>
                            {isHtml ? (
                                <RichTextEditor
                                    content={data[fieldKey]?.de || ""}
                                    onChange={val => handleChange(fieldKey, 'de', val)}
                                    lang="de"
                                />
                            ) : (
                                <Input
                                    value={data[fieldKey]?.de || ""}
                                    onChange={e => handleChange(fieldKey, 'de', e.target.value)}
                                    placeholder={`${label} auf Deutsch eingeben...`}
                                    className="h-12 text-base"
                                />
                            )}
                        </TabsContent>
                    </Tabs>
                </CardContent>
            </Card>
        );
    };

    return (
        <div className="max-w-6xl mx-auto space-y-8 pb-12">
            <header className="flex flex-col md:flex-row md:items-center justify-between gap-4 sticky top-0 z-20 bg-background/80 backdrop-blur-md py-4 border-b">
                <div>
                    <h1 className="text-3xl font-bold tracking-tight">Manage About Page</h1>
                    <p className="text-muted-foreground">Premium localized content management with AI assistance.</p>
                </div>
                <div className="flex items-center gap-3">
                    <Button variant="outline" size="lg" className="gap-2" onClick={() => window.location.reload()}>
                        <History className="w-4 h-4" />
                        Reset
                    </Button>
                    <Button onClick={handleSave} disabled={loading} size="lg" className="gap-2">
                        {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
                        {loading ? "Saving Changes..." : "Save Everything"}
                    </Button>
                </div>
            </header>

            <div className="grid gap-8">
                {/* Profile Image Section */}
                <Card className="overflow-hidden">
                    <CardHeader className="bg-muted/10">
                        <CardTitle className="flex items-center gap-2">Global Identity</CardTitle>
                        <CardDescription>Primary profile photo used across all language versions.</CardDescription>
                    </CardHeader>
                    <CardContent className="pt-6">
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
                            <div className="bg-primary/5 p-6 rounded-2xl flex items-start gap-4 text-sm text-primary/80 border border-primary/10">
                                <Info className="w-5 h-5 mt-0.5 shrink-0" />
                                <div className="space-y-2">
                                    <p className="font-semibold">Professional Persona</p>
                                    <p>Select a clear photo. This visual identity remains constant across all translations to maintain brand consistency.</p>
                                </div>
                            </div>
                        </div>
                    </CardContent>
                </Card>

                {/* Localized Content Sections */}
                <div className="grid lg:grid-cols-2 gap-8">
                    {renderFieldTabs("userName", "Full Name", false)}
                    {renderFieldTabs("userDescription", "Short Description", true)}
                </div>

                {renderFieldTabs("intro", "Introduction Text", true)}

                <div className="grid lg:grid-cols-2 gap-8">
                    {renderFieldTabs("philosophy", "Philosophy Section Title", false)}
                    {renderFieldTabs("experience", "Experience Section Title", false)}
                </div>

                {renderFieldTabs("philosophyContent", "Philosophy Content", true)}
                {renderFieldTabs("experienceContent", "Experience Content", true)}

                <div className="p-8 bg-muted/30 rounded-3xl border border-dashed text-center space-y-4">
                    <div className="mx-auto w-12 h-12 bg-primary/10 rounded-full flex items-center justify-center">
                        <Sparkles className="w-6 h-6 text-primary" />
                    </div>
                    <div>
                        <h3 className="font-semibold">Need more help?</h3>
                        <p className="text-sm text-muted-foreground mt-1">
                            Use the ✨ Auto-Translate buttons on each section to fill missing translations instantly.
                            Empty sections will also be automatically translated when you hit &quot;Save Everything&quot;.
                        </p>
                    </div>
                </div>
            </div>
        </div>
    );
}

