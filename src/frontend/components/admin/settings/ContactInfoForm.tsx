"use client";

import { useState, useEffect } from "react";
import { Button } from "@/frontend/components/ui/button";
import { Input } from "@/frontend/components/ui/input";
import { Label } from "@/frontend/components/ui/label";
import { Checkbox } from "@/frontend/components/ui/checkbox";
import { Card, CardContent, CardHeader, CardTitle } from "@/frontend/components/ui/card";
import { updateSiteConfig, getSiteConfig } from "@/backend/actions/site-config";
import { Phone, MessageCircle, Clock } from "lucide-react";

type DayKey =
    | "monday"
    | "tuesday"
    | "wednesday"
    | "thursday"
    | "friday"
    | "saturday"
    | "sunday";

interface DaySchedule {
    open: string;
    close: string;
    closed: boolean;
}

type BusinessHours = Record<DayKey, DaySchedule>;

interface ContactInfoContent {
    phone: string;
    whatsapp: string;
    businessHours: BusinessHours;
}

const DAY_LABELS: Record<DayKey, string> = {
    monday:    "Monday / الاثنين / Montag",
    tuesday:   "Tuesday / الثلاثاء / Dienstag",
    wednesday: "Wednesday / الأربعاء / Mittwoch",
    thursday:  "Thursday / الخميس / Donnerstag",
    friday:    "Friday / الجمعة / Freitag",
    saturday:  "Saturday / السبت / Samstag",
    sunday:    "Sunday / الأحد / Sonntag",
};

const DAY_ORDER: DayKey[] = [
    "monday",
    "tuesday",
    "wednesday",
    "thursday",
    "friday",
    "saturday",
    "sunday",
];

const DEFAULT_CONTENT: ContactInfoContent = {
    phone: "+49(0)1639730884",
    whatsapp: "4916397308884",
    businessHours: {
        monday:    { open: "09:00", close: "16:00", closed: false },
        tuesday:   { open: "09:00", close: "16:00", closed: false },
        wednesday: { open: "09:00", close: "16:00", closed: false },
        thursday:  { open: "09:00", close: "16:00", closed: false },
        friday:    { open: "09:00", close: "13:00", closed: false },
        saturday:  { open: "10:00", close: "13:00", closed: false },
        sunday:    { open: "", close: "", closed: true },
    },
};

export function ContactInfoForm() {
    const [loading, setLoading] = useState(false);
    const [content, setContent] = useState<ContactInfoContent>(DEFAULT_CONTENT);
    const [status, setStatus] = useState<{ type: "success" | "error"; msg: string } | null>(null);

    useEffect(() => {
        getSiteConfig("contact_info").then((config) => {
            if (config?.content) {
                setContent((prev) => ({
                    ...prev,
                    ...config.content,
                    businessHours: {
                        ...prev.businessHours,
                        ...(config.content.businessHours || {}),
                    },
                }));
            }
        });
    }, []);

    const handleDayChange = (day: DayKey, field: keyof DaySchedule, value: string | boolean) => {
        setContent((prev) => ({
            ...prev,
            businessHours: {
                ...prev.businessHours,
                [day]: {
                    ...prev.businessHours[day],
                    [field]: value,
                },
            },
        }));
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setLoading(true);
        setStatus(null);

        // Basic phone validation
        const phoneRegex = /^[\+\d\(\)\s\-]{7,20}$/;
        if (!phoneRegex.test(content.phone)) {
            setStatus({ type: "error", msg: "Invalid phone number format." });
            setLoading(false);
            return;
        }
        // WhatsApp: digits only (international format)
        const waClean = content.whatsapp.replace(/\D/g, "");
        if (waClean.length < 7 || waClean.length > 15) {
            setStatus({ type: "error", msg: "WhatsApp number must be international digits only (e.g. 4916397308884)." });
            setLoading(false);
            return;
        }

        try {
            const payload = { ...content, whatsapp: waClean };
            const result = await updateSiteConfig("contact_info", payload);
            if (result.success) {
                setStatus({ type: "success", msg: "Contact info saved successfully!" });
                // Sync back with saved data
                if (result.config?.content) {
                    setContent((prev) => ({
                        ...prev,
                        ...result.config.content,
                        businessHours: {
                            ...prev.businessHours,
                            ...(result.config.content.businessHours || {}),
                        },
                    }));
                }
            } else {
                setStatus({ type: "error", msg: "Failed to save contact info." });
            }
        } catch (err) {
            console.error(err);
            setStatus({ type: "error", msg: "An error occurred." });
        } finally {
            setLoading(false);
        }
    };

    return (
        <Card className="md:col-span-2">
            <CardHeader>
                <CardTitle className="flex items-center gap-2">
                    <Clock className="h-4 w-4 text-primary" />
                    Contact Info &amp; Business Hours
                </CardTitle>
            </CardHeader>
            <CardContent>
                <form onSubmit={handleSubmit} className="space-y-6">
                    {/* Status */}
                    {status && (
                        <div
                            className={`p-3 rounded-md text-sm ${
                                status.type === "success"
                                    ? "bg-green-500/10 text-green-500"
                                    : "bg-red-500/10 text-red-500"
                            }`}
                        >
                            {status.msg}
                        </div>
                    )}

                    {/* Phone & WhatsApp */}
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div className="space-y-2">
                            <Label htmlFor="phone" className="flex items-center gap-1">
                                <Phone className="h-3.5 w-3.5" /> Phone Number
                            </Label>
                            <Input
                                id="phone"
                                type="tel"
                                placeholder="+49(0)1639730884"
                                value={content.phone}
                                onChange={(e) =>
                                    setContent((p) => ({ ...p, phone: e.target.value }))
                                }
                            />
                            <p className="text-xs text-muted-foreground">
                                Displayed with tel: link. E.g. +49(0)1639730884
                            </p>
                        </div>
                        <div className="space-y-2">
                            <Label htmlFor="whatsapp" className="flex items-center gap-1">
                                <MessageCircle className="h-3.5 w-3.5 text-[#25D366]" /> WhatsApp Number
                            </Label>
                            <Input
                                id="whatsapp"
                                type="text"
                                placeholder="4916397308884"
                                value={content.whatsapp}
                                onChange={(e) =>
                                    setContent((p) => ({ ...p, whatsapp: e.target.value }))
                                }
                            />
                            <p className="text-xs text-muted-foreground">
                                International format, digits only. E.g. 4916397308884
                            </p>
                        </div>
                    </div>

                    {/* Business Hours */}
                    <div>
                        <Label className="text-base font-semibold mb-3 block">Business Hours</Label>
                        <div className="space-y-2">
                            {DAY_ORDER.map((day) => {
                                const schedule = content.businessHours[day];
                                return (
                                    <div
                                        key={day}
                                        className="flex flex-wrap items-center gap-3 p-3 rounded-lg border border-border/50 bg-muted/20"
                                    >
                                        {/* Day name */}
                                        <span className="w-56 text-sm font-medium shrink-0">
                                            {DAY_LABELS[day]}
                                        </span>

                                        {/* Closed toggle */}
                                        <div className="flex items-center gap-2 shrink-0">
                                            <Checkbox
                                                id={`closed-${day}`}
                                                checked={schedule.closed}
                                                onCheckedChange={(v) =>
                                                    handleDayChange(day, "closed", Boolean(v))
                                                }
                                            />
                                            <Label
                                                htmlFor={`closed-${day}`}
                                                className={`text-xs cursor-pointer ${
                                                    schedule.closed
                                                        ? "text-red-500"
                                                        : "text-muted-foreground"
                                                }`}
                                            >
                                                Closed
                                            </Label>
                                        </div>

                                        {/* Time inputs */}
                                        {!schedule.closed && (
                                            <div className="flex items-center gap-2 flex-1 min-w-[180px]">
                                                <Input
                                                    type="time"
                                                    value={schedule.open}
                                                    onChange={(e) =>
                                                        handleDayChange(day, "open", e.target.value)
                                                    }
                                                    className="w-32 text-sm"
                                                    aria-label={`${day} open time`}
                                                />
                                                <span className="text-muted-foreground text-sm">–</span>
                                                <Input
                                                    type="time"
                                                    value={schedule.close}
                                                    onChange={(e) =>
                                                        handleDayChange(day, "close", e.target.value)
                                                    }
                                                    className="w-32 text-sm"
                                                    aria-label={`${day} close time`}
                                                />
                                            </div>
                                        )}
                                    </div>
                                );
                            })}
                        </div>
                    </div>

                    <Button type="submit" disabled={loading} className="w-full md:w-auto">
                        {loading ? "Saving..." : "Save Contact Info"}
                    </Button>
                </form>
            </CardContent>
        </Card>
    );
}
