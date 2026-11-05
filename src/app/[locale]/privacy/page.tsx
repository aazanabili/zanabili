import { getTranslations } from "next-intl/server";
import { NavbarContainer } from "@/frontend/components/NavbarContainer";
import { Footer } from "@/frontend/components/Footer";
import { Link } from "@/localization/navigation";
import { languageAlternates, localizedUrl } from "@/localization/urls";
import type { Metadata } from "next";

// ── metadata ────────────────────────────────────────────────────────────────
export async function generateMetadata({
    params,
}: {
    params: Promise<{ locale: string }>;
}): Promise<Metadata> {
    const { locale } = await params;
    const t = await getTranslations({ locale, namespace: "PrivacyPage" });
    return {
        title: t("title"),
        description: t("metaDescription"),
        alternates: {
            canonical: localizedUrl(locale, "/privacy"),
            languages: languageAlternates("/privacy"),
        },
    };
}

// ── page ───────────────────────────────────────────────────────────────────
export default async function PrivacyPage({
    params,
}: { params: Promise<{ locale: string }> }) {
    const { locale } = await params;
    const t = await getTranslations({ locale, namespace: "PrivacyPage" });
    const isRtl = locale === "ar";

    const collectItems = ["collectItem1", "collectItem2", "collectItem3", "collectItem4"];
    const storageItems = ["storageItem1", "storageItem2", "storageItem3", "storageItem4"];
    const thirdItems = ["thirdItem1", "thirdItem2", "thirdItem3"];

    return (
        <>
            <NavbarContainer />

            <main className="flex min-h-screen flex-col bg-transparent" dir={isRtl ? "rtl" : "ltr"}>

            <article className="container mx-auto px-4 pt-28 pb-20 md:pt-36 md:pb-28">
                <div className="mx-auto max-w-[42rem]">

                    {/* ── Title ── */}
                    <header>
                        <h1 className="text-[clamp(2.25rem,5vw,3.5rem)] font-bold tracking-[-0.02em] leading-[1.1] text-ink">
                            {t("title")}
                        </h1>
                        <p className="mt-4 text-sm text-ink-muted">
                            {t("lastUpdatedLabel")}: {t("lastUpdated")}
                        </p>
                        <p className="mt-6 text-[1.0625rem] leading-[1.8] text-ink-muted">
                            {t("intro")}
                        </p>
                    </header>

                    {/* ── What we collect ── */}
                    <section className="mt-14">
                        <h2 className="text-xl font-semibold text-ink">{t("collectTitle")}</h2>
                        <p className="mt-4 text-[1.0625rem] leading-[1.8] text-ink-muted">
                            {t("collectBody")}
                        </p>
                        <ul className="mt-5 space-y-3">
                            {collectItems.map((key) => (
                                <li key={key} className="flex gap-3 text-[1.0625rem] leading-[1.8] text-ink-muted">
                                    <span aria-hidden="true" className="mt-3 size-1.5 shrink-0 rounded-full bg-ink-muted" />
                                    <span>{t(key)}</span>
                                </li>
                            ))}
                        </ul>
                        <p className="mt-5 text-[1.0625rem] leading-[1.8] text-ink-muted">
                            {t("collectNote")}
                        </p>
                    </section>

                    {/* ── Cookies and local storage ── */}
                    <section className="mt-14">
                        <h2 className="text-xl font-semibold text-ink">{t("storageTitle")}</h2>
                        <p className="mt-4 text-[1.0625rem] leading-[1.8] text-ink-muted">
                            {t("storageBody")}
                        </p>
                        <ul className="mt-5 space-y-3">
                            {storageItems.map((key) => (
                                <li key={key} className="flex gap-3 text-[1.0625rem] leading-[1.8] text-ink-muted">
                                    <span aria-hidden="true" className="mt-3 size-1.5 shrink-0 rounded-full bg-ink-muted" />
                                    <span>{t(key)}</span>
                                </li>
                            ))}
                        </ul>
                        <p className="mt-5 text-[1.0625rem] leading-[1.8] text-ink-muted">
                            {t("storageNote")}
                        </p>
                    </section>

                    {/* ── Third parties ── */}
                    <section className="mt-14">
                        <h2 className="text-xl font-semibold text-ink">{t("thirdTitle")}</h2>
                        <p className="mt-4 text-[1.0625rem] leading-[1.8] text-ink-muted">
                            {t("thirdBody")}
                        </p>
                        <ul className="mt-5 space-y-3">
                            {thirdItems.map((key) => (
                                <li key={key} className="flex gap-3 text-[1.0625rem] leading-[1.8] text-ink-muted">
                                    <span aria-hidden="true" className="mt-3 size-1.5 shrink-0 rounded-full bg-ink-muted" />
                                    <span>{t(key)}</span>
                                </li>
                            ))}
                        </ul>
                        <p className="mt-5 text-[1.0625rem] leading-[1.8] text-ink-muted">
                            {t("thirdNote")}
                        </p>
                    </section>

                    {/* ── Contact ── */}
                    <section className="mt-14">
                        <h2 className="text-xl font-semibold text-ink">{t("contactTitle")}</h2>
                        <p className="mt-4 text-[1.0625rem] leading-[1.8] text-ink-muted">
                            {t("contactBody")}
                        </p>
                        <p className="mt-4 text-[1.0625rem] leading-[1.8] text-ink-muted">
                            {t("contactNote")}
                        </p>
                        <Link
                            href="/#contact"
                            className="mt-6 inline-block text-accent font-medium hover:underline"
                        >
                            {t("contactCta")}
                        </Link>
                    </section>

                </div>
            </article>

            </main>

            <Footer />
        </>
    );
}
