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
import { addSkill } from "@/actions/admin";
import { ImageUpload } from "@/components/admin/ImageUpload";
import { RichTextEditor } from "@/components/admin/RichTextEditor";

export function AddSkillDialog() {
    const [open, setOpen] = useState(false);
    const [loading, setLoading] = useState(false);

    // Manual form state management for tabs
    const [formData, setFormData] = useState({
        name: { en: "", ar: "", de: "" },
        description: { en: "", ar: "", de: "" },
        proficiency: "",
        category: "",
        icon: "",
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

        // Convert state object to the structure expected by server action (FormData mostly or direct object)
        // Since we refactored addSkill to accept object in previous steps or standard FormData
        // Let's create a specialized object aligned with our server action logic.
        // Wait, the server action 'addSkill' expects an object with image possibly being a File.

        const submissionData = {
            ...formData,
            proficiency: Number(formData.proficiency),
        };

        // We need to handle the File object separately if we want to stick to the pattern used before 
        // OR we can adjust the server action. But 'addSkill' handles `data` object.
        // Let's pass the data object directly.

        await addSkill(submissionData);
        setLoading(false);
        setOpen(false);

        // Reset form
        setFormData({
            name: { en: "", ar: "", de: "" },
            description: { en: "", ar: "", de: "" },
            proficiency: "",
            category: "",
            icon: "",
            image: null
        });
    }

    return (
        <Dialog open={open} onOpenChange={setOpen}>
            <DialogTrigger asChild>
                <Button>Add Skill</Button>
            </DialogTrigger>
            <DialogContent className="max-h-[80vh] overflow-y-auto">
                <DialogHeader>
                    <DialogTitle>Add New Skill</DialogTitle>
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
                                <Label htmlFor="name-en">Name (EN)</Label>
                                <Input
                                    id="name-en"
                                    value={formData.name.en}
                                    onChange={(e) => handleInputChange('name', 'en', e.target.value)}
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
                                <Label htmlFor="name-ar">Name (AR)</Label>
                                <Input
                                    id="name-ar"
                                    value={formData.name.ar}
                                    onChange={(e) => handleInputChange('name', 'ar', e.target.value)}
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
                                <Label htmlFor="name-de">Name (DE)</Label>
                                <Input
                                    id="name-de"
                                    value={formData.name.de}
                                    onChange={(e) => handleInputChange('name', 'de', e.target.value)}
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

                    {/* Common Fields */}
                    <div className="pt-4 border-t">
                        <div className="grid gap-4">
                            <div>
                                <Label htmlFor="category">Category</Label>
                                <Input
                                    id="category"
                                    value={formData.category}
                                    onChange={(e) => handleCommonChange('category', e.target.value)}
                                    placeholder="frontend/backend/etc"
                                    required
                                />
                            </div>
                            <div>
                                <Label htmlFor="proficiency">Proficiency (0-100)</Label>
                                <Input
                                    type="number"
                                    id="proficiency"
                                    min="0"
                                    max="100"
                                    value={formData.proficiency}
                                    onChange={(e) => handleCommonChange('proficiency', e.target.value)}
                                    required
                                />
                            </div>
                            <div>
                                <Label htmlFor="icon">Icon (Lucide Name)</Label>
                                <Input
                                    id="icon"
                                    value={formData.icon}
                                    onChange={(e) => handleCommonChange('icon', e.target.value)}
                                    placeholder="e.g. Code, Database"
                                />
                            </div>
                            <div>
                                <ImageUpload
                                    name="image"
                                    label="Skill Image"
                                    onFileSelect={(file) => setFormData(prev => ({ ...prev, image: file }))}
                                />
                            </div>
                        </div>
                    </div>

                    <Button type="submit" disabled={loading}>
                        {loading ? "Saving..." : "Save Skill"}
                    </Button>
                </form>
            </DialogContent>
        </Dialog>
    );
}
