import { getTranslations } from "next-intl/server";
import { NavbarContainer } from "@/frontend/components/NavbarContainer";
import { Footer } from "@/frontend/components/Footer";
import { CatalogSection } from "@/frontend/components/services/CatalogSection";
import { ServiceCard } from "@/frontend/components/services/ServiceCard";
import { TermsAccordion } from "@/frontend/components/services/TermsAccordion";
import { getServiceCatalog, getCatalogMeta } from "@/backend/actions/service-catalog";
import { getServices } from "@/backend/actions/services";
import { sanitize } from "@/frontend/lib/sanitize";
import { Info } from "lucide-react";
import type { Metadata } from "next";
import { Button } from "@/frontend/components/ui/button";
import { SectionHeader } from "@/frontend/components/ui/SectionHeader";
import { Reveal } from "@/frontend/components/motion/Reveal";
import { Link } from "@/localization/navigation";
import { languageAlternates, localizedUrl } from "@/localization/urls";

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
            canonical: localizedUrl(locale, "/services"),
            languages: languageAlternates("/services"),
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
    const tHome = await getTranslations({ locale, namespace: "HomePage" });
    const tNav = await getTranslations({ locale, namespace: "Navigation" });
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
    const legacyCards: any[] = (legacyServices || []).map((s: any, index: number) => ({
        id: s._id?.toString() || `legacy-service-${index}`,
        icon: s.icon || "Code",
        title: loc(s.title, locale),
        description: sanitize(loc(s.description, locale)),
    }));

    const hasAnything = categories.length > 0 || legacyCards.length > 0;

    // The wide (3-column) layout is only used when the catalog carries more
    // than six items and there are enough cards to fill a third column.
    const totalCatalogItems = categories.reduce(
        (sum: number, cat: any) => sum + ((cat.items || []).length),
        0
    );
    const wideCatalogGrid = totalCatalogItems > 6 && categories.length >= 3;
    const wideServicesGrid = legacyCards.length > 6;

    return (
        <>
            <NavbarContainer />

            <main className="flex min-h-screen flex-col bg-transparent" dir={isRtl ? "rtl" : "ltr"}>

            {/* ── Hero ── */}
            <section className="w-full pt-32 pb-20">
                <div className="container mx-auto px-4">
                    <div className="mx-auto max-w-3xl text-center">
                        <p className="text-[0.8125rem] font-semibold uppercase tracking-[0.08em] text-accent">
                            {tNav("services")}
                        </p>
                        <h1 className="mt-3 text-[clamp(2.25rem,5vw,4rem)] font-bold tracking-[-0.02em] text-ink leading-[1.1]">
                            {t("title")}
                        </h1>
                        <p className="mt-4 text-[1.0625rem] leading-relaxed text-ink-muted">
                            {t("subtitle")}
                        </p>
                    </div>
                </div>
            </section>

            {/* ── General Note (Kleinunternehmer) ── */}
            {generalNote && (
                <div className="container mx-auto px-4">
                    <div className="flex gap-4 rounded-panel border border-line bg-surface px-6 py-5">
                        <Info className="mt-0.5 size-5 shrink-0 text-accent" aria-hidden="true" />
                        <p className="text-sm leading-relaxed text-ink-muted">{generalNote}</p>
                    </div>
                </div>
            )}

            {/* ── Catalog ── */}
            {categories.length > 0 && (
                <section className="w-full py-20 md:py-28">
                    <div className="container mx-auto px-4">
                        <Reveal>
                            <SectionHeader
                                eyebrow={tNav("services")}
                                title={t("pricingCatalog")}
                                align="center"
                            />
                        </Reveal>

                        <div
                            className={`mt-12 grid gap-8 md:grid-cols-2${
                                wideCatalogGrid ? " lg:grid-cols-3" : ""
                            }`}
                        >
                            {categories.map((cat: any, catIndex: number) => {
                                const items = (cat.items || []).map((item: any) => ({
                                    id: item.id,
                                    name: loc(item.name, locale),
                                    details: sanitize(loc(item.details, locale)),
                                    price: item.price || "",
                                }));

                                return (
                                    <Reveal
                                        key={cat.id}
                                        delay={catIndex * 0.06}
                                        className="h-full"
                                    >
                                        <CatalogSection
                                            icon={cat.icon || "💼"}
                                            title={loc(cat.title, locale)}
                                            description={loc(cat.description, locale)}
                                            items={items}
                                            colService={t("serviceCol")}
                                            colDetails={t("detailsCol")}
                                            colPrice={t("priceCol")}
                                        />
                                    </Reveal>
                                );
                            })}
                        </div>
                    </div>
                </section>
            )}

            {/* ── Services (from the Services admin tab) ── */}
            {legacyCards.length > 0 && (
                <section className="w-full py-20 md:py-28">
                    <div className="container mx-auto px-4">
                        <Reveal>
                            <SectionHeader
                                eyebrow={t("offeringsEyebrow")}
                                title={t("offerings")}
                                align="center"
                            />
                        </Reveal>

                        <div
                            className={`mt-12 grid gap-8 md:grid-cols-2${
                                wideServicesGrid ? " lg:grid-cols-3" : ""
                            }`}
                        >
                            {legacyCards.map((s, index) => (
                                <Reveal
                                    key={s.id}
                                    delay={index * 0.06}
                                    className="h-full"
                                >
                                    <ServiceCard
                                        icon={s.icon}
                                        title={s.title}
                                        description={s.description}
                                    />
                                </Reveal>
                            ))}
                        </div>
                    </div>
                </section>
            )}

            {/* ── Empty state ── */}
            {!hasAnything && (
                <section className="container mx-auto px-4 pb-24">
                    <p className="py-20 text-center text-ink-muted">{t("noServices")}</p>
                </section>
            )}

            {/* ── Terms & Conditions ── */}
            {termsContent && (
                <section className="w-full py-20 md:py-28">
                    <div className="container mx-auto px-4">
                        <Reveal>
                            {/* Same markup/classes as SectionHeader (align="center"),
                                with an id so the accordion can reference it. */}
                            <div className="mx-auto max-w-3xl text-center">
                                <p className="text-accent text-[0.8125rem] font-semibold uppercase tracking-[0.08em]">
                                    {t("legalEyebrow")}
                                </p>
                                <h2
                                    id="services-terms-heading"
                                    className="mt-3 text-[clamp(2.25rem,5vw,4rem)] font-bold tracking-[-0.02em] text-ink leading-[1.1]"
                                >
                                    {t("terms")}
                                </h2>
                            </div>
                        </Reveal>

                        <div className="mt-12">
                            <TermsAccordion
                                title={t("terms")}
                                content={sanitize(termsContent)}
                                labelId="services-terms-heading"
                            />
                        </div>
                    </div>
                </section>
            )}

            {/* ── CTA ── */}
            <section className="w-full py-20 md:py-28">
                <div className="container mx-auto px-4">
                    <div className="mx-auto max-w-3xl rounded-[28px] bg-surface px-8 py-14 text-center md:px-16">
                        <h2 className="text-[clamp(2rem,4.5vw,3.5rem)] font-bold leading-[1.1] tracking-[-0.02em] text-ink">
                            {tHome("ctaTitle")}
                        </h2>
                        <p className="mx-auto mt-4 max-w-2xl text-[1.0625rem] leading-relaxed text-ink-muted">
                            {tHome("ctaSub")}
                        </p>
                        <div className="mt-8">
                            <Button asChild size="lg">
                                <Link href="/#contact" id="services-cta-contact">
                                    {tNav("contact")}
                                </Link>
                            </Button>
                        </div>
                    </div>
                </div>
            </section>

            </main>

            <Footer />
        </>
    );
}
