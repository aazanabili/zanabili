import { getTranslations } from "next-intl/server";
import { NavbarContainer } from "@/frontend/components/NavbarContainer";
import { Footer } from "@/frontend/components/Footer";
import { CatalogSection } from "@/frontend/components/services/CatalogSection";
import { TermsAccordion } from "@/frontend/components/services/TermsAccordion";
import { getServiceCatalog, getCatalogMeta } from "@/backend/actions/service-catalog";
import { getServices } from "@/backend/actions/services";
import { sanitize } from "@/frontend/lib/sanitize";
import { Info } from "lucide-react";
import type { Metadata } from "next";
import { IconMap } from "@/frontend/constants/icons";
import { Code } from "lucide-react";

// ── helpers ─────────────────────────────────────────────────────────────────
function loc(field: any, locale: string, fallback = ""): string {
    if (!field) return fallback;
    if (typeof field === "string") return field || fallback;
    return field[locale] || field["en"] || fallback;
}

// ── metadata ─────────────────────────────────────────────────────────────────
export async function generateMetadata({
    params,
}: {
    params: Promise<{ locale: string }>;
}): Promise<Metadata> {
    const { locale } = await params;
    const t = await getTranslations({ locale, namespace: "ServicesPage" });
    return {
        title: t("title"),
        description: t("subtitle"),
        alternates: {
            canonical: `/${locale}/services`,
            languages: { en: "/en/services", ar: "/ar/services", de: "/de/services" },
        },
    };
}

// ── page ─────────────────────────────────────────────────────────────────────
export default async function ServicesPage({
    params,
}: {
    params: Promise<{ locale: string }>;
}) {
    const { locale } = await params;
    const t = await getTranslations({ locale, namespace: "ServicesPage" });
    const isRtl = locale === "ar";

    // Fetch both sources in parallel
    const [catalog, meta, legacyServices] = await Promise.all([
        getServiceCatalog(),
        getCatalogMeta(),
        getServices(),
    ]);

    const categories: any[] = (catalog?.categories || []).sort(
        (a: any, b: any) => (a.order ?? 0) - (b.order ?? 0)
    );

    const generalNote = loc(meta?.general_note, locale);
    const termsContent = loc(meta?.terms, locale);

    // Legacy services (from old Services admin tab) — shown as cards
    const legacyCards: any[] = (legacyServices || []).map((s: any) => ({
        id: s._id?.toString() || Math.random().toString(),
        icon: s.icon || "Code",
        title: loc(s.title, locale),
        description: loc(s.description, locale),
    }));

    const hasAnything = categories.length > 0 || legacyCards.length > 0;

    return (
        <main className="flex min-h-screen flex-col bg-transparent" dir={isRtl ? "rtl" : "ltr"}>
            <NavbarContainer />

            {/* ── Hero ── */}
            <section className="relative overflow-hidden pt-28 pb-12 md:pt-36 md:pb-16">
                <div className="pointer-events-none absolute -top-40 left-1/2 -translate-x-1/2 w-[700px] h-[700px] rounded-full bg-primary/5 blur-3xl" />
                <div className="container mx-auto px-4 text-center">
                    <h1 className="text-4xl md:text-5xl font-black tracking-tighter bg-clip-text text-transparent bg-gradient-to-r from-primary via-foreground to-secondary leading-tight mb-4">
                        {t("title")}
                    </h1>
                    <p className="text-xl text-muted-foreground max-w-2xl mx-auto">
                        {t("subtitle")}
                    </p>
                    <div className="h-1 w-24 rounded-full bg-gradient-to-r from-primary to-secondary mt-6 mx-auto" />
                </div>
            </section>

            {/* ── General Note (Kleinunternehmer) ── */}
            {generalNote && (
                <div className="container mx-auto px-4 mb-10">
                    <div className="flex gap-4 rounded-2xl border border-primary/30 bg-primary/5 px-6 py-5">
                        <Info className="h-5 w-5 text-primary shrink-0 mt-0.5" />
                        <p className="text-sm text-foreground/80 leading-relaxed">{generalNote}</p>
                    </div>
                </div>
            )}

            {/* ── Catalog Tables (from Catalog tab) ── */}
            {categories.length > 0 && (
                <section className="container mx-auto px-4 pb-16 space-y-16">
                    {categories.map((cat: any) => {
                        const items = (cat.items || []).map((item: any) => ({
                            id: item.id,
                            name: loc(item.name, locale),
                            details: sanitize(loc(item.details, locale)),
                            price: item.price || "",
                        }));

                        return (
                            <CatalogSection
                                key={cat.id}
                                icon={cat.icon || "💼"}
                                title={loc(cat.title, locale)}
                                description={loc(cat.description, locale)}
                                items={items}
                                colService={t("serviceCol")}
                                colDetails={t("detailsCol")}
                                colPrice={t("priceCol")}
                            />
                        );
                    })}
                </section>
            )}

            {/* ── Legacy Service Cards (from Services admin tab) ── */}
            {legacyCards.length > 0 && (
                <section className="container mx-auto px-4 pb-16">
                    {categories.length > 0 && (
                        <div className="h-px bg-gradient-to-r from-transparent via-border to-transparent mb-16" />
                    )}
                    <div className="flex flex-col gap-8">
                        {legacyCards.map((s) => {
                            const IconComponent = (IconMap as any)[s.icon] || Code;
                            return (
                                <div
                                    key={s.id}
                                    className="group relative rounded-2xl border border-border/40 bg-card/80 dark:bg-card/20 p-8 flex flex-col gap-5 hover:bg-card dark:hover:bg-card/40 hover:border-primary/60 dark:hover:border-primary/40 transition-all duration-300 overflow-hidden backdrop-blur-md"
                                >
                                    {/* Glow effect on hover */}
                                    <div className="absolute inset-0 opacity-0 group-hover:opacity-100 bg-gradient-to-r from-primary/5 via-transparent to-secondary/5 transition-opacity duration-500 pointer-events-none" />
                                    
                                    <div className="relative z-10 flex flex-col items-center text-center gap-4">
                                        <div className="p-4 rounded-2xl bg-primary/10 border border-primary/20 shadow-[0_0_15px_rgba(var(--color-primary),0.1)] mx-auto group-hover:shadow-[0_0_25px_rgba(var(--color-primary),0.2)] transition-shadow duration-300">
                                            <IconComponent className="h-8 w-8 text-primary" />
                                        </div>
                                        <h2 className="text-xl md:text-2xl font-bold text-foreground group-hover:text-primary transition-colors duration-300">{s.title}</h2>
                                        <div
                                            className="text-muted-foreground text-sm leading-relaxed prose prose-sm dark:prose-invert max-w-none prose-table:mx-auto prose-th:text-center prose-td:text-center prose-p:text-center"
                                            dangerouslySetInnerHTML={{ __html: sanitize(s.description) }}
                                        />
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                </section>
            )}

            {/* ── Empty state ── */}
            {!hasAnything && (
                <section className="container mx-auto px-4 pb-16">
                    <div className="text-center text-muted-foreground py-20">
                        {t("noServices")}
                    </div>
                </section>
            )}

            {/* ── Divider before T&C ── */}
            {termsContent && (
                <div className="container mx-auto px-4 mb-8">
                    <div className="h-px bg-gradient-to-r from-transparent via-border to-transparent" />
                </div>
            )}

            {/* ── Terms & Conditions ── */}
            {termsContent && (
                <section className="container mx-auto px-4 pb-16">
                    <TermsAccordion
                        title={t("terms")}
                        content={sanitize(termsContent)}
                    />
                </section>
            )}

            <Footer />
        </main>
    );
}
