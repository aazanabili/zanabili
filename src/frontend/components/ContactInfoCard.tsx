import { getSiteConfig } from "@/backend/actions/site-config";
import { getTranslations } from "next-intl/server";
import { Clock, MessageCircle, Phone } from "lucide-react";
import { Button } from "@/frontend/components/ui/button";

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

interface ContactInfoData {
    phone?: string;
    whatsapp?: string;
    businessHours?: Record<DayKey, DaySchedule>;
}

const DAY_ORDER: DayKey[] = [
    "monday",
    "tuesday",
    "wednesday",
    "thursday",
    "friday",
    "saturday",
    "sunday",
];

const DEFAULT_HOURS: Record<DayKey, DaySchedule> = {
    monday:    { open: "09:00", close: "16:00", closed: false },
    tuesday:   { open: "09:00", close: "16:00", closed: false },
    wednesday: { open: "09:00", close: "16:00", closed: false },
    thursday:  { open: "09:00", close: "16:00", closed: false },
    friday:    { open: "09:00", close: "13:00", closed: false },
    saturday:  { open: "10:00", close: "13:00", closed: false },
    sunday:    { open: "", close: "", closed: true },
};

const DEFAULT_PHONE    = "+49(0)1639730884";
const DEFAULT_WHATSAPP = "4916397308884";

function getTodayKey(): DayKey {
    const formatter = new Intl.DateTimeFormat("en-US", {
        timeZone: "Europe/Berlin",
        weekday: "long",
    });
    return formatter.format(new Date()).toLowerCase() as DayKey;
}

function isCurrentlyOpen(hours: Record<DayKey, DaySchedule>): boolean {
    const today = getTodayKey();
    const schedule = hours[today];
    if (!schedule || schedule.closed || !schedule.open || !schedule.close) return false;

    const berliner = new Intl.DateTimeFormat("en-GB", {
        timeZone: "Europe/Berlin",
        hour: "2-digit",
        minute: "2-digit",
        hour12: false,
    });
    const currentTime = berliner.format(new Date());
    return currentTime >= schedule.open && currentTime < schedule.close;
}

function buildWhatsAppUrl(raw: string): string {
    const cleaned = raw.replace(/\D/g, "");
    return `https://wa.me/${cleaned}`;
}

export async function ContactInfoCard() {
    const t = await getTranslations("ContactInfo");

    const config = await getSiteConfig("contact_info");
    const data: ContactInfoData = config?.content || {};

    const phone        = data.phone    || DEFAULT_PHONE;
    const whatsappRaw  = data.whatsapp || DEFAULT_WHATSAPP;
    const businessHours: Record<DayKey, DaySchedule> = {
        ...DEFAULT_HOURS,
        ...(data.businessHours || {}),
    };

    const openNow  = isCurrentlyOpen(businessHours);
    const todayKey = getTodayKey();
    const waUrl    = buildWhatsAppUrl(whatsappRaw);

    return (
        <div className="w-full rounded-[28px] border border-line bg-bg p-8">
            {/* ── Business hours ── */}
            <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-3">
                    <Clock className="size-5 shrink-0 text-accent" />
                    <span className="font-medium text-ink">{t("businessHours")}</span>
                </div>
                <span className="inline-flex items-center gap-2 text-xs font-medium text-ink-muted">
                    <span className={`size-2 rounded-full ${openNow ? "bg-emerald-500" : "bg-red-500"}`} />
                    {openNow ? t("openNow") : t("closedNow")}
                </span>
            </div>

            <div className="mt-6 space-y-2">
                {DAY_ORDER.map((day) => {
                    const schedule = businessHours[day];
                    const isToday = day === todayKey;
                    return (
                        <div
                            key={day}
                            className={`flex items-center justify-between gap-4 text-sm ${
                                isToday ? "font-medium text-ink" : "text-ink-muted"
                            }`}
                        >
                            <span className="capitalize">{t(`days.${day}`)}</span>
                            <span className="tabular-nums">
                                {schedule.closed ? t("closed") : `${schedule.open} – ${schedule.close}`}
                            </span>
                        </div>
                    );
                })}
            </div>

            {/* ── Phone / WhatsApp ── */}
            <div className="mt-8 border-t border-line pt-6">
                <a
                    href={waUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="group flex items-center gap-3 text-ink-muted transition-colors hover:text-accent"
                >
                    <Phone className="size-5 shrink-0" />
                    <span className="flex flex-col">
                        <span className="font-medium text-ink transition-colors group-hover:text-accent">
                            {phone}
                        </span>
                        <span className="text-xs">{t("chatOnWhatsApp")}</span>
                    </span>
                </a>
            </div>

            <Button asChild variant="outline" className="mt-6 w-full">
                <a href={waUrl} target="_blank" rel="noopener noreferrer">
                    <MessageCircle className="size-4" />
                    {t("chatOnWhatsApp")}
                </a>
            </Button>
        </div>
    );
}
