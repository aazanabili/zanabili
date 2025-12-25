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
import { Input } from "@/frontend/components/ui/input";
import { Label } from "@/frontend/components/ui/label";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/frontend/components/ui/tabs";
import { createPost, updatePost } from "@/backend/actions/blog";
import { ImageUpload } from "@/frontend/components/admin/shared/ImageUpload";
import { RichTextEditor } from "@/frontend/components/admin/shared/RichTextEditor";
import { ScrollArea } from "@/frontend/components/ui/scroll-area";
import { Checkbox } from "@/frontend/components/ui/checkbox";
import { marked } from "marked";
import matter from "gray-matter";

import { useRouter } from "next/navigation";

interface PostEditorDialogProps {
    post?: any; // If provided, edit mode
    trigger?: React.ReactNode;
}

export function PostEditorDialog({ post, trigger }: PostEditorDialogProps) {
    const router = useRouter();
    const [open, setOpen] = useState(false);
    const [loading, setLoading] = useState(false);
    const [activeTab, setActiveTab] = useState<'en' | 'ar' | 'de'>('en');
    const [importTargetLang, setImportTargetLang] = useState<'en' | 'ar' | 'de'>('en');

    // Initial state
    const [formData, setFormData] = useState({
        title: {
            en: post?.title?.en || "",
            ar: post?.title?.ar || "",
            de: post?.title?.de || ""
        },
        content: {
            en: post?.content?.en || "",
            ar: post?.content?.ar || "",
            de: post?.content?.de || ""
        },
        slug: post?.slug || "",
        coverImage: post?.coverImage || "",
        tags: post?.tags?.join(", ") || "",
        published: post?.published || false,
        imageFile: null as File | null
    });

    const handleTitleChange = (lang: 'en' | 'ar' | 'de', value: string) => {
        setFormData(prev => ({
            ...prev,
            title: { ...prev.title, [lang]: value }
        }));
    };

    const handleContentChange = (lang: 'en' | 'ar' | 'de', value: string) => {
        setFormData(prev => ({
            ...prev,
            content: { ...prev.content, [lang]: value }
        }));
    };

    const handleCommonChange = (field: string, value: any) => {
        setFormData(prev => ({ ...prev, [field]: value }));
    };

    const triggerImport = (lang: 'en' | 'ar' | 'de') => {
        setImportTargetLang(lang);
        document.getElementById('md-upload')?.click();
    };

    async function handleSubmit(e: React.FormEvent) {
        e.preventDefault();
        setLoading(true);

        // Upload image if selected
        const coverImageUrl = formData.coverImage;
        if (formData.imageFile) {
            // Need to implement upload logic if not handled by ImageUpload internally via props
            // Actually ImageUpload passes File back. We usually upload it in Server Action.
            // But createPost expects data. We can pass the file in FormData?
            // Since our createPost accepts "data: any", we need to handle file upload inside it
            // OR upload separately first.
            // The existing `saveUploadedFile` is likely used in `createSkill`.
            // Our `createPost` currently just takes `data` and puts it in DB.
            // We need to modify `createPost` to handle FormData if we want image upload there,
            // or we use a separate upload action. 
            // Given the existing patterns (e.g. `addSkill`), it handles FormData and uses `saveUploadedFile`.
            // BUT `createPost` I wrote behaves like a JSON API.
            // Let's modify `createPost` later to handle FormData or we handle upload here.
            // For now, let's assume `createPost` needs to be updated or we send JSON and handle image upload separately?
            // `addSkill` used FormData directly.
            // My `createPost` uses `data: any`.
            // I should probably switch `createPost` to use `FormData` or handle the file upload separately.

            // To stick to the pattern, let's update `createPost` in `src/actions/blog.ts` to handle file upload.
            // But for now, let's assume we pass the file object and handle it on server if we use FormData.
            // But here I'm constructing a JSON object.

            // Actually, `ImageUpload` component creates a file input.
            // If we want to use the existing `saveUploadedFile` logic, we should probably use FormData submission
            // or update `createPost` to accept FormData.

            // Let's construct a FormData object to send to the server action.
        }

        const submissionData = new FormData();
        submissionData.append("title[en]", formData.title.en);
        submissionData.append("title[ar]", formData.title.ar);
        submissionData.append("title[de]", formData.title.de);
        submissionData.append("content[en]", formData.content.en);
        submissionData.append("content[ar]", formData.content.ar);
        submissionData.append("content[de]", formData.content.de);
        submissionData.append("slug", formData.slug);
        submissionData.append("tags", formData.tags);
        submissionData.append("published", String(formData.published));
        if (formData.imageFile) {
            submissionData.append("coverImage", formData.imageFile);
        } else if (formData.coverImage) {
            submissionData.append("coverImage", formData.coverImage); // Keep existing URL
        }

        // Wait... `createPost` takes `data: any` and does `BlogPost.create(data)`.
        // Passing FormData object to `BlogPost.create` won't work directly if it expects JSON.
        // We need `createPost` to parse the FormData.

        // I will update `src/actions/blog.ts` to handle FormData in the next step.
        // For now, I'll structure the component to verify the UI.

        // Let's use the JSON object approach for now and assume I'll fix the backend to handle it,
        // OR I'll stick to JSON and just say "Image upload needs refactoring" if I don't fix it.
        // Better: I'll convert everything to FormData and update the Server Action to handle it properly.

        // Temporarily, just logging or passing as is?
        // Let's pass the FormData and I will update `createPost` to consume it.

        let result;
        if (post) {
            result = await updatePost(post._id, submissionData);
        } else {
            result = await createPost(submissionData);
        }

        setLoading(false);
        if (result?.success) {
            setOpen(false);
            router.refresh();
        } else {
            alert("Failed to save post");
        }
    }

    return (
        <Dialog open={open} onOpenChange={setOpen} modal={false}>
            <DialogTrigger asChild>
                {trigger || <Button>Add Post</Button>}
            </DialogTrigger>
            <DialogContent
                className="!w-screen !h-screen !max-w-none flex flex-col p-0 !rounded-none !border-0 bg-background"
                onInteractOutside={(e) => e.preventDefault()}
                onPointerDownOutside={(e) => e.preventDefault()}
                onFocusOutside={(e) => e.preventDefault()}
            >
                <DialogHeader className="px-6 py-4 border-b flex flex-row items-center justify-between">
                    <DialogTitle>{post ? "Edit Post" : "Add New Post"}</DialogTitle>
                    <div className="sr-only">Fill in the details for the blog post content and metadata.</div>
                    <div>
                        <input
                            type="file"
                            accept=".md"
                            className="hidden"
                            id="md-upload"
                            onChange={(e) => {
                                const file = e.target.files?.[0];
                                if (!file) return;
                                const reader = new FileReader();
                                reader.onload = async (event) => {
                                    const text = event.target?.result as string;
                                    try {
                                        const { data, content } = matter(text);

                                        // Standardize YouTube links to embeds
                                        const renderer = new marked.Renderer();
                                        renderer.link = ({ href, title, text }) => {
                                            const youtubeRegex = /^(https?:\/\/)?(www\.)?(youtube\.com|youtu\.be)\/.+$/;
                                            if (youtubeRegex.test(href)) {
                                                const videoId = href.split('v=')[1] || href.split('/').pop();
                                                if (videoId) {
                                                    // Clean video ID (remove query params if any)
                                                    const cleanId = videoId.split(/[?&]/)[0];
                                                    return `<div data-youtube-video><iframe src="https://www.youtube.com/embed/${cleanId}"></iframe></div>`;
                                                }
                                            }
                                            // Fallback to default link rendering
                                            return `<a href="${href}" title="${title || ''}">${text}</a>`;
                                        };

                                        const htmlContent = await marked.parse(content, { renderer });

                                        setFormData(prev => ({
                                            ...prev,
                                            title: {
                                                ...prev.title,
                                                [importTargetLang]: data.title || prev.title[importTargetLang]
                                            },
                                            content: {
                                                ...prev.content,
                                                [importTargetLang]: htmlContent || prev.content[importTargetLang]
                                            },
                                            tags: data.tags ? (Array.isArray(data.tags) ? data.tags.join(", ") : data.tags) : prev.tags,
                                            published: data.published !== undefined ? data.published : prev.published,
                                            coverImage: data.coverImage || prev.coverImage,
                                            slug: data.slug || prev.slug,
                                        }));
                                    } catch (err) {
                                        console.error(err);
                                        alert("Failed to parse markdown");
                                    }
                                };
                                reader.readAsText(file);
                                e.target.value = "";
                            }}
                        />
                    </div>
                </DialogHeader>

                <form onSubmit={handleSubmit} className="flex-1 flex flex-col overflow-hidden">
                    <ScrollArea className="flex-1 p-6">
                        <div className="space-y-6">
                            <Tabs value={activeTab} onValueChange={(val) => setActiveTab(val as any)}>
                                <TabsList className="grid w-full grid-cols-3 mb-4">
                                    <TabsTrigger value="en">English</TabsTrigger>
                                    <TabsTrigger value="ar">Arabic</TabsTrigger>
                                    <TabsTrigger value="de">German</TabsTrigger>
                                </TabsList>

                                {/* English */}
                                <TabsContent value="en" className="space-y-4">
                                    <div className="space-y-2">
                                        <div className="flex justify-between items-center">
                                            <Label>Title (EN)</Label>
                                            <Button
                                                type="button"
                                                variant="outline"
                                                size="sm"
                                                onClick={() => triggerImport('en')}
                                            >
                                                Import Markdown (EN)
                                            </Button>
                                        </div>
                                        <Input
                                            value={formData.title.en}
                                            onChange={(e) => handleTitleChange('en', e.target.value)}
                                            required
                                        />
                                    </div>
                                    <div className="space-y-2">
                                        <Label>Content (EN)</Label>
                                        <RichTextEditor
                                            content={formData.content.en}
                                            onChange={(val) => handleContentChange('en', val)}
                                            lang="en"
                                        />
                                    </div>
                                </TabsContent>

                                {/* Arabic */}
                                <TabsContent value="ar" className="space-y-4" dir="rtl">
                                    <div className="space-y-2">
                                        <div className="flex justify-between items-center">
                                            <Label>Title (AR)</Label>
                                            <Button
                                                type="button"
                                                variant="outline"
                                                size="sm"
                                                onClick={() => triggerImport('ar')}
                                            >
                                                Import Markdown (AR)
                                            </Button>
                                        </div>
                                        <Input
                                            value={formData.title.ar}
                                            onChange={(e) => handleTitleChange('ar', e.target.value)}
                                        />
                                    </div>
                                    <div className="space-y-2">
                                        <Label>Content (AR)</Label>
                                        <RichTextEditor
                                            content={formData.content.ar}
                                            onChange={(val) => handleContentChange('ar', val)}
                                            lang="ar"
                                        />
                                    </div>
                                </TabsContent>

                                {/* German */}
                                <TabsContent value="de" className="space-y-4">
                                    <div className="space-y-2">
                                        <div className="flex justify-between items-center">
                                            <Label>Title (DE)</Label>
                                            <Button
                                                type="button"
                                                variant="outline"
                                                size="sm"
                                                onClick={() => triggerImport('de')}
                                            >
                                                Import Markdown (DE)
                                            </Button>
                                        </div>
                                        <Input
                                            value={formData.title.de}
                                            onChange={(e) => handleTitleChange('de', e.target.value)}
                                        />
                                    </div>
                                    <div className="space-y-2">
                                        <Label>Content (DE)</Label>
                                        <RichTextEditor
                                            content={formData.content.de}
                                            onChange={(val) => handleContentChange('de', val)}
                                            lang="de"
                                        />
                                    </div>
                                </TabsContent>
                            </Tabs>

                            <div className="grid gap-6 pt-6 border-t md:grid-cols-2">
                                <div className="space-y-4">
                                    <div className="space-y-2">
                                        <Label>Slug (leave empty to auto-generate)</Label>
                                        <Input
                                            value={formData.slug}
                                            onChange={(e) => handleCommonChange('slug', e.target.value)}
                                            placeholder="my-blog-post"
                                        />
                                    </div>
                                    <div className="space-y-2">
                                        <Label>Tags (comma separated)</Label>
                                        <Input
                                            value={formData.tags}
                                            onChange={(e) => handleCommonChange('tags', e.target.value)}
                                            placeholder="tech, react, nextjs"
                                        />
                                    </div>
                                    <div className="flex items-center space-x-2 pt-4">
                                        <Checkbox
                                            id="published"
                                            checked={formData.published}
                                            onCheckedChange={(checked) => handleCommonChange('published', checked)}
                                        />
                                        <Label htmlFor="published">Published</Label>
                                    </div>
                                </div>
                                <div className="space-y-2">
                                    <Label>Cover Image</Label>
                                    <ImageUpload
                                        name="coverImage"
                                        onFileSelect={(file) => setFormData(prev => ({ ...prev, imageFile: file }))}
                                        defaultValue={formData.coverImage}
                                    />
                                </div>
                            </div>
                        </div>
                    </ScrollArea>
                    <div className="p-4 border-t flex justify-end gap-2 bg-background">
                        <Button variant="outline" type="button" onClick={() => setOpen(false)}>Cancel</Button>
                        <Button type="submit" disabled={loading}>
                            {loading ? "Saving..." : "Save Post"}
                        </Button>
                    </div>
                </form>
            </DialogContent>
        </Dialog>
    );
}
