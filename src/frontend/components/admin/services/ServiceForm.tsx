"use client";

import { useState } from "react";
import { Button } from "@/frontend/components/ui/button";
import { Input } from "@/frontend/components/ui/input";
import { Label } from "@/frontend/components/ui/label";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/frontend/components/ui/tabs";
import { RichTextEditor } from "@/frontend/components/admin/shared/RichTextEditor";

interface ServiceFormData {
    title: { en: string; ar: string; de: string };
    description: { en: string; ar: string; de: string };
    icon: string;
}

interface ServiceFormProps {
    initialData?: Partial<ServiceFormData>;
    onSubmit: (data: any) => Promise<void>;
    submitLabel: string;
}

export function ServiceForm({ initialData, onSubmit, submitLabel }: ServiceFormProps) {
    const [loading, setLoading] = useState(false);

    const [formData, setFormData] = useState<ServiceFormData>({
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
        icon: initialData?.icon || ""
    });

    const handleInputChange = (field: 'title' | 'description', lang: 'en' | 'ar' | 'de', value: string) => {
        setFormData(prev => ({
            ...prev,
            [field]: { ...prev[field], [lang]: value }
        }));
    };

    async function handleSubmit(e: React.FormEvent) {
        e.preventDefault();
        setLoading(true);
        try {
            await onSubmit(formData);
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

            <div className="pt-4 border-t">
                <div>
                    <Label htmlFor="icon">Icon (Lucide Name)</Label>
                    <Input
                        id="icon"
                        value={formData.icon}
                        onChange={(e) => setFormData(prev => ({ ...prev, icon: e.target.value }))}
                        placeholder="e.g. Code, Database"
                        required
                    />
                </div>
            </div>

            <Button type="submit" disabled={loading} className="w-full">
                {loading ? "Saving..." : submitLabel}
            </Button>
        </form>
    );
}
