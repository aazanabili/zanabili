"use client";

import { useState, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/frontend/components/ui/card";
import { Button } from "@/frontend/components/ui/button";
import { AddServiceDialog } from "./AddServiceDialog";
import { EditServiceDialog } from "./EditServiceDialog";
import { DeleteConfirmDialog } from "@/frontend/components/admin/shared/DeleteConfirmDialog";
import { deleteService, reorderServices, toggleServicePin } from "@/backend/actions/services";
import { useRouter } from "next/navigation";
import { Pin, PinOff } from "lucide-react";
import {
    DndContext,
    closestCenter,
    KeyboardSensor,
    PointerSensor,
    useSensor,
    useSensors,
    DragEndEvent
} from "@dnd-kit/core";
import {
    arrayMove,
    SortableContext,
    sortableKeyboardCoordinates,
    verticalListSortingStrategy
} from "@dnd-kit/sortable";
import { SortableItem } from "@/frontend/components/admin/shared/SortableItem";

import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuTrigger,
} from "@/frontend/components/ui/dropdown-menu";
import { ArrowUpDown } from "lucide-react";

type ServicesManagerProps = {
    initialServices: any[];
};

export function ServicesManager({ initialServices }: ServicesManagerProps) {
    const router = useRouter();
    // Move unique IDs to a ref if they are stable, or just ensure they are unique.
    // However, for services, we use _id which should be unique.
    const [services, setServices] = useState(initialServices || []);
    const [hasUnsavedChanges, setHasUnsavedChanges] = useState(false);
    const [isSaving, setIsSaving] = useState(false);

    useEffect(() => {
        // eslint-disable-next-line react-hooks/set-state-in-effect -- resync local editable state when the server sends fresh props
        setServices(initialServices || []);
    }, [initialServices]);

    const sensors = useSensors(
        useSensor(PointerSensor, {
            activationConstraint: {
                distance: 8,
            },
        }),
        useSensor(KeyboardSensor, {
            coordinateGetter: sortableKeyboardCoordinates,
        })
    );

    const handleDragEnd = (event: DragEndEvent) => {
        const { active, over } = event;

        if (active.id !== over?.id) {
            setServices((items) => {
                const oldIndex = items.findIndex((item) => item._id === active.id);
                const newIndex = items.findIndex((item) => item._id === over?.id);
                const newItems = arrayMove(items, oldIndex, newIndex);
                // Update order property to match new index
                return newItems.map((item, index) => ({ ...item, order: index }));
            });
            setHasUnsavedChanges(true); // Flag that we need to save order
        }
    };

    const handleSort = (type: 'newest' | 'oldest') => {
        setServices((currentServices) => {
            const sorted = [...currentServices].sort((a, b) => {
                // 1. Pinned items always at top
                if (a.isPinned && !b.isPinned) return -1;
                if (!a.isPinned && b.isPinned) return 1;

                // 2. Sort by Date
                const dateA = new Date(a.createdAt).getTime();
                const dateB = new Date(b.createdAt).getTime();
                return type === 'newest' ? dateB - dateA : dateA - dateB;
            });
            return sorted;
        });
        setHasUnsavedChanges(true);
    };

    const handleSaveOrder = async () => {
        setIsSaving(true);
        // Map current indices to order field
        const updates = services.map((item, index) => ({
            _id: item._id,
            order: index
        }));

        try {
            const result = await reorderServices(updates);
            if (result.success) {
                setHasUnsavedChanges(false);
                router.refresh();
            } else {
                alert("Failed to save order");
            }
        } catch (error) {
            console.error("Failed to save order:", error);
            alert("Failed to save order");
        } finally {
            setIsSaving(false);
        }
    };

    const handleTogglePin = async (id: string, currentStatus: boolean, e: React.MouseEvent) => {
        e.stopPropagation();
        e.preventDefault();

        // Optimistic Update
        const previousServices = [...services];
        setServices(current => {
            const updated = current.map(item =>
                item._id === id ? { ...item, isPinned: !currentStatus } : item
            );
            // Re-sort to restore position
            return updated.sort((a, b) => {
                // 1. Pinned first
                if (a.isPinned !== b.isPinned) return a.isPinned ? -1 : 1;
                // 2. Order (Manual)
                if (a.order !== b.order) return (a.order || 0) - (b.order || 0);
                // 3. Fallback to Date
                return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
            });
        });

        const result = await toggleServicePin(id, !currentStatus);
        if (result.success) {
            router.refresh();
        } else {
            setServices(previousServices); // Revert on failure
            alert("Failed to toggle pin");
        }
    };

    const handleDelete = async (id: string) => {
        const result = await deleteService(id);
        if (result.success) {
            router.refresh();
        } else {
            alert("Failed to delete service");
        }
    };

    return (
        <Card>
            <CardHeader className="flex flex-row items-center justify-between">
                <div className="flex items-center gap-4">
                    <CardTitle>Services</CardTitle>
                    {hasUnsavedChanges && (
                        <Button onClick={handleSaveOrder} disabled={isSaving} size="sm">
                            {isSaving ? "Saving..." : "Save Order"}
                        </Button>
                    )}
                    <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                            <Button variant="outline" size="sm" className="gap-2">
                                <ArrowUpDown className="h-4 w-4" />
                                Sort
                            </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end">
                            <DropdownMenuItem onClick={() => handleSort("newest")}>
                                Newest First
                            </DropdownMenuItem>
                            <DropdownMenuItem onClick={() => handleSort("oldest")}>
                                Oldest First
                            </DropdownMenuItem>
                        </DropdownMenuContent>
                    </DropdownMenu>
                </div>
                <AddServiceDialog />
            </CardHeader>
            <CardContent>
                {services.length === 0 ? (
                    <p className="text-muted-foreground text-center py-8">No services added yet.</p>
                ) : (
                    <div className="space-y-4">
                        <DndContext
                            sensors={sensors}
                            collisionDetection={closestCenter}
                            onDragEnd={handleDragEnd}
                        >
                            <SortableContext
                                items={services.map(p => p._id)}
                                strategy={verticalListSortingStrategy}
                            >
                                {services.map((service: any) => (
                                    <SortableItem key={service._id} id={service._id}>
                                        <div className="flex items-center justify-between w-full p-4 border rounded-lg bg-card mb-2">
                                            <div className="flex items-center gap-6 overflow-hidden">
                                                <div className="w-12 h-12 shrink-0 rounded bg-secondary flex items-center justify-center">
                                                    <span className="text-xl font-bold text-primary">
                                                        {service.icon ? service.icon.substring(0, 2) : "S"}
                                                    </span>
                                                </div>
                                                <div className="min-w-0">
                                                    <h4 className="font-semibold flex items-center gap-2 truncate text-lg">
                                                        {typeof service.title === 'string' ? service.title : service.title?.en || "Untitled"}
                                                        {service.isPinned && <Pin size={14} className="text-primary fill-primary shrink-0" />}
                                                    </h4>
                                                    <p className="text-sm text-muted-foreground truncate max-w-md">
                                                        {(typeof service.description === 'string' ? service.description : service.description?.en || "No description").replace(/<[^>]*>?/gm, '')}
                                                    </p>
                                                </div>
                                            </div>
                                            <div className="flex gap-2 shrink-0 ms-4">
                                                <Button
                                                    variant="ghost"
                                                    size="icon"
                                                    onClick={(e) => handleTogglePin(service._id, service.isPinned, e)}
                                                    title={service.isPinned ? "Unpin" : "Pin to top"}
                                                >
                                                    {service.isPinned ? <PinOff size={16} /> : <Pin size={16} />}
                                                </Button>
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
                                    </SortableItem>
                                ))}
                            </SortableContext>
                        </DndContext>
                    </div>
                )}
            </CardContent>
        </Card>
    );
}
