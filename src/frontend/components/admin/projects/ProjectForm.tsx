"use client";
import React from 'react';

import { useState } from "react";
import { Button } from "@/frontend/components/ui/button";
import { Input } from "@/frontend/components/ui/input";
import { Label } from "@/frontend/components/ui/label";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/frontend/components/ui/tabs";
import { ImageUpload } from "@/frontend/components/admin/shared/ImageUpload";
import { RichTextEditor } from "@/frontend/components/admin/shared/RichTextEditor";
import { marked } from "marked";
import matter from "gray-matter";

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
    // Use Ref to ensure the import handler always sees the correct language despite closure staleness
    const importTargetLangRef = React.useRef<'en' | 'ar' | 'de'>('en');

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

    const triggerImport = (lang: 'en' | 'ar' | 'de') => {
        importTargetLangRef.current = lang;
        document.getElementById('project-md-upload')?.click();
    };

    async function handleSubmit(e: React.FormEvent) {
        e.preventDefault();

        // Validate at least one title exists
        if (!formData.title.en && !formData.title.ar && !formData.title.de) {
            alert("Please provide a title in at least one language.");
            return;
        }

        setLoading(true);
        try {
            const submissionData = new FormData();
            submissionData.append("title[en]", formData.title.en);
            submissionData.append("title[ar]", formData.title.ar);
            submissionData.append("title[de]", formData.title.de);

            submissionData.append("description[en]", formData.description.en);
            submissionData.append("description[ar]", formData.description.ar);
            submissionData.append("description[de]", formData.description.de);

            // Send tech_stack as string, backend handles splitting
            // formData.tech_stack is already a comma-separated string based on state init
            submissionData.append("tech_stack", formData.tech_stack);

            submissionData.append("slug", formData.slug);
            submissionData.append("live_url", formData.live_url || "");
            submissionData.append("repo_url", formData.repo_url || "");

            if (formData.image instanceof File) {
                submissionData.append("image", formData.image);
            } else if (typeof formData.image === 'string') {
                // For updates, we might want to send the existing URL just in case, 
                // but backend currently ignores string for 'image' unless we handled it.
                // Backend logic: if `image` in FormData is File, upload. Else ignore.
                // So we don't strictly need to append existing string URL.
                // But let's append it as 'image' anyway, strictly matching blog logic usually sends it if no new file.
                // Actually blog logic checks `if (coverImageFile instanceof File)`.
                // So sending string is harmless but ignored.
            }

            await onSubmit(submissionData);
        } finally {
            setLoading(false);
        }
    }

    return (
        <form onSubmit={handleSubmit} className="space-y-4">
            {/* Hidden file input for markdown import */}
            <input
                type="file"
                accept=".md"
                className="hidden"
                id="project-md-upload"
                onChange={(e) => {
                    const file = e.target.files?.[0];
                    if (!file) return;

                    const targetLang = importTargetLangRef.current;

                    const reader = new FileReader();
                    reader.onload = async (event) => {
                        const text = event.target?.result as string;
                        try {
                            const { data, content } = matter(text);

                            // Extract title from content if missing in frontmatter
                            let extractedTitle = data.title;
                            const processedContent = content;

                            if (!extractedTitle) {
                                // Try to find first H1
                                const h1Match = content.match(/^#\s+(.*)$/m);
                                if (h1Match) {
                                    extractedTitle = h1Match[1].trim();
                                    // Optionally remove the title from content to avoid duplication
                                    // processedContent = content.replace(h1Match[0], '').trim(); 
                                }
                            }

                            // Standardize YouTube links to embeds
                            const renderer = new marked.Renderer();
                            renderer.link = ({ href, title, text }) => {
                                const youtubeRegex = /^(https?:\/\/)?(www\.)?(youtube\.com|youtu\.be)\/.+$/;
                                if (youtubeRegex.test(href)) {
                                    const videoId = href.split('v=')[1] || href.split('/').pop();
                                    if (videoId) {
                                        const cleanId = videoId.split(/[?&]/)[0];
                                        return `<div data-youtube-video><iframe src="https://www.youtube.com/embed/${cleanId}"></iframe></div>`;
                                    }
                                }
                                return `<a href="${href}" title="${title || ''}">${text}</a>`;
                            };

                            const htmlContent = await marked.parse(processedContent, { renderer });

                            setFormData(prev => {
                                const newTitle = extractedTitle || prev.title[targetLang];

                                return {
                                    ...prev,
                                    title: {
                                        ...prev.title,
                                        [targetLang]: newTitle,
                                        en: targetLang === 'en' ? newTitle : prev.title.en // Don't force-fill EN unless importing to EN
                                    },
                                    description: {
                                        ...prev.description,
                                        [targetLang]: htmlContent || prev.description[targetLang]
                                    },
                                    tech_stack: data.tech_stack
                                        ? (Array.isArray(data.tech_stack) ? data.tech_stack.join(", ") : data.tech_stack)
                                        : (data.tags ? (Array.isArray(data.tags) ? data.tags.join(", ") : data.tags) : prev.tech_stack),
                                    live_url: data.live_url || data.link || prev.live_url,
                                    repo_url: data.repo_url || data.github || prev.repo_url,
                                    slug: data.slug || prev.slug,
                                    image: data.image || data.coverImage || prev.image,
                                };
                            });
                        } catch (err) {
                            console.error(err);
                            alert("Failed to parse markdown");
                        }
                    };
                    reader.readAsText(file);
                    e.target.value = "";
                }}
            />

            <Tabs defaultValue="en">
                <TabsList className="grid w-full grid-cols-3">
                    <TabsTrigger value="en">English</TabsTrigger>
                    <TabsTrigger value="ar">Arabic</TabsTrigger>
                    <TabsTrigger value="de">German</TabsTrigger>
                </TabsList>

                {(['en', 'ar', 'de'] as const).map((lang) => (
                    <TabsContent key={lang} value={lang} className="space-y-4 pt-4" dir={lang === 'ar' ? 'rtl' : 'ltr'}>
                        <div>
                            <div className="flex justify-between items-center mb-2">
                                <Label htmlFor={`title-${lang}`}>Title ({lang.toUpperCase()})</Label>
                                <Button
                                    type="button"
                                    variant="outline"
                                    size="sm"
                                    onClick={() => triggerImport(lang)}
                                >
                                    Import Markdown ({lang.toUpperCase()})
                                </Button>
                            </div>
                            <Input
                                id={`title-${lang}`}
                                value={formData.title[lang]}
                                onChange={(e) => handleInputChange('title', lang, e.target.value)}
                            // Removed required check to allow backend translation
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
