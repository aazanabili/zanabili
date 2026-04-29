"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/frontend/components/ui/button";
import { Input } from "@/frontend/components/ui/input";
import { Textarea } from "@/frontend/components/ui/textarea";
import { Card, CardContent, CardHeader, CardTitle } from "@/frontend/components/ui/card";
import { DeleteConfirmDialog } from "@/frontend/components/admin/shared/DeleteConfirmDialog";
import { saveServiceCatalog } from "@/backend/actions/service-catalog";
import { Plus, Trash2, ChevronDown, ChevronUp, GripVertical, Save, Loader2 } from "lucide-react";

interface ServiceItem {
    id: string;
    name: { en: string; ar: string; de: string };
    details: { en: string; ar: string; de: string };
    price: string;
}

interface ServiceCategory {
    id: string;
    icon: string;
    order: number;
    title: { en: string; ar: string; de: string };
    description: { en: string; ar: string; de: string };
    items: ServiceItem[];
}

interface Props {
    initialCategories: ServiceCategory[];
}

const EMPTY_LOC = () => ({ en: "", ar: "", de: "" });

export function ServiceCatalogManager({ initialCategories }: Props) {
    const router = useRouter();
    const [categories, setCategories] = useState<ServiceCategory[]>(
        initialCategories || []
    );
    const [expanded, setExpanded] = useState<string[]>([]);
    const [saving, setSaving] = useState(false);
    const [saveMsg, setSaveMsg] = useState("");

    // ── Categories ─────────────────────────────────────────────────────────

    const addCategory = () => {
        const newCat: ServiceCategory = {
            id: crypto.randomUUID(),
            icon: "💼",
            order: categories.length,
            title: EMPTY_LOC(),
            description: EMPTY_LOC(),
            items: [],
        };
        setCategories(prev => [...prev, newCat]);
        setExpanded(prev => [...prev, newCat.id]);
    };

    const removeCategory = (id: string) => {
        setCategories(prev => prev.filter(c => c.id !== id));
        setExpanded(prev => prev.filter(e => e !== id));
    };

    const updateCategory = (id: string, field: string, value: any) => {
        setCategories(prev =>
            prev.map(c => c.id === id ? { ...c, [field]: value } : c)
        );
    };

    const updateCategoryLoc = (id: string, field: "title" | "description", lang: "en" | "ar" | "de", value: string) => {
        setCategories(prev =>
            prev.map(c => c.id === id ? { ...c, [field]: { ...c[field], [lang]: value } } : c)
        );
    };

    const toggleExpand = (id: string) => {
        setExpanded(prev =>
            prev.includes(id) ? prev.filter(e => e !== id) : [...prev, id]
        );
    };

    // ── Items ───────────────────────────────────────────────────────────────

    const addItem = (catId: string) => {
        const newItem: ServiceItem = {
            id: crypto.randomUUID(),
            name: EMPTY_LOC(),
            details: EMPTY_LOC(),
            price: "",
        };
        setCategories(prev =>
            prev.map(c => c.id === catId ? { ...c, items: [...c.items, newItem] } : c)
        );
    };

    const removeItem = (catId: string, itemId: string) => {
        setCategories(prev =>
            prev.map(c =>
                c.id === catId ? { ...c, items: c.items.filter(i => i.id !== itemId) } : c
            )
        );
    };

    const updateItemLoc = (catId: string, itemId: string, field: "name" | "details", lang: "en" | "ar" | "de", value: string) => {
        setCategories(prev =>
            prev.map(c =>
                c.id === catId
                    ? {
                        ...c, items: c.items.map(i =>
                            i.id === itemId ? { ...i, [field]: { ...i[field], [lang]: value } } : i
                        )
                    }
                    : c
            )
        );
    };

    const updateItemPrice = (catId: string, itemId: string, value: string) => {
        setCategories(prev =>
            prev.map(c =>
                c.id === catId
                    ? { ...c, items: c.items.map(i => i.id === itemId ? { ...i, price: value } : i) }
                    : c
            )
        );
    };

    // ── Save ────────────────────────────────────────────────────────────────

    const handleSave = async () => {
        setSaving(true);
        setSaveMsg("");
        try {
            const result = await saveServiceCatalog(categories);
            if (result.success) {
                setSaveMsg("✅ Saved! Auto-translating in background…");
                router.refresh();
            } else {
                setSaveMsg(`❌ Error: ${result.error}`);
            }
        } catch (e: any) {
            setSaveMsg(`❌ ${e.message}`);
        } finally {
            setSaving(false);
            setTimeout(() => setSaveMsg(""), 5000);
        }
    };

    // ── Render ──────────────────────────────────────────────────────────────

    return (
        <Card>
            <CardHeader className="flex flex-row items-center justify-between flex-wrap gap-4">
                <CardTitle>Services Catalog</CardTitle>
                <div className="flex gap-3 items-center flex-wrap">
                    {saveMsg && <span className="text-sm">{saveMsg}</span>}
                    <Button variant="outline" onClick={addCategory}>
                        <Plus className="h-4 w-4 me-2" /> Add Category
                    </Button>
                    <Button onClick={handleSave} disabled={saving}>
                        {saving ? <Loader2 className="h-4 w-4 animate-spin me-2" /> : <Save className="h-4 w-4 me-2" />}
                        Save All
                    </Button>
                </div>
            </CardHeader>
            <CardContent className="space-y-4">
                {categories.length === 0 && (
                    <p className="text-muted-foreground text-center py-8">
                        No categories yet. Click &quot;Add Category&quot; to begin.
                    </p>
                )}

                {categories.map((cat, idx) => {
                    const isOpen = expanded.includes(cat.id);
                    return (
                        <div
                            key={cat.id}
                            className="border border-border/50 rounded-xl overflow-hidden"
                        >
                            {/* Category header row */}
                            <div className="flex items-center gap-3 px-4 py-3 bg-muted/30">
                                <GripVertical className="h-4 w-4 text-muted-foreground shrink-0" />
                                <Input
                                    value={cat.icon}
                                    onChange={e => updateCategory(cat.id, "icon", e.target.value)}
                                    className="w-14 text-center text-xl border-0 bg-transparent p-0 focus-visible:ring-0"
                                    placeholder="💼"
                                />
                                <span className="font-semibold flex-1 truncate">
                                    {cat.title.en || `Category ${idx + 1}`}
                                </span>
                                <Input
                                    type="number"
                                    value={cat.order}
                                    onChange={e => updateCategory(cat.id, "order", Number(e.target.value))}
                                    className="w-16 text-center"
                                    title="Order"
                                />
                                <Button variant="ghost" size="icon" onClick={() => toggleExpand(cat.id)}>
                                    {isOpen ? <ChevronUp className="h-4 w-4" /> : <ChevronDown className="h-4 w-4" />}
                                </Button>
                                <DeleteConfirmDialog
                                    onConfirm={() => removeCategory(cat.id)}
                                    trigger={
                                        <Button variant="ghost" size="icon" className="text-destructive hover:text-destructive">
                                            <Trash2 className="h-4 w-4" />
                                        </Button>
                                    }
                                />
                            </div>

                            {/* Expanded body */}
                            {isOpen && (
                                <div className="p-5 space-y-6">
                                    {/* Title */}
                                    <div>
                                        <p className="text-sm font-medium mb-2 text-muted-foreground">Category Title</p>
                                        <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                                            {(["en", "ar", "de"] as const).map(lang => (
                                                <div key={lang}>
                                                    <label className="text-xs text-muted-foreground uppercase mb-1 block">{lang}</label>
                                                    <Input
                                                        value={cat.title[lang]}
                                                        onChange={e => updateCategoryLoc(cat.id, "title", lang, e.target.value)}
                                                        placeholder={`Title (${lang})`}
                                                        dir={lang === "ar" ? "rtl" : "ltr"}
                                                    />
                                                </div>
                                            ))}
                                        </div>
                                    </div>

                                    {/* Description */}
                                    <div>
                                        <p className="text-sm font-medium mb-2 text-muted-foreground">Description</p>
                                        <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                                            {(["en", "ar", "de"] as const).map(lang => (
                                                <div key={lang}>
                                                    <label className="text-xs text-muted-foreground uppercase mb-1 block">{lang}</label>
                                                    <Textarea
                                                        value={cat.description[lang]}
                                                        onChange={e => updateCategoryLoc(cat.id, "description", lang, e.target.value)}
                                                        placeholder={`Description (${lang})`}
                                                        rows={2}
                                                        dir={lang === "ar" ? "rtl" : "ltr"}
                                                    />
                                                </div>
                                            ))}
                                        </div>
                                    </div>

                                    {/* Items */}
                                    <div>
                                        <div className="flex items-center justify-between mb-3">
                                            <p className="text-sm font-medium text-muted-foreground">
                                                Service Items ({cat.items.length})
                                            </p>
                                            <Button size="sm" variant="outline" onClick={() => addItem(cat.id)}>
                                                <Plus className="h-3 w-3 me-1" /> Add Item
                                            </Button>
                                        </div>

                                        <div className="space-y-4">
                                            {cat.items.map((item, iIdx) => (
                                                <div
                                                    key={item.id}
                                                    className="border border-border/30 rounded-lg p-4 bg-card/30 space-y-3"
                                                >
                                                    <div className="flex items-center justify-between">
                                                        <span className="text-xs font-medium text-muted-foreground">
                                                            Item {iIdx + 1}
                                                        </span>
                                                        <DeleteConfirmDialog
                                                            onConfirm={() => removeItem(cat.id, item.id)}
                                                            trigger={
                                                                <Button variant="ghost" size="icon" className="h-7 w-7 text-destructive hover:text-destructive">
                                                                    <Trash2 className="h-3 w-3" />
                                                                </Button>
                                                            }
                                                        />
                                                    </div>

                                                    {/* Name */}
                                                    <div>
                                                        <p className="text-xs text-muted-foreground mb-1">Name</p>
                                                        <div className="grid grid-cols-1 md:grid-cols-3 gap-2">
                                                            {(["en", "ar", "de"] as const).map(lang => (
                                                                <Input
                                                                    key={lang}
                                                                    value={item.name[lang]}
                                                                    onChange={e => updateItemLoc(cat.id, item.id, "name", lang, e.target.value)}
                                                                    placeholder={`Name (${lang})`}
                                                                    dir={lang === "ar" ? "rtl" : "ltr"}
                                                                />
                                                            ))}
                                                        </div>
                                                    </div>

                                                    {/* Details */}
                                                    <div>
                                                        <p className="text-xs text-muted-foreground mb-1">Details</p>
                                                        <div className="grid grid-cols-1 md:grid-cols-3 gap-2">
                                                            {(["en", "ar", "de"] as const).map(lang => (
                                                                <Textarea
                                                                    key={lang}
                                                                    value={item.details[lang]}
                                                                    onChange={e => updateItemLoc(cat.id, item.id, "details", lang, e.target.value)}
                                                                    placeholder={`Details (${lang})`}
                                                                    rows={2}
                                                                    dir={lang === "ar" ? "rtl" : "ltr"}
                                                                />
                                                            ))}
                                                        </div>
                                                    </div>

                                                    {/* Price */}
                                                    <div>
                                                        <p className="text-xs text-muted-foreground mb-1">Price</p>
                                                        <Input
                                                            value={item.price}
                                                            onChange={e => updateItemPrice(cat.id, item.id, e.target.value)}
                                                            placeholder="e.g. 400€ - 700€"
                                                            className="max-w-xs"
                                                        />
                                                    </div>
                                                </div>
                                            ))}

                                            {cat.items.length === 0 && (
                                                <p className="text-xs text-muted-foreground text-center py-4">
                                                    No items yet. Click &quot;Add Item&quot; above.
                                                </p>
                                            )}
                                        </div>
                                    </div>
                                </div>
                            )}
                        </div>
                    );
                })}
            </CardContent>
        </Card>
    );
}
