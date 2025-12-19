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
import { addSkill } from "@/actions/features/skills";
import { SkillForm } from "@/components/admin/skills/SkillForm";

export function AddSkillDialog() {
    const [open, setOpen] = useState(false);

    async function handleSubmit(data: any) {
        await addSkill(data);
        setOpen(false);
    }

    return (
        <Dialog open={open} onOpenChange={setOpen}>
            <DialogTrigger asChild>
                <Button>Add Skill</Button>
            </DialogTrigger>
            <DialogContent className="max-h-[85vh] overflow-y-auto max-w-2xl">
                <DialogHeader>
                    <DialogTitle>Add New Skill</DialogTitle>
                </DialogHeader>
                <SkillForm
                    onSubmit={handleSubmit}
                    submitLabel="Add Skill"
                />
            </DialogContent>
        </Dialog>
    );
}
