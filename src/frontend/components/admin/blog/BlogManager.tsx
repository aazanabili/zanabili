"use client";

import { useState, useEffect } from "react";
import { Button } from "@/frontend/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/frontend/components/ui/card";
import { PostEditorDialog } from "./PostEditorDialog";
import { deletePost, reorderPosts, togglePostPin } from "@/backend/actions/blog";
import { Badge } from "@/frontend/components/ui/badge";
import { Edit, Trash, Pin, PinOff } from "lucide-react";

import { useRouter } from "next/navigation";
import { Input } from "@/frontend/components/ui/input";
import { Search } from "lucide-react";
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
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuTrigger,
} from "@/frontend/components/ui/dropdown-menu";
import { ArrowUpDown } from "lucide-react";
import { SortableItem } from "@/frontend/components/admin/shared/SortableItem";

interface BlogManagerProps {
    posts: any[];
}


export function BlogManager({ posts: initialPosts }: BlogManagerProps) {
    const router = useRouter();
    const [posts, setPosts] = useState(initialPosts || []);
    const [searchQuery, setSearchQuery] = useState("");
    const [hasUnsavedChanges, setHasUnsavedChanges] = useState(false);
    const [isSaving, setIsSaving] = useState(false);

    useEffect(() => {
        // eslint-disable-next-line react-hooks/set-state-in-effect -- resync local editable state when the server sends fresh props
        setPosts(initialPosts || []);
    }, [initialPosts]);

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
            setPosts((items) => {
                const oldIndex = items.findIndex((item) => item._id === active.id);
                const newIndex = items.findIndex((item) => item._id === over?.id);
                const newItems = arrayMove(items, oldIndex, newIndex);
                // Update order
                return newItems.map((item, index) => ({ ...item, order: index }));
            });
            setHasUnsavedChanges(true);
        }
    };

    const handleSort = (type: 'newest' | 'oldest') => {
        setPosts((currentPosts) => {
            const sorted = [...currentPosts].sort((a, b) => {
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
        const updates = posts.map((item, index) => ({
            _id: item._id,
            order: index
        }));

        try {
            const result = await reorderPosts(updates);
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

        // Optimistic update
        const previousPosts = [...posts];
        setPosts(current => {
            const updated = current.map(post =>
                post._id === id ? { ...post, isPinned: !currentStatus } : post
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

        try {
            const result = await togglePostPin(id, !currentStatus);
            if (result.success) {
                router.refresh();
            } else {
                setPosts(previousPosts);
                alert("Failed to toggle pin");
            }
        } catch (error) {
            setPosts(previousPosts);
            console.error(error);
            alert("Failed to toggle pin");
        }
    };

    const handleDelete = async (id: string) => {
        if (confirm("Are you sure you want to delete this post?")) {
            await deletePost(id);
            router.refresh();
        }
    };

    // Filter Logic
    const filteredPosts = posts.filter(post => {
        const query = searchQuery.toLowerCase();
        const titleEn = post.title?.en?.toLowerCase() || "";
        const titleAr = post.title?.ar?.toLowerCase() || "";
        const contentEn = post.content?.en?.toLowerCase() || "";
        const contentAr = post.content?.ar?.toLowerCase() || "";
        const slug = post.slug?.toLowerCase() || "";

        return titleEn.includes(query) ||
            titleAr.includes(query) ||
            contentEn.includes(query) ||
            contentAr.includes(query) ||
            slug.includes(query);
    });

    // Determine if DnD is allowed
    // Allowed if not searching. Sort is now just an action, so we are always in "Manual" mode effectively.
    // If filtered, we can't DnD because the indices would be wrong relative to the full list.
    const isFiltered = searchQuery.length > 0;
    const canDrag = !isFiltered;

    return (
        <Card>
            <CardHeader className="flex flex-row items-center justify-between gap-4">
                <div className="flex items-center gap-4">
                    <CardTitle>Blog Posts</CardTitle>
                    {hasUnsavedChanges && canDrag && (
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
                <div className="flex items-center gap-2 flex-1 max-w-sm ms-auto me-4">
                    <Search className="w-4 h-4 text-muted-foreground" />
                    <Input
                        placeholder="Search posts..."
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        className="h-8"
                    />
                </div>
                <PostEditorDialog />
            </CardHeader>
            <CardContent>
                {filteredPosts.length === 0 ? (
                    <p className="text-muted-foreground text-center py-8">
                        {searchQuery ? "No posts match your search." : "No posts found."}
                    </p>
                ) : (
                    <div className="space-y-4">
                        {!canDrag ? (
                            // Use simple list when filtering
                            <div className="grid gap-4">
                                {filteredPosts.map((post) => (
                                    <div key={post._id} className="flex items-center justify-between p-4 border rounded-lg bg-card">
                                        <div className="flex items-center gap-4">
                                            {post.coverImage ? (
                                                <img src={post.coverImage} alt={post.title.en} className="w-16 h-10 rounded object-cover" />
                                            ) : (
                                                <div className="w-16 h-10 rounded bg-secondary flex items-center justify-center text-xs">No Img</div>
                                            )}
                                            <div>
                                                <h4 className="font-semibold flex items-center gap-2">
                                                    {post.title.en || post.title.ar || "Untitled"}
                                                    {post.isPinned && <Pin size={14} className="text-primary fill-primary" />}
                                                </h4>
                                                <div className="flex gap-2 text-xs text-muted-foreground">
                                                    <span>{new Date(post.createdAt).toLocaleDateString()}</span>
                                                    {post.published ? (
                                                        <Badge variant="default" className="text-[10px] h-4">Published</Badge>
                                                    ) : (
                                                        <Badge variant="secondary" className="text-[10px] h-4">Draft</Badge>
                                                    )}
                                                </div>
                                            </div>
                                        </div>
                                        <div className="flex gap-2">
                                            <Button
                                                variant="ghost"
                                                size="icon"
                                                className="h-8 w-8"
                                                onClick={(e) => handleTogglePin(post._id, post.isPinned, e)}
                                                title={post.isPinned ? "Unpin" : "Pin to top"}
                                            >
                                                {post.isPinned ? <PinOff size={16} /> : <Pin size={16} />}
                                            </Button>
                                            <PostEditorDialog post={post} trigger={
                                                <Button variant="outline" size="icon" className="h-8 w-8">
                                                    <Edit className="h-4 w-4" />
                                                </Button>
                                            } />
                                            <Button
                                                variant="destructive"
                                                size="icon"
                                                className="h-8 w-8"
                                                onClick={() => handleDelete(post._id)}
                                            >
                                                <Trash className="h-4 w-4" />
                                            </Button>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        ) : (
                            <DndContext
                                sensors={sensors}
                                collisionDetection={closestCenter}
                                onDragEnd={handleDragEnd}
                            >
                                <SortableContext
                                    items={filteredPosts.map(p => p._id)}
                                    strategy={verticalListSortingStrategy}
                                >
                                    {filteredPosts.map((post) => (
                                        <SortableItem key={post._id} id={post._id}>
                                            <div className="flex items-center justify-between w-full">
                                                <div className="flex items-center gap-4">
                                                    {post.coverImage ? (
                                                        <img src={post.coverImage} alt={post.title.en} className="w-16 h-10 rounded object-cover" />
                                                    ) : (
                                                        <div className="w-16 h-10 rounded bg-secondary flex items-center justify-center text-xs">No Img</div>
                                                    )}
                                                    <div>
                                                        <h4 className="font-semibold flex items-center gap-2">
                                                            {post.title.en || post.title.ar || "Untitled"}
                                                            {post.isPinned && <Pin size={14} className="text-primary fill-primary" />}
                                                        </h4>
                                                        <div className="flex gap-2 text-xs text-muted-foreground">
                                                            <span>{new Date(post.createdAt).toLocaleDateString()}</span>
                                                            {post.published ? (
                                                                <Badge variant="default" className="text-[10px] h-4">Published</Badge>
                                                            ) : (
                                                                <Badge variant="secondary" className="text-[10px] h-4">Draft</Badge>
                                                            )}
                                                        </div>
                                                    </div>
                                                </div>
                                                <div className="flex gap-2">
                                                    <Button
                                                        variant="ghost"
                                                        size="icon"
                                                        className="h-8 w-8"
                                                        onClick={(e) => handleTogglePin(post._id, post.isPinned, e)}
                                                        title={post.isPinned ? "Unpin" : "Pin to top"}
                                                    >
                                                        {post.isPinned ? <PinOff size={16} /> : <Pin size={16} />}
                                                    </Button>
                                                    <PostEditorDialog post={post} trigger={
                                                        <Button variant="outline" size="icon" className="h-8 w-8">
                                                            <Edit className="h-4 w-4" />
                                                        </Button>
                                                    } />
                                                    <Button
                                                        variant="destructive"
                                                        size="icon"
                                                        className="h-8 w-8"
                                                        onClick={() => handleDelete(post._id)}
                                                    >
                                                        <Trash className="h-4 w-4" />
                                                    </Button>
                                                </div>
                                            </div>
                                        </SortableItem>
                                    ))}
                                </SortableContext>
                            </DndContext>
                        )}
                    </div>
                )}
            </CardContent>
        </Card>
    );
}
