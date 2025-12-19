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
import { addProject } from "@/actions/admin";
import { ImageUpload } from "@/components/admin/ImageUpload";
import { RichTextEditor } from "@/components/admin/RichTextEditor";

export function AddProjectDialog() {
    const [open, setOpen] = useState(false);
    const [loading, setLoading] = useState(false);

    const [formData, setFormData] = useState({
        title: { en: "", ar: "", de: "" },
        description: { en: "", ar: "", de: "" },
        tech_stack: "",
        live_url: "",
        repo_url: "",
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
            tech_stack: formData.tech_stack.split(",").map(t => t.trim()).filter(Boolean),
        };

        await addProject(submissionData);
        setLoading(false);
        setOpen(false);

        // Reset
        setFormData({
            title: { en: "", ar: "", de: "" },
            description: { en: "", ar: "", de: "" },
            tech_stack: "",
            live_url: "",
            repo_url: "",
            image: null
        });
    }

    return (
        <Dialog open={open} onOpenChange={setOpen}>
            <DialogTrigger asChild>
                <Button>Add Project</Button>
            </DialogTrigger>
            <DialogContent className="max-h-[80vh] overflow-y-auto max-w-2xl">
                <DialogHeader>
                    <DialogTitle>Add New Project</DialogTitle>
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
                                <Label htmlFor="title-en">Title (EN)</Label>
                                <Input
                                    id="title-en"
                                    value={formData.title.en}
                                    onChange={(e) => handleInputChange('title', 'en', e.target.value)}
                                    required
                                />
                            </div>
                            <div>
                                <Label htmlFor="desc-en">Description (EN)</Label>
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
                                <Label htmlFor="title-ar">Title (AR)</Label>
                                <Input
                                    id="title-ar"
                                    value={formData.title.ar}
                                    onChange={(e) => handleInputChange('title', 'ar', e.target.value)}
                                />
                            </div>
                            <div>
                                <Label htmlFor="desc-ar">Description (AR)</Label>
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
                                <Label htmlFor="title-de">Title (DE)</Label>
                                <Input
                                    id="title-de"
                                    value={formData.title.de}
                                    onChange={(e) => handleInputChange('title', 'de', e.target.value)}
                                />
                            </div>
                            <div>
                                <Label htmlFor="desc-de">Description (DE)</Label>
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
                            <Label htmlFor="tech_stack">Tech Stack (comma separated)</Label>
                            <Input
                                id="tech_stack"
                                value={formData.tech_stack}
                                onChange={(e) => handleCommonChange('tech_stack', e.target.value)}
                                required
                            />
                        </div>
                        <div>
                            <ImageUpload
                                name="image"
                                label="Project Image"
                                onFileSelect={(file) => setFormData(prev => ({ ...prev, image: file }))}
                            />
                        </div>
                        <div className="flex gap-2">
                            <div className="flex-1">
                                <Label htmlFor="live_url">Live URL</Label>
                                <Input
                                    id="live_url"
                                    value={formData.live_url}
                                    onChange={(e) => handleCommonChange('live_url', e.target.value)}
                                />
                            </div>
                            <div className="flex-1">
                                <Label htmlFor="repo_url">Repo URL</Label>
                                <Input
                                    id="repo_url"
                                    value={formData.repo_url}
                                    onChange={(e) => handleCommonChange('repo_url', e.target.value)}
                                />
                            </div>
                        </div>
                    </div>

                    <Button type="submit" disabled={loading}>
                        {loading ? "Saving..." : "Save Project"}
                    </Button>
                </form>
            </DialogContent>
        </Dialog>
    );
}
