"use client";

import { useState } from "react";
import { Button } from "@/frontend/components/ui/button";
import { Input } from "@/frontend/components/ui/input";
import { Label } from "@/frontend/components/ui/label";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/frontend/components/ui/tabs";
import { ImageUpload } from "@/frontend/components/admin/shared/ImageUpload";
import { RichTextEditor } from "@/frontend/components/admin/shared/RichTextEditor";

interface ProjectFormData {
    title: { en: string; ar: string; de: string };
    description: { en: string; ar: string; de: string };
    tech_stack: string;
    live_url: string;
    repo_url: string;
    image: string | File | null;
    slug: string;
}

interface ProjectFormProps {
    initialData?: Partial<ProjectFormData> & { slug?: string };
    onSubmit: (data: any) => Promise<void>;
    submitLabel: string;
}

export function ProjectForm({ initialData, onSubmit, submitLabel }: ProjectFormProps) {
    const [loading, setLoading] = useState(false);

    const [formData, setFormData] = useState<ProjectFormData>({
        title: {
            en: initialData?.title?.en || "",
            ar: initialData?.title?.ar || "",
            de: initialData?.title?.de || ""
        },
        description: {
            en: initialData?.description?.en || "",
            ar: initialData?.description?.ar || "",
            de: initialData?.description?.de || ""
        },
        tech_stack: initialData?.tech_stack || "",
        live_url: initialData?.live_url || "",
        repo_url: initialData?.repo_url || "",
        image: initialData?.image || null,
        slug: initialData?.slug || ""
    });

    const handleInputChange = (field: 'title' | 'description', lang: 'en' | 'ar' | 'de', value: string) => {
        setFormData(prev => {
            const newData = {
                ...prev,
                [field]: { ...prev[field], [lang]: value }
            };

            // Auto-generate slug from English title if slug is empty
            if (field === 'title' && lang === 'en' && !prev.slug) {
                newData.slug = value
                    .toLowerCase()
                    .replace(/[^a-z0-9]+/g, "-")
                    .replace(/(^-|-$)+/g, "");
            }
            return newData;
        });
    };

    const handleCommonChange = (field: string, value: string) => {
        setFormData(prev => ({ ...prev, [field]: value }));
    };

    async function handleSubmit(e: React.FormEvent) {
        e.preventDefault();
        setLoading(true);
        try {
            const submissionData = {
                ...formData,
                // Split tech stack into array if it's a string
                tech_stack: formData.tech_stack.split(",").map(t => t.trim()).filter(Boolean),
            };
            await onSubmit(submissionData);
        } finally {
            setLoading(false);
        }
    }

    return (
        <form onSubmit={handleSubmit} className="space-y-4">
            <Tabs defaultValue="en">
                <TabsList className="grid w-full grid-cols-3">
                    <TabsTrigger value="en">English</TabsTrigger>
                    <TabsTrigger value="ar">Arabic</TabsTrigger>
                    <TabsTrigger value="de">German</TabsTrigger>
                </TabsList>

                {(['en', 'ar', 'de'] as const).map((lang) => (
                    <TabsContent key={lang} value={lang} className="space-y-4 pt-4" dir={lang === 'ar' ? 'rtl' : 'ltr'}>
                        <div>
                            <Label htmlFor={`title-${lang}`}>Title ({lang.toUpperCase()})</Label>
                            <Input
                                id={`title-${lang}`}
                                value={formData.title[lang]}
                                onChange={(e) => handleInputChange('title', lang, e.target.value)}
                                required={lang === 'en'}
                            />
                        </div>
                        <div>
                            <Label htmlFor={`desc-${lang}`}>Description ({lang.toUpperCase()})</Label>
                            <RichTextEditor
                                content={formData.description[lang]}
                                onChange={(val) => handleInputChange('description', lang, val)}
                                lang={lang}
                            />
                        </div>
                    </TabsContent>
                ))}
            </Tabs>

            <div className="pt-4 border-t grid gap-4">
                <div>
                    <Label htmlFor="tech_stack">Tech Stack (comma separated)</Label>
                    <Input
                        id="tech_stack"
                        value={formData.tech_stack}
                        onChange={(e) => handleCommonChange('tech_stack', e.target.value)}
                        required
                        placeholder="React, Next.js, Node.js"
                    />
                </div>
                <div>
                    <Label htmlFor="slug">Project Slug (URL Path)</Label>
                    <Input
                        id="slug"
                        value={formData.slug}
                        onChange={(e) => {
                            let value = e.target.value;
                            // Smart handling: if user pastes a URL, extract the last segment
                            if (value.startsWith('http://') || value.startsWith('https://')) {
                                try {
                                    // Remove trailing slash if present
                                    if (value.endsWith('/')) value = value.slice(0, -1);
                                    const parts = value.split('/');
                                    value = parts[parts.length - 1];
                                } catch (err) {
                                    // Fallback if parsing fails
                                }
                            }
                            // Allow alphanumeric, dashes, dots, and underscores
                            const cleanValue = value.toLowerCase().replace(/[^a-z0-9-._]/g, "");
                            handleCommonChange('slug', cleanValue);
                        }}
                        required
                        placeholder="e.g. my-awesome-project (or paste full URL)"
                    />
                    <p className="text-[10px] text-muted-foreground mt-1">
                        Determines the project URL: /projects/<b>{formData.slug || "slug"}</b>.
                        <br />
                        <span className="opacity-80">Tip: Paste a full URL to automatically extract the slug.</span>
                    </p>
                </div>
                <div>
                    <ImageUpload
                        name="image"
                        label="Project Image"
                        defaultValue={typeof formData.image === 'string' ? formData.image : undefined}
                        onFileSelect={(file) => setFormData(prev => ({ ...prev, image: file }))}
                    />
                </div>
                <div className="flex gap-4">
                    <div className="flex-1">
                        <Label htmlFor="live_url">Live URL</Label>
                        <Input
                            id="live_url"
                            value={formData.live_url}
                            onChange={(e) => handleCommonChange('live_url', e.target.value)}
                            placeholder="https://..."
                        />
                    </div>
                    <div className="flex-1">
                        <Label htmlFor="repo_url">Repo URL</Label>
                        <Input
                            id="repo_url"
                            value={formData.repo_url}
                            onChange={(e) => handleCommonChange('repo_url', e.target.value)}
                            placeholder="https://github.com/..."
                        />
                    </div>
                </div>
            </div>

            <Button type="submit" disabled={loading} className="w-full">
                {loading ? "Saving..." : submitLabel}
            </Button>
        </form>
    );
}
