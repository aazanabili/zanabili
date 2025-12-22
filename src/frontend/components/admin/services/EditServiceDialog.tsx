"use client";

import { useState } from "react";
import { Button } from "@/frontend/components/ui/button";
import {
    Dialog,
    DialogContent,
    DialogHeader,
    DialogTitle,
    DialogTrigger,
} from "@/frontend/components/ui/dialog";
import { updateService } from "@/backend/actions/services";
import { ServiceForm } from "@/frontend/components/admin/services/ServiceForm";

export function EditServiceDialog({ service }: { service: any }) {
    const [open, setOpen] = useState(false);

    const getValue = (field: any, lang: string) => {
        if (typeof field === 'string') return lang === 'en' ? field : "";
        return field?.[lang] || "";
    };

    const initialData = {
        title: {
            en: getValue(service.title, 'en'),
            ar: getValue(service.title, 'ar'),
            de: getValue(service.title, 'de')
        },
        description: {
            en: getValue(service.description, 'en'),
            ar: getValue(service.description, 'ar'),
            de: getValue(service.description, 'de')
        },
        icon: service.icon
    };

    async function handleSubmit(data: any) {
        await updateService(service._id, data);
        setOpen(false);
    }

    return (
        <Dialog open={open} onOpenChange={setOpen}>
            <DialogTrigger asChild>
                <Button variant="outline" size="sm">Edit</Button>
            </DialogTrigger>
            <DialogContent className="max-h-[85vh] overflow-y-auto max-w-2xl">
                <DialogHeader>
                    <DialogTitle>Edit Service</DialogTitle>
                    <div className="sr-only">Make changes to the service details here.</div>
                </DialogHeader>
                <ServiceForm
                    initialData={initialData}
                    onSubmit={handleSubmit}
                    submitLabel="Update Service"
                />
            </DialogContent>
        </Dialog>
    );
}
