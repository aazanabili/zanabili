import { getTranslations } from "next-intl/server";
import { NavbarContainer } from "@/frontend/components/NavbarContainer";
import { Footer } from "@/frontend/components/Footer";
import { getSiteConfig } from "@/backend/actions/site-config";
import { ProfileHero } from "@/frontend/components/about/ProfileHero";
import { sanitize } from "@/frontend/lib/sanitize";
import { User, Lightbulb, Briefcase } from "lucide-react";
import type { Metadata } from "next";

// ── helpers ────────────────────────────────────────────────────────────────
const getLoc = (content: any, key: string, locale: string, fallback: string) => {
    if (content[key] && typeof content[key] === "object") {
        return content[key][locale] || content[key]["en"] || fallback;
    }
    return typeof content[key] === "string" ? content[key] : fallback;
};

/** Convert raw -------  separators → <hr>, and unwrap <strong> wrapping entire <p> */
function formatContent(html: string): string {
    return html
        // replace any <p> that contains only dashes (---…) with a visual divider
        .replace(/<p[^>]*>\s*-{3,}\s*<\/p>/gi, '<hr class="about-divider">')
        // also plain text dash lines not wrapped in <p>
        .replace(/^\s*-{3,}\s*$/gm, '<hr class="about-divider">')
        // remove <strong> wrapping but keep text — makes fonts uniform
        // We keep <strong> but let CSS handle it as medium weight
        ;
}

export async function generateMetadata({
    params,
}: {
    params: Promise<{ locale: string }>;
}): Promise<Metadata> {
    const { locale } = await params;
    const t = await getTranslations({ locale, namespace: "AboutPage" });
    return { title: t("title") };
}

// ── page ───────────────────────────────────────────────────────────────────
export default async function About({ params }: { params: Promise<{ locale: string }> }) {
    const { locale } = await params;
    const t = await getTranslations({ locale, namespace: "AboutPage" });

    const config  = await getSiteConfig("about");
    const content = config?.content || {};

    const userName           = getLoc(content, "userName",           locale, "Zanabili");
    const userDescription    = getLoc(content, "userDescription",    locale, t("description"));
    const intro              = getLoc(content, "intro",              locale, t("intro"));
    const philosophyTitle    = getLoc(content, "philosophy",         locale, t("philosophy"));
    const philosophyContent  = getLoc(content, "philosophyContent",  locale, t("philosophyContent"));
    const experienceTitle    = getLoc(content, "experience",         locale, t("experience"));
    const experienceContent  = getLoc(content, "experienceContent",  locale, t("experienceContent"));

    const introTitle = t("intro_title");      // "Introduction" localized
    const isRtl = locale === "ar";

    return (
        <main
            className="flex min-h-screen flex-col bg-transparent"
            dir={isRtl ? "rtl" : "ltr"}
        >
            <NavbarContainer />

            {/* ── Hero banner ── */}
            <section className="relative overflow-hidden pt-28 pb-12 md:pt-36 md:pb-16">
                {/* decorative blobs */}
                <div className="pointer-events-none absolute -top-40 left-1/2 -translate-x-1/2 w-[700px] h-[700px] rounded-full bg-primary/5 blur-3xl" />
                <div className="pointer-events-none absolute top-20 right-0 w-72 h-72 rounded-full bg-secondary/5 blur-3xl" />

                <div className="container mx-auto px-4">
                    <div className="flex flex-col lg:flex-row gap-12 lg:gap-20 items-center">

                        {/* ── Left / Profile ── */}
                        <div className="w-full lg:w-2/5 flex flex-col items-center lg:items-start">
                            <ProfileHero profileImage={content.profileImage} />

                            {/* Name + description under photo */}
                            <div className="text-center lg:text-start mt-2">
                                <h1 className="text-4xl md:text-5xl font-black tracking-tighter bg-clip-text text-transparent bg-gradient-to-r from-primary via-foreground to-secondary leading-tight">
                                    {userName}
                                </h1>
                                <div className="h-1 w-20 rounded-full bg-gradient-to-r from-primary to-secondary mt-3 mx-auto lg:mx-0" />
                                <div
                                    className="mt-4 text-muted-foreground text-lg leading-relaxed max-w-sm"
                                    dangerouslySetInnerHTML={{ __html: sanitize(userDescription) }}
                                />
                            </div>
                        </div>

                        {/* ── Right / Quick intro card ── */}
                        <div className="w-full lg:w-3/5">
                            <div className="relative rounded-2xl border border-border/50 bg-card/60 backdrop-blur-md p-8 shadow-xl hover:border-primary/30 transition-colors duration-500">
                                <div className="absolute -inset-px rounded-2xl bg-gradient-to-br from-primary/10 via-transparent to-secondary/10 pointer-events-none" />
                                <div className="flex items-center gap-3 mb-5">
                                    <span className="flex items-center justify-center w-10 h-10 rounded-xl bg-primary/10 border border-primary/20 text-primary">
                                        <User className="h-5 w-5" />
                                    </span>
                                    <h2 className="text-xl font-bold text-foreground">{introTitle}</h2>
                                </div>
                                <div
                                    className="about-content"
                                    dangerouslySetInnerHTML={{ __html: sanitize(formatContent(intro)) }}
                                />
                            </div>
                        </div>
                    </div>
                </div>
            </section>

            {/* ── Divider ── */}
            <div className="container mx-auto px-4">
                <div className="h-px bg-gradient-to-r from-transparent via-border to-transparent" />
            </div>

            {/* ── Sections: Philosophy + Experience ── */}
            <section className="container mx-auto px-4 py-16 md:py-24 grid md:grid-cols-2 gap-8">

                {/* Philosophy */}
                <div className="group relative rounded-2xl border border-border/40 bg-card/50 backdrop-blur-md p-8 hover:border-primary/30 hover:shadow-primary/5 hover:shadow-xl transition-all duration-500">
                    <div className="absolute -inset-px rounded-2xl bg-gradient-to-br from-primary/8 via-transparent to-transparent pointer-events-none opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
                    <div className="flex items-center gap-3 mb-6">
                        <span className="flex items-center justify-center w-10 h-10 rounded-xl bg-primary/10 border border-primary/20 text-primary shrink-0">
                            <Lightbulb className="h-5 w-5" />
                        </span>
                        <h2 className="text-xl font-bold text-foreground">{philosophyTitle}</h2>
                    </div>
                    <div
                        className="about-content"
                        dangerouslySetInnerHTML={{ __html: sanitize(formatContent(philosophyContent)) }}
                    />
                </div>

                {/* Experience */}
                <div className="group relative rounded-2xl border border-border/40 bg-card/50 backdrop-blur-md p-8 hover:border-secondary/30 hover:shadow-secondary/5 hover:shadow-xl transition-all duration-500">
                    <div className="absolute -inset-px rounded-2xl bg-gradient-to-br from-secondary/8 via-transparent to-transparent pointer-events-none opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
                    <div className="flex items-center gap-3 mb-6">
                        <span className="flex items-center justify-center w-10 h-10 rounded-xl bg-secondary/10 border border-secondary/20 text-secondary shrink-0">
                            <Briefcase className="h-5 w-5" />
                        </span>
                        <h2 className="text-xl font-bold text-foreground">{experienceTitle}</h2>
                    </div>
                    <div
                        className="about-content"
                        dangerouslySetInnerHTML={{ __html: sanitize(formatContent(experienceContent)) }}
                    />
                </div>

            </section>

            <Footer />
        </main>
    );
}
