"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import {
    Dialog,
    DialogContent,
    DialogHeader,
    DialogTitle,
    DialogTrigger,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { updateProject } from "@/actions/admin";
import { ImageUpload } from "@/components/admin/ImageUpload";
import { RichTextEditor } from "@/components/admin/RichTextEditor";

export function EditProjectDialog({ project }: { project: any }) {
    const [open, setOpen] = useState(false);
    const [loading, setLoading] = useState(false);

    const getTitle = (lang: string) => {
        if (typeof project.title === 'string') return lang === 'en' ? project.title : "";
        return project.title?.[lang] || "";
    };

    const getDesc = (lang: string) => {
        if (typeof project.description === 'string') return lang === 'en' ? project.description : "";
        return project.description?.[lang] || "";
    };

    const [formData, setFormData] = useState({
        title: { en: getTitle('en'), ar: getTitle('ar'), de: getTitle('de') },
        description: { en: getDesc('en'), ar: getDesc('ar'), de: getDesc('de') },
        tech_stack: project.tech_stack?.join(", ") || "",
        live_url: project.live_url || "",
        repo_url: project.repo_url || "",
        image: null as File | null
    });

    const handleInputChange = (field: 'title' | 'description', lang: 'en' | 'ar' | 'de', value: string) => {
        setFormData(prev => ({
            ...prev,
            [field]: { ...prev[field], [lang]: value }
        }));
    };

    const handleCommonChange = (field: string, value: string) => {
        setFormData(prev => ({ ...prev, [field]: value }));
    };

    async function handleSubmit(e: React.FormEvent) {
        e.preventDefault();
        setLoading(true);

        const submissionData = {
            ...formData,
            tech_stack: (formData.tech_stack as string).split(",").map((t: string) => t.trim()).filter(Boolean),
        };

        await updateProject(project._id, submissionData);
        setLoading(false);
        setOpen(false);
    }

    return (
        <Dialog open={open} onOpenChange={setOpen}>
            <DialogTrigger asChild>
                <Button variant="outline" size="sm">Edit</Button>
            </DialogTrigger>
            <DialogContent className="max-h-[80vh] overflow-y-auto max-w-2xl">
                <DialogHeader>
                    <DialogTitle>Edit Project</DialogTitle>
                </DialogHeader>
                <form onSubmit={handleSubmit} className="space-y-4">
                    <Tabs defaultValue="en">
                        <TabsList className="grid w-full grid-cols-3">
                            <TabsTrigger value="en">English</TabsTrigger>
                            <TabsTrigger value="ar">Arabic</TabsTrigger>
                            <TabsTrigger value="de">German</TabsTrigger>
                        </TabsList>

                        {/* English Content */}
                        <TabsContent value="en" className="space-y-4 pt-4">
                            <div>
                                <Label htmlFor="edit-title-en">Title (EN)</Label>
                                <Input
                                    id="edit-title-en"
                                    value={formData.title.en}
                                    onChange={(e) => handleInputChange('title', 'en', e.target.value)}
                                    required
                                />
                            </div>
                            <div>
                                <Label htmlFor="edit-desc-en">Description (EN)</Label>
                                <RichTextEditor
                                    content={formData.description.en}
                                    onChange={(val) => handleInputChange('description', 'en', val)}
                                    lang="en"
                                />
                            </div>
                        </TabsContent>

                        {/* Arabic Content */}
                        <TabsContent value="ar" className="space-y-4 pt-4" dir="rtl">
                            <div>
                                <Label htmlFor="edit-title-ar">Title (AR)</Label>
                                <Input
                                    id="edit-title-ar"
                                    value={formData.title.ar}
                                    onChange={(e) => handleInputChange('title', 'ar', e.target.value)}
                                />
                            </div>
                            <div>
                                <Label htmlFor="edit-desc-ar">Description (AR)</Label>
                                <RichTextEditor
                                    content={formData.description.ar}
                                    onChange={(val) => handleInputChange('description', 'ar', val)}
                                    lang="ar"
                                />
                            </div>
                        </TabsContent>

                        {/* German Content */}
                        <TabsContent value="de" className="space-y-4 pt-4">
                            <div>
                                <Label htmlFor="edit-title-de">Title (DE)</Label>
                                <Input
                                    id="edit-title-de"
                                    value={formData.title.de}
                                    onChange={(e) => handleInputChange('title', 'de', e.target.value)}
                                />
                            </div>
                            <div>
                                <Label htmlFor="edit-desc-de">Description (DE)</Label>
                                <RichTextEditor
                                    content={formData.description.de}
                                    onChange={(val) => handleInputChange('description', 'de', val)}
                                    lang="de"
                                />
                            </div>
                        </TabsContent>
                    </Tabs>

                    <div className="pt-4 border-t grid gap-4">
                        <div>
                            <Label htmlFor="edit-tech_stack">Tech Stack (comma separated)</Label>
                            <Input
                                id="edit-tech_stack"
                                value={formData.tech_stack}
                                onChange={(e) => handleCommonChange('tech_stack', e.target.value)}
                                required
                            />
                        </div>
                        <div>
                            <ImageUpload
                                name="image"
                                label="Project Image"
                                defaultValue={project.image}
                                onFileSelect={(file) => setFormData(prev => ({ ...prev, image: file }))}
                            />
                        </div>
                        <div className="flex gap-2">
                            <div className="flex-1">
                                <Label htmlFor="edit-live_url">Live URL</Label>
                                <Input
                                    id="edit-live_url"
                                    value={formData.live_url}
                                    onChange={(e) => handleCommonChange('live_url', e.target.value)}
                                />
                            </div>
                            <div className="flex-1">
                                <Label htmlFor="edit-repo_url">Repo URL</Label>
                                <Input
                                    id="edit-repo_url"
                                    value={formData.repo_url}
                                    onChange={(e) => handleCommonChange('repo_url', e.target.value)}
                                />
                            </div>
                        </div>
                    </div>

                    <Button type="submit" disabled={loading}>
                        {loading ? "Updating..." : "Update Project"}
                    </Button>
                </form>
            </DialogContent>
        </Dialog>
    );
}
