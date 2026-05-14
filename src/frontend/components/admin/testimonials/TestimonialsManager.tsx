"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/frontend/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/frontend/components/ui/card";
import {
    addTestimonial,
    updateTestimonial,
    deleteTestimonial,
    toggleTestimonialPublish,
    toggleTestimonialPin,
} from "@/backend/actions/testimonials";
import { Star, Plus, Pencil, Trash2, Eye, EyeOff, Pin } from "lucide-react";
import { DeleteConfirmDialog } from "@/frontend/components/admin/shared/DeleteConfirmDialog";

interface TestimonialsManagerProps {
    initialTestimonials: any[];
}

function StarInput({ value, onChange }: { value: number; onChange: (v: number) => void }) {
    return (
        <div className="flex gap-1">
            {[1, 2, 3, 4, 5].map((i) => (
                <button
                    key={i}
                    type="button"
                    onClick={() => onChange(i)}
                    className="focus:outline-none"
                >
                    <Star className={`w-5 h-5 ${i <= value ? "text-yellow-400 fill-yellow-400" : "text-muted-foreground"}`} />
                </button>
            ))}
        </div>
    );
}

const EMPTY_FORM = {
    clientName_en: "",
    clientTitle_en: "",
    content_en: "",
    rating: 5,
    projectName: "",
    isPublished: true,
};

export function TestimonialsManager({ initialTestimonials }: TestimonialsManagerProps) {
    const router = useRouter();
    const [testimonials, setTestimonials] = useState(initialTestimonials);
    const [showForm, setShowForm] = useState(false);
    const [editing, setEditing] = useState<any | null>(null);
    const [form, setForm] = useState(EMPTY_FORM);
    const [loading, setLoading] = useState(false);

    const openNew = () => {
        setEditing(null);
        setForm(EMPTY_FORM);
        setShowForm(true);
    };

    const openEdit = (t: any) => {
        setEditing(t);
        setForm({
            clientName_en: t.clientName?.en || "",
            clientTitle_en: t.clientTitle?.en || "",
            content_en: t.content?.en || "",
            rating: t.rating || 5,
            projectName: t.projectName || "",
            isPublished: t.isPublished ?? true,
        });
        setShowForm(true);
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setLoading(true);
        const data = {
            clientName: { en: form.clientName_en, ar: "", de: "" },
            clientTitle: { en: form.clientTitle_en, ar: "", de: "" },
            content: { en: form.content_en, ar: "", de: "" },
            rating: form.rating,
            projectName: form.projectName,
            isPublished: form.isPublished,
        };
        const result = editing
            ? await updateTestimonial(editing._id, data)
            : await addTestimonial(data);

        if (result.success) {
            setShowForm(false);
            router.refresh();
        } else {
            alert(result.error || "Failed");
        }
        setLoading(false);
    };

    const handleDelete = async (id: string) => {
        const result = await deleteTestimonial(id);
        if (result.success) {
            setTestimonials((prev) => prev.filter((t) => t._id !== id));
            router.refresh();
        }
    };

    const handleTogglePublish = async (id: string, current: boolean) => {
        setTestimonials((prev) => prev.map((t) => t._id === id ? { ...t, isPublished: !current } : t));
        await toggleTestimonialPublish(id, !current);
        router.refresh();
    };

    const handleTogglePin = async (id: string, current: boolean) => {
        setTestimonials((prev) => prev.map((t) => t._id === id ? { ...t, isPinned: !current } : t));
        await toggleTestimonialPin(id, !current);
        router.refresh();
    };

    return (
        <div className="space-y-6">
            <div className="flex justify-between items-center">
                <h2 className="text-xl font-bold">Testimonials ({testimonials.length})</h2>
                <Button onClick={openNew} className="gap-2">
                    <Plus className="w-4 h-4" /> Add Testimonial
                </Button>
            </div>

            {/* Form */}
            {showForm && (
                <Card className="border-primary/30">
                    <CardHeader>
                        <CardTitle>{editing ? "Edit Testimonial" : "New Testimonial"}</CardTitle>
                    </CardHeader>
                    <CardContent>
                        <form onSubmit={handleSubmit} className="space-y-4">
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                <div className="space-y-1">
                                    <label className="text-sm font-medium">Client Name (EN) *</label>
                                    <input
                                        className="w-full border border-border rounded-lg px-3 py-2 bg-background text-sm"
                                        value={form.clientName_en}
                                        onChange={(e) => setForm((f) => ({ ...f, clientName_en: e.target.value }))}
                                        required
                                        placeholder="Jane Doe"
                                    />
                                </div>
                                <div className="space-y-1">
                                    <label className="text-sm font-medium">Client Title (EN)</label>
                                    <input
                                        className="w-full border border-border rounded-lg px-3 py-2 bg-background text-sm"
                                        value={form.clientTitle_en}
                                        onChange={(e) => setForm((f) => ({ ...f, clientTitle_en: e.target.value }))}
                                        placeholder="CEO at Acme Corp"
                                    />
                                </div>
                            </div>
                            <div className="space-y-1">
                                <label className="text-sm font-medium">Testimonial (EN) *</label>
                                <textarea
                                    className="w-full border border-border rounded-lg px-3 py-2 bg-background text-sm min-h-[100px]"
                                    value={form.content_en}
                                    onChange={(e) => setForm((f) => ({ ...f, content_en: e.target.value }))}
                                    required
                                    placeholder="Working with Zanabili was a great experience..."
                                />
                                <p className="text-xs text-muted-foreground">Arabic & German will be auto-translated on save.</p>
                            </div>
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                <div className="space-y-1">
                                    <label className="text-sm font-medium">Rating</label>
                                    <StarInput value={form.rating} onChange={(v) => setForm((f) => ({ ...f, rating: v }))} />
                                </div>
                                <div className="space-y-1">
                                    <label className="text-sm font-medium">Project Name (optional)</label>
                                    <input
                                        className="w-full border border-border rounded-lg px-3 py-2 bg-background text-sm"
                                        value={form.projectName}
                                        onChange={(e) => setForm((f) => ({ ...f, projectName: e.target.value }))}
                                        placeholder="E-commerce Platform"
                                    />
                                </div>
                            </div>
                            <div className="flex items-center gap-2">
                                <input
                                    type="checkbox"
                                    id="isPublished"
                                    checked={form.isPublished}
                                    onChange={(e) => setForm((f) => ({ ...f, isPublished: e.target.checked }))}
                                    className="rounded"
                                />
                                <label htmlFor="isPublished" className="text-sm">Published (visible on site)</label>
                            </div>
                            <div className="flex gap-3">
                                <Button type="submit" disabled={loading}>
                                    {loading ? "Saving..." : editing ? "Update" : "Add"}
                                </Button>
                                <Button type="button" variant="outline" onClick={() => setShowForm(false)}>Cancel</Button>
                            </div>
                        </form>
                    </CardContent>
                </Card>
            )}

            {/* List */}
            {testimonials.length === 0 ? (
                <Card>
                    <CardContent className="py-12 text-center text-muted-foreground">
                        No testimonials yet. Add your first one!
                    </CardContent>
                </Card>
            ) : (
                <div className="grid gap-4">
                    {testimonials.map((t) => (
                        <Card key={t._id} className={`border-border/50 ${!t.isPublished ? "opacity-60" : ""}`}>
                            <CardContent className="p-4">
                                <div className="flex items-start justify-between gap-4">
                                    <div className="flex-1 min-w-0">
                                        <div className="flex items-center gap-2 mb-1 flex-wrap">
                                            <span className="font-semibold text-sm">{t.clientName?.en}</span>
                                            {t.clientTitle?.en && (
                                                <span className="text-xs text-muted-foreground">— {t.clientTitle.en}</span>
                                            )}
                                            {t.projectName && (
                                                <span className="text-xs px-2 py-0.5 rounded-full bg-primary/10 text-primary border border-primary/20">
                                                    {t.projectName}
                                                </span>
                                            )}
                                            <div className="flex gap-0.5">
                                                {[1, 2, 3, 4, 5].map((i) => (
                                                    <Star key={i} className={`w-3 h-3 ${i <= t.rating ? "text-yellow-400 fill-yellow-400" : "text-muted-foreground/30"}`} />
                                                ))}
                                            </div>
                                        </div>
                                        <p className="text-sm text-muted-foreground line-clamp-2">
                                            &ldquo;{t.content?.en}&rdquo;
                                        </p>
                                    </div>
                                    <div className="flex items-center gap-1.5 shrink-0">
                                        <Button
                                            size="icon"
                                            variant="ghost"
                                            title={t.isPinned ? "Unpin" : "Pin"}
                                            onClick={() => handleTogglePin(t._id, t.isPinned)}
                                        >
                                            <Pin className={`w-4 h-4 ${t.isPinned ? "text-primary" : ""}`} />
                                        </Button>
                                        <Button
                                            size="icon"
                                            variant="ghost"
                                            title={t.isPublished ? "Unpublish" : "Publish"}
                                            onClick={() => handleTogglePublish(t._id, t.isPublished)}
                                        >
                                            {t.isPublished ? <Eye className="w-4 h-4" /> : <EyeOff className="w-4 h-4 text-muted-foreground" />}
                                        </Button>
                                        <Button size="icon" variant="ghost" onClick={() => openEdit(t)}>
                                            <Pencil className="w-4 h-4" />
                                        </Button>
                                        <DeleteConfirmDialog
                                            onConfirm={() => handleDelete(t._id)}
                                            title="Delete Testimonial"
                                            description="This testimonial will be permanently deleted."
                                            trigger={
                                                <Button
                                                    size="icon"
                                                    variant="ghost"
                                                    className="text-destructive hover:text-destructive"
                                                >
                                                    <Trash2 className="w-4 h-4" />
                                                </Button>
                                            }
                                        />
                                    </div>
                                </div>
                            </CardContent>
                        </Card>
                    ))}
                </div>
            )}
        </div>
    );
}
