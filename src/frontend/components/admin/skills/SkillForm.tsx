"use client";

import { useState } from "react";
import { Button } from "@/frontend/components/ui/button";
import { Input } from "@/frontend/components/ui/input";
import { Label } from "@/frontend/components/ui/label";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/frontend/components/ui/tabs";
import { ImageUpload } from "@/frontend/components/admin/shared/ImageUpload";
import { RichTextEditor } from "@/frontend/components/admin/shared/RichTextEditor";

interface SkillFormData {
    name: { en: string; ar: string; de: string };
    description: { en: string; ar: string; de: string };
    proficiency: string | number;
    category: string;
    icon: string;
    image: string | File | null;
}

interface SkillFormProps {
    initialData?: Partial<SkillFormData>;
    onSubmit: (data: any) => Promise<void>;
    submitLabel: string;
}

export function SkillForm({ initialData, onSubmit, submitLabel }: SkillFormProps) {
    const [loading, setLoading] = useState(false);

    // Initialize state with defaults or provided data
    const [formData, setFormData] = useState<SkillFormData>({
        name: {
            en: initialData?.name?.en || "",
            ar: initialData?.name?.ar || "",
            de: initialData?.name?.de || ""
        },
        description: {
            en: initialData?.description?.en || "",
            ar: initialData?.description?.ar || "",
            de: initialData?.description?.de || ""
        },
        proficiency: initialData?.proficiency || "",
        category: initialData?.category || "",
        icon: initialData?.icon || "",
        image: initialData?.image || null
    });

    const handleInputChange = (field: 'name' | 'description', lang: 'en' | 'ar' | 'de', value: string) => {
        setFormData(prev => ({
            ...prev,
            [field]: { ...prev[field], [lang]: value }
        }));
    };

    const handleCommonChange = (field: string, value: string | number) => {
        setFormData(prev => ({ ...prev, [field]: value }));
    };

    async function handleSubmit(e: React.FormEvent) {
        e.preventDefault();
        setLoading(true);
        try {
            const submissionData = {
                ...formData,
                proficiency: Number(formData.proficiency),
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
                            <Label htmlFor={`name-${lang}`}>Name ({lang.toUpperCase()})</Label>
                            <Input
                                id={`name-${lang}`}
                                value={formData.name[lang]}
                                onChange={(e) => handleInputChange('name', lang, e.target.value)}
                                required={lang === 'en'} // Only English required by default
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
                            defaultValue={typeof formData.image === 'string' ? formData.image : undefined}
                            onFileSelect={(file) => setFormData(prev => ({ ...prev, image: file }))}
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
