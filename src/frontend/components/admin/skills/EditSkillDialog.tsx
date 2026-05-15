"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/frontend/components/ui/button";
import {
    Dialog,
    DialogContent,
    DialogHeader,
    DialogTitle,
    DialogTrigger,
} from "@/frontend/components/ui/dialog";
import { updateSkill } from "@/backend/actions/skills";
import { SkillForm } from "@/frontend/components/admin/skills/SkillForm";

export function EditSkillDialog({ skill }: { skill: any }) {
    const [open, setOpen] = useState(false);

    // Helper to extract localized data safely
    const getValue = (field: any, lang: string) => {
        if (typeof field === 'string') return lang === 'en' ? field : "";
        return field?.[lang] || "";
    };

    const initialData = {
        name: {
            en: getValue(skill.name, 'en'),
            ar: getValue(skill.name, 'ar'),
            de: getValue(skill.name, 'de')
        },
        description: {
            en: getValue(skill.description, 'en'),
            ar: getValue(skill.description, 'ar'),
            de: getValue(skill.description, 'de')
        },
        proficiency: skill.proficiency,
        category: skill.category,
        icon: skill.icon,
        image: skill.image
    };

    const router = useRouter();

    async function handleSubmit(data: any) {
        const result = await updateSkill(skill._id, data);
        if (result?.success) {
            setOpen(false);
            router.refresh();
        } else {
            alert(result?.error || "Failed to update skill");
        }
    }

    return (
        <Dialog open={open} onOpenChange={setOpen}>
            <DialogTrigger asChild>
                <Button variant="outline" size="sm">Edit</Button>
            </DialogTrigger>
            <DialogContent className="max-h-[85vh] overflow-y-auto max-w-2xl">
                <DialogHeader>
                    <DialogTitle>Edit Skill</DialogTitle>
                    <div className="sr-only">Make changes to the skill details here.</div>
                </DialogHeader>
                <SkillForm
                    initialData={initialData}
                    onSubmit={handleSubmit}
                    submitLabel="Update Skill"
                />
            </DialogContent>
        </Dialog>
    );
}
