import { getSiteConfig } from "@/backend/actions/site-config";
import { getTranslations, getLocale } from "next-intl/server";
import { Phone, Clock, MessageCircle } from "lucide-react";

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
    const locale = await getLocale();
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
    const isRtl    = locale === "ar";

    return (
        <div
            className="w-full max-w-md mx-auto rounded-2xl border border-border/50 bg-card shadow-lg shadow-primary/5 overflow-hidden"
            dir={isRtl ? "rtl" : "ltr"}
        >
            {/* ── Header ── */}
            <div className="flex items-center justify-between px-5 py-4 border-b border-border/40">
                <div className="flex items-center gap-2 text-foreground">
                    <Clock className="h-4 w-4 text-primary shrink-0" />
                    <span className="font-semibold text-sm">{t("businessHours")}</span>
                </div>
                <span
                    className={`inline-flex items-center gap-1.5 text-[11px] font-semibold px-2.5 py-1 rounded-full ring-1 ${
                        openNow
                            ? "bg-green-500/12 text-green-400 ring-green-500/30"
                            : "bg-red-500/12 text-red-400 ring-red-500/30"
                    }`}
                >
                    <span className={`w-1.5 h-1.5 rounded-full animate-pulse ${openNow ? "bg-green-400" : "bg-red-400"}`} />
                    {openNow ? t("openNow") : t("closedNow")}
                </span>
            </div>

            {/* ── Hours table ── */}
            <div className="px-5 py-3 space-y-0.5">
                {DAY_ORDER.map((day) => {
                    const s       = businessHours[day];
                    const isToday = day === todayKey;
                    return (
                        <div
                            key={day}
                            className={`flex items-center justify-between rounded-lg px-2.5 py-1.5 text-sm transition-colors ${
                                isToday
                                    ? "bg-primary/10 text-foreground font-semibold"
                                    : "text-muted-foreground"
                            }`}
                        >
                            <span className="capitalize">{t(`days.${day}`)}</span>
                            <span className={isToday ? "text-primary" : ""}>
                                {s.closed
                                    ? t("closed")
                                    : `${s.open} – ${s.close}`}
                            </span>
                        </div>
                    );
                })}
            </div>

            {/* ── Divider ── */}
            <div className="mx-5 border-t border-border/40" />

            {/* ── Phone → opens WhatsApp ── */}
            <div className="px-5 py-4">
                <p className="text-[11px] text-muted-foreground mb-1.5 uppercase tracking-wider font-medium">
                    {t("phone")} · {t("whatsapp")}
                </p>
                <a
                    href={waUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="group flex items-center gap-3 hover:text-[#25D366] transition-colors"
                    aria-label={`${t("chatOnWhatsApp")} – ${phone}`}
                >
                    {/* Icon stack: phone + tiny wa badge */}
                    <span className="relative shrink-0">
                        <span className="flex items-center justify-center w-10 h-10 rounded-full bg-[#25D366]/12 ring-1 ring-[#25D366]/30 group-hover:bg-[#25D366]/20 transition-colors">
                            <Phone className="h-4 w-4 text-[#25D366]" />
                        </span>
                        {/* tiny whatsapp dot */}
                        <span className="absolute -bottom-0.5 -right-0.5 w-4 h-4 rounded-full bg-[#25D366] flex items-center justify-center ring-2 ring-card">
                            <MessageCircle className="h-2.5 w-2.5 text-white" />
                        </span>
                    </span>

                    <span>
                        <span className="block font-semibold tracking-wide text-base leading-tight">
                            {phone}
                        </span>
                        <span className="text-xs text-muted-foreground group-hover:text-[#25D366] transition-colors">
                            {t("chatOnWhatsApp")}
                        </span>
                    </span>
                </a>
            </div>

            {/* ── WhatsApp CTA button ── */}
            <div className="px-5 pb-5">
                <a
                    href={waUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center justify-center gap-2 w-full rounded-xl bg-[#25D366] hover:bg-[#20bd5a] active:scale-[0.98] transition-all duration-150 text-white font-semibold py-3 text-sm shadow-md shadow-[#25D366]/20"
                >
                    <MessageCircle className="h-4 w-4" />
                    {t("chatOnWhatsApp")}
                </a>
            </div>
        </div>
    );
}
