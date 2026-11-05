"use client";

import { useState, useEffect } from "react";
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
import { Card, CardContent, CardHeader, CardTitle } from "@/frontend/components/ui/card";
import { Button } from "@/frontend/components/ui/button";
import { AddSkillDialog } from "@/frontend/components/admin/skills/AddSkillDialog";
import { EditSkillDialog } from "@/frontend/components/admin/skills/EditSkillDialog";
import { DeleteConfirmDialog } from "@/frontend/components/admin/shared/DeleteConfirmDialog";
import { deleteSkill, reorderSkills, toggleSkillPin } from "@/backend/actions/skills";
import { SortableItem } from "@/frontend/components/admin/shared/SortableItem";
import { useRouter } from "next/navigation";
import { Pin, PinOff } from "lucide-react";

interface SkillsManagerProps {
    initialSkills: any[];
}

import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuTrigger,
} from "@/frontend/components/ui/dropdown-menu";
import { ArrowUpDown } from "lucide-react";


export function SkillsManager({ initialSkills }: SkillsManagerProps) {
    const router = useRouter();
    const [skills, setSkills] = useState(initialSkills || []);
    const [hasUnsavedChanges, setHasUnsavedChanges] = useState(false);
    const [isSaving, setIsSaving] = useState(false);

    useEffect(() => {
        // eslint-disable-next-line react-hooks/set-state-in-effect -- resync local editable state when the server sends fresh props
        setSkills(initialSkills || []);
    }, [initialSkills]);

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
            setSkills((items) => {
                const oldIndex = items.findIndex((item) => item._id === active.id);
                const newIndex = items.findIndex((item) => item._id === over?.id);
                const newItems = arrayMove(items, oldIndex, newIndex);
                // Update order property
                return newItems.map((item, index) => ({ ...item, order: index }));
            });
            setHasUnsavedChanges(true); // Flag that we need to save order
        }
    };

    const handleSort = (type: 'newest' | 'oldest') => {
        setSkills((currentSkills) => {
            const sorted = [...currentSkills].sort((a, b) => {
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
        const updates = skills.map((item, index) => ({
            _id: item._id,
            order: index
        }));

        try {
            const result = await reorderSkills(updates);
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
        const previousSkills = [...skills];
        setSkills(current => {
            const updated = current.map(item =>
                item._id === id ? { ...item, isPinned: !currentStatus } : item
            );
            // Re-sort
            return updated.sort((a, b) => {
                // 1. Pinned first
                if (a.isPinned !== b.isPinned) return a.isPinned ? -1 : 1;
                // 2. Order (Manual)
                if (a.order !== b.order) return (a.order || 0) - (b.order || 0);
                // 3. Fallback to Date
                return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
            });
        });

        const result = await toggleSkillPin(id, !currentStatus);
        if (result.success) {
            router.refresh();
        } else {
            setSkills(previousSkills);
            alert("Failed to toggle pin");
        }
    };

    const handleDelete = async (id: string) => {
        const result = await deleteSkill(id);
        if (result.success) {
            router.refresh();
        } else {
            alert("Failed to delete skill");
        }
    };

    return (
        <Card>
            <CardHeader className="flex flex-row items-center justify-between">
                <div className="flex items-center gap-4">
                    <CardTitle>All Skills</CardTitle>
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
                <AddSkillDialog />
            </CardHeader>
            <CardContent>
                {skills.length === 0 ? (
                    <p className="text-muted-foreground text-center py-8">No skills added yet.</p>
                ) : (
                    <div className="space-y-4">
                        <DndContext
                            sensors={sensors}
                            collisionDetection={closestCenter}
                            onDragEnd={handleDragEnd}
                        >
                            <SortableContext
                                items={skills.map(s => s._id)}
                                strategy={verticalListSortingStrategy}
                            >
                                {skills.map((skill: any) => (
                                    <SortableItem key={skill._id} id={skill._id}>
                                        <div className="flex items-center justify-between w-full">
                                            <div className="flex items-center gap-4">
                                                {skill.image ? (
                                                    <img
                                                        src={skill.image}
                                                        alt={typeof skill.name === 'string' ? skill.name : skill.name?.en}
                                                        className="w-10 h-10 rounded-full object-cover bg-secondary"
                                                    />
                                                ) : (
                                                    <div className="w-10 h-10 rounded-full bg-secondary flex items-center justify-center">
                                                        <span className="font-bold">
                                                            {(typeof skill.name === 'string' ? skill.name : skill.name?.en || "S").substring(0, 2)}
                                                        </span>
                                                    </div>
                                                )}
                                                <div>
                                                    <h4 className="font-semibold flex items-center gap-2">
                                                        {typeof skill.name === 'string' ? skill.name : skill.name?.en || "Untitled"}
                                                        {skill.isPinned && <Pin size={14} className="text-primary fill-primary" />}
                                                    </h4>
                                                    <p className="text-sm text-muted-foreground">
                                                        {skill.category}
                                                    </p>
                                                </div>
                                            </div>
                                            <div className="flex gap-2">
                                                <Button
                                                    variant="ghost"
                                                    size="icon"
                                                    onClick={(e) => handleTogglePin(skill._id, skill.isPinned, e)}
                                                    title={skill.isPinned ? "Unpin" : "Pin to top"}
                                                >
                                                    {skill.isPinned ? <PinOff size={16} /> : <Pin size={16} />}
                                                </Button>
                                                <EditSkillDialog skill={skill} />
                                                <DeleteConfirmDialog
                                                    onConfirm={() => handleDelete(skill._id)}
                                                    description="Are you sure you want to delete this skill?"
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
