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
import { AddProjectDialog } from "@/frontend/components/admin/projects/AddProjectDialog";
import { EditProjectDialog } from "@/frontend/components/admin/projects/EditProjectDialog";
import { DeleteConfirmDialog } from "@/frontend/components/admin/shared/DeleteConfirmDialog";
import { deleteProject, reorderProjects, toggleProjectPin } from "@/backend/actions/projects";
import { SortableItem } from "@/frontend/components/admin/shared/SortableItem";
import { useRouter } from "next/navigation";
import { Pin, PinOff } from "lucide-react";

import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuTrigger,
} from "@/frontend/components/ui/dropdown-menu";
import { ArrowUpDown } from "lucide-react";

interface ProjectsManagerProps {
    initialProjects: any[];
}

export function ProjectsManager({ initialProjects }: ProjectsManagerProps) {
    const router = useRouter();
    const [projects, setProjects] = useState(initialProjects || []);
    const [hasUnsavedChanges, setHasUnsavedChanges] = useState(false);
    const [isSaving, setIsSaving] = useState(false);

    useEffect(() => {
        // eslint-disable-next-line react-hooks/set-state-in-effect -- resync local editable state when the server sends fresh props
        setProjects(initialProjects || []);
         
    }, [initialProjects]);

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
            setProjects((items) => {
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
        setProjects((currentProjects) => {
            const sorted = [...currentProjects].sort((a, b) => {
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
        const updates = projects.map((item, index) => ({
            _id: item._id,
            order: index
        }));

        const result = await reorderProjects(updates);
        setIsSaving(false);
        if (result.success) {
            setHasUnsavedChanges(false);
            router.refresh();
        } else {
            alert("Failed to save order");
        }
    };

    const handleTogglePin = async (id: string, currentStatus: boolean, e: React.MouseEvent) => {
        e.stopPropagation();
        e.preventDefault();

        // Optimistic Update
        const previousProjects = [...projects];
        setProjects(current => {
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

        const result = await toggleProjectPin(id, !currentStatus);
        if (result.success) {
            router.refresh();
        } else {
            setProjects(previousProjects);
            alert("Failed to toggle pin");
        }
    };

    const handleDelete = async (id: string) => {
        const result = await deleteProject(id);
        if (result.success) {
            router.refresh();
        } else {
            alert("Failed to delete project");
        }
    };

    return (
        <Card>
            <CardHeader className="flex flex-row items-center justify-between">
                <div className="flex items-center gap-4">
                    <CardTitle>All Projects</CardTitle>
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
                <AddProjectDialog />
            </CardHeader>
            <CardContent>
                {projects.length === 0 ? (
                    <p className="text-muted-foreground text-center py-8">No projects added yet.</p>
                ) : (
                    <div className="space-y-4">
                        <DndContext
                            sensors={sensors}
                            collisionDetection={closestCenter}
                            onDragEnd={handleDragEnd}
                        >
                            <SortableContext
                                items={projects.map(p => p._id)}
                                strategy={verticalListSortingStrategy}
                            >
                                {projects.map((project: any) => (
                                    <SortableItem key={project._id} id={project._id}>
                                        <div className="flex items-center justify-between w-full">
                                            <div className="flex items-center gap-4">
                                                {project.image ? (
                                                    <img src={project.image} alt={typeof project.title === 'string' ? project.title : project.title?.en} className="w-16 h-10 rounded object-cover" />
                                                ) : (
                                                    <div className="w-16 h-10 rounded bg-secondary flex items-center justify-center">
                                                        <span className="font-bold">
                                                            {(typeof project.title === 'string' ? project.title : project.title?.en || "P").substring(0, 1)}
                                                        </span>
                                                    </div>
                                                )}
                                                <div>
                                                    <h4 className="font-semibold flex items-center gap-2">
                                                        {typeof project.title === 'string' ? project.title : project.title?.en || "Untitled"}
                                                        {project.isPinned && <Pin size={14} className="text-primary fill-primary" />}
                                                    </h4>
                                                    <p className="text-sm text-muted-foreground max-w-md truncate">
                                                        {typeof project.description === 'string' ? project.description : project.description?.en || "No description"}
                                                    </p>
                                                </div>
                                            </div>
                                            <div className="flex gap-2">
                                                <Button
                                                    variant="ghost"
                                                    size="icon"
                                                    onClick={(e) => handleTogglePin(project._id, project.isPinned, e)}
                                                    title={project.isPinned ? "Unpin" : "Pin to top"}
                                                >
                                                    {project.isPinned ? <PinOff size={16} /> : <Pin size={16} />}
                                                </Button>
                                                <EditProjectDialog project={project} />
                                                <DeleteConfirmDialog
                                                    onConfirm={() => handleDelete(project._id)}
                                                    description="Are you sure you want to delete this project?"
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
