"use client";

import { Card, CardContent, CardHeader, CardTitle } from "@/frontend/components/ui/card";
import { Button } from "@/frontend/components/ui/button";
import { AddServiceDialog } from "./AddServiceDialog";
import { EditServiceDialog } from "./EditServiceDialog";
import { DeleteConfirmDialog } from "@/frontend/components/admin/shared/DeleteConfirmDialog";
import { deleteService } from "@/backend/actions/services";
import { useRouter } from "next/navigation";
import { useState } from "react"; // For local optimistic updates if needed, though simpler via router.refresh

export function ServicesManager({ services }: { services: any[] }) {
    const router = useRouter();

    const handleDelete = async (id: string) => {
        try {
            await deleteService(id);
            router.refresh();
        } catch (error) {
            console.error("Failed to delete service", error);
            alert("Failed to delete service");
        }
    };

    return (
        <Card>
            <CardHeader className="flex flex-row items-center justify-between">
                <CardTitle>All Services</CardTitle>
                <AddServiceDialog />
            </CardHeader>
            <CardContent>
                {services.length === 0 ? (
                    <p className="text-muted-foreground text-center py-8">No services added yet.</p>
                ) : (
                    <div className="grid gap-4">
                        {services.map((service: any) => (
                            <div key={service._id} className="flex items-center justify-between p-4 border rounded-lg">
                                <div className="flex items-center gap-4">
                                    <div className="p-2 bg-secondary rounded-md min-w-[40px] text-center">
                                        <span className="text-lg font-bold">
                                            {/* Lucide icon rendering logic relies on mapping name to component elsewhere or using dynamic imports. 
                                                For now we just show the name/placeholder if complex rendering is not passed 
                                            */}
                                            {/* Simplification: Just show first letter if icon rendering is complex or text */}
                                            {service.icon ? service.icon.substring(0, 1) : "S"}
                                        </span>
                                    </div>
                                    <div>
                                        <h4 className="font-semibold">{service.title.en}</h4>
                                        <p className="text-sm text-muted-foreground line-clamp-1">{service.description.en}</p>
                                    </div>
                                </div>
                                <div className="flex gap-2">
                                    <EditServiceDialog service={service} />
                                    <DeleteConfirmDialog
                                        onConfirm={() => handleDelete(service._id)}
                                        description="Are you sure you want to delete this service?"
                                        trigger={
                                            <Button variant="destructive" size="sm">
                                                Delete
                                            </Button>
                                        }
                                    />
                                </div>
                            </div>
                        ))}
                    </div>
                )}
            </CardContent>
        </Card>
    );
}
