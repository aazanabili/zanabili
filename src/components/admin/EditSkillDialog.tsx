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
import { updateSkill } from "@/actions/admin";
import { ImageUpload } from "@/components/admin/ImageUpload";
import { RichTextEditor } from "@/components/admin/RichTextEditor";

export function EditSkillDialog({ skill }: { skill: any }) {
    const [open, setOpen] = useState(false);
    const [loading, setLoading] = useState(false);

    // Initial state from props
    // Check if skill.name is object or string (legacy)
    const getName = (lang: string) => {
        if (typeof skill.name === 'string') return lang === 'en' ? skill.name : "";
        return skill.name?.[lang] || "";
    };

    const getDesc = (lang: string) => {
        if (typeof skill.description === 'string') return lang === 'en' ? skill.description : "";
        // description might be Map or Object depending on Mongoose lean() result
        return skill.description?.[lang] || "";
    };

    const [formData, setFormData] = useState({
        name: { en: getName('en'), ar: getName('ar'), de: getName('de') },
        description: { en: getDesc('en'), ar: getDesc('ar'), de: getDesc('de') },
        proficiency: skill.proficiency,
        category: skill.category,
        icon: skill.icon || "",
        image: null as File | null
    });

    const handleInputChange = (field: 'name' | 'description', lang: 'en' | 'ar' | 'de', value: string) => {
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
            proficiency: Number(formData.proficiency),
        };

        await updateSkill(skill._id, submissionData);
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
                    <DialogTitle>Edit Skill</DialogTitle>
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
                                <Label htmlFor="edit-name-en">Name (EN)</Label>
                                <Input
                                    id="edit-name-en"
                                    value={formData.name.en}
                                    onChange={(e) => handleInputChange('name', 'en', e.target.value)}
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
                                <Label htmlFor="edit-name-ar">Name (AR)</Label>
                                <Input
                                    id="edit-name-ar"
                                    value={formData.name.ar}
                                    onChange={(e) => handleInputChange('name', 'ar', e.target.value)}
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
                                <Label htmlFor="edit-name-de">Name (DE)</Label>
                                <Input
                                    id="edit-name-de"
                                    value={formData.name.de}
                                    onChange={(e) => handleInputChange('name', 'de', e.target.value)}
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
                                <Label htmlFor="edit-category">Category</Label>
                                <Input
                                    id="edit-category"
                                    value={formData.category}
                                    onChange={(e) => handleCommonChange('category', e.target.value)}
                                    required
                                />
                            </div>
                            <div>
                                <Label htmlFor="edit-proficiency">Proficiency (0-100)</Label>
                                <Input
                                    type="number"
                                    id="edit-proficiency"
                                    min="0"
                                    max="100"
                                    value={formData.proficiency}
                                    onChange={(e) => handleCommonChange('proficiency', e.target.value)}
                                    required
                                />
                            </div>
                            <div>
                                <Label htmlFor="edit-icon">Icon (Lucide Name)</Label>
                                <Input
                                    id="edit-icon"
                                    value={formData.icon}
                                    onChange={(e) => handleCommonChange('icon', e.target.value)}
                                />
                            </div>
                            <div>
                                <ImageUpload
                                    name="image"
                                    label="Skill Image"
                                    defaultValue={skill.image}
                                    onFileSelect={(file) => setFormData(prev => ({ ...prev, image: file }))}
                                />
                            </div>
                        </div>
                    </div>

                    <Button type="submit" disabled={loading}>
                        {loading ? "Updating..." : "Update Skill"}
                    </Button>
                </form>
            </DialogContent>
        </Dialog>
    );
}
