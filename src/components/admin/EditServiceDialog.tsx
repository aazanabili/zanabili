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
import { updateService } from "@/actions/admin";
import { RichTextEditor } from "@/components/admin/RichTextEditor";

export function EditServiceDialog({ service }: { service: any }) {
    const [open, setOpen] = useState(false);
    const [loading, setLoading] = useState(false);

    const [formData, setFormData] = useState({
        title: { en: service.title.en || "", ar: service.title.ar || "", de: service.title.de || "" },
        description: { en: service.description.en || "", ar: service.description.ar || "", de: service.description.de || "" },
        icon: service.icon || "Code"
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

        await updateService(service._id, formData);
        setLoading(false);
        setOpen(false);
    }

    return (
        <Dialog open={open} onOpenChange={setOpen}>
            <DialogTrigger asChild>
                <Button variant="outline" size="sm">Edit</Button>
            </DialogTrigger>
            <DialogContent className="max-h-[80vh] overflow-y-auto">
                <DialogHeader>
                    <DialogTitle>Edit Service</DialogTitle>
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

                    {/* Common Fields */}
                    <div className="pt-4 border-t">
                        <div className="grid gap-4">
                            <div>
                                <Label htmlFor="edit-icon">Icon (Lucide Name)</Label>
                                <Input
                                    id="edit-icon"
                                    value={formData.icon}
                                    onChange={(e) => handleCommonChange('icon', e.target.value)}
                                    placeholder="e.g. Code, Database"
                                />
                            </div>
                        </div>
                    </div>

                    <Button type="submit" disabled={loading}>
                        {loading ? "Updating..." : "Update Service"}
                    </Button>
                </form>
            </DialogContent>
        </Dialog>
    );
}
