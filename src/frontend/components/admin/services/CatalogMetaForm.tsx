"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/frontend/components/ui/button";
import { Textarea } from "@/frontend/components/ui/textarea";
import { Card, CardContent, CardHeader, CardTitle } from "@/frontend/components/ui/card";
import { saveCatalogMeta } from "@/backend/actions/service-catalog";
import { Save, Loader2 } from "lucide-react";

interface Props {
    initialMeta: {
        general_note?: { en: string; ar: string; de: string };
        terms?: { en: string; ar: string; de: string };
    };
}

const EMPTY_LOC = () => ({ en: "", ar: "", de: "" });

export function CatalogMetaForm({ initialMeta }: Props) {
    const router = useRouter();
    const [generalNote, setGeneralNote] = useState(
        initialMeta?.general_note || EMPTY_LOC()
    );
    const [terms, setTerms] = useState(
        initialMeta?.terms || EMPTY_LOC()
    );
    const [saving, setSaving] = useState(false);
    const [msg, setMsg] = useState("");

    const handleSave = async () => {
        setSaving(true);
        setMsg("");
        try {
            const result = await saveCatalogMeta({ general_note: generalNote, terms });
            if (result.success) {
                setMsg("✅ Saved!");
                router.refresh();
            } else {
                setMsg(`❌ ${result.error}`);
            }
        } catch (e: any) {
            setMsg(`❌ ${e.message}`);
        } finally {
            setSaving(false);
            setTimeout(() => setMsg(""), 4000);
        }
    };

    return (
        <Card className="md:col-span-2">
            <CardHeader className="flex flex-row items-center justify-between flex-wrap gap-3">
                <CardTitle>Services — General Note & T&amp;C</CardTitle>
                <div className="flex items-center gap-3">
                    {msg && <span className="text-sm">{msg}</span>}
                    <Button onClick={handleSave} disabled={saving} size="sm">
                        {saving ? <Loader2 className="h-4 w-4 animate-spin me-2" /> : <Save className="h-4 w-4 me-2" />}
                        Save
                    </Button>
                </div>
            </CardHeader>
            <CardContent className="space-y-6">
                {/* General note (Kleinunternehmer) */}
                <div>
                    <p className="text-sm font-medium mb-3">
                        General Note <span className="text-xs text-muted-foreground">(e.g. tax notice — plain text)</span>
                    </p>
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                        {(["en", "ar", "de"] as const).map(lang => (
                            <div key={lang}>
                                <label className="text-xs uppercase text-muted-foreground mb-1 block">{lang}</label>
                                <Textarea
                                    value={generalNote[lang]}
                                    onChange={e => setGeneralNote(prev => ({ ...prev, [lang]: e.target.value }))}
                                    placeholder={`General note (${lang})`}
                                    rows={3}
                                    dir={lang === "ar" ? "rtl" : "ltr"}
                                />
                            </div>
                        ))}
                    </div>
                </div>

                {/* Terms & Conditions */}
                <div>
                    <p className="text-sm font-medium mb-3">
                        Terms & Conditions <span className="text-xs text-muted-foreground">(plain text, HTML supported)</span>
                    </p>
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                        {(["en", "ar", "de"] as const).map(lang => (
                            <div key={lang}>
                                <label className="text-xs uppercase text-muted-foreground mb-1 block">{lang}</label>
                                <Textarea
                                    value={terms[lang]}
                                    onChange={e => setTerms(prev => ({ ...prev, [lang]: e.target.value }))}
                                    placeholder={`Terms & Conditions (${lang})`}
                                    rows={8}
                                    dir={lang === "ar" ? "rtl" : "ltr"}
                                />
                            </div>
                        ))}
                    </div>
                </div>
            </CardContent>
        </Card>
    );
}
