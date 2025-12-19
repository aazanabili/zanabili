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
import { updateSkill } from "@/actions/admin";
import { ImageUpload } from "@/components/admin/ImageUpload";

export function EditSkillDialog({ skill }: { skill: any }) {
    const [open, setOpen] = useState(false);

    async function handleSubmit(formData: FormData) {
        const data = {
            name: formData.get("name"),
            icon: formData.get("icon"),
            image: formData.get("image"),
            proficiency: Number(formData.get("proficiency")),
            category: formData.get("category"),
            description: { en: formData.get("description") },
        };
        await updateSkill(skill._id, data);
        setOpen(false);
    }

    const enDesc = skill.description?.en || skill.description?.["en"] || "";

    return (
        <Dialog open={open} onOpenChange={setOpen}>
            <DialogTrigger asChild>
                <Button variant="outline" size="sm">Edit</Button>
            </DialogTrigger>
            <DialogContent>
                <DialogHeader>
                    <DialogTitle>Edit Skill</DialogTitle>
                </DialogHeader>
                <form action={handleSubmit} className="space-y-4">
                    <div>
                        <Label htmlFor="edit-name">Name</Label>
                        <Input name="name" id="edit-name" defaultValue={skill.name} required />
                    </div>
                    <div>
                        <Label htmlFor="edit-category">Category</Label>
                        <Input id="edit-category" name="category" defaultValue={skill.category} required />
                    </div>
                    <div>
                        <Label htmlFor="edit-proficiency">Proficiency (0-100)</Label>
                        <Input type="number" name="proficiency" id="edit-proficiency" defaultValue={skill.proficiency} min="0" max="100" required />
                    </div>
                    <div>
                        <Label htmlFor="edit-icon">Icon (Lucide Name)</Label>
                        <Input name="icon" id="edit-icon" defaultValue={skill.icon} />
                    </div>
                    <div>
                        <ImageUpload name="image" label="Skill Image" defaultValue={skill.image} />
                    </div>
                    <div>
                        <Label htmlFor="edit-description">Description (EN)</Label>
                        <Input name="description" id="edit-description" defaultValue={enDesc} />
                    </div>
                    <Button type="submit">Update</Button>
                </form>
            </DialogContent>
        </Dialog>
    );
}
