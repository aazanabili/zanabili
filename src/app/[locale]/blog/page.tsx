import { getPosts } from "@/backend/actions/blog";
import { BlogList } from "@/frontend/components/blog/BlogList";
import { NavbarContainer } from "@/frontend/components/NavbarContainer";
import { Footer } from "@/frontend/components/Footer";
import { SectionHeader } from "@/frontend/components/ui/SectionHeader";
import { getTranslations } from "next-intl/server";
import { languageAlternates, localizedUrl } from "@/localization/urls";
import type { Metadata } from "next";

export async function generateMetadata({
    params,
}: {
    params: Promise<{ locale: string }>;
}): Promise<Metadata> {
    const { locale } = await params;
    // Title/description stay on the layout defaults; this only pins the
    // canonical and hreflang cluster to the URL the page is actually served at.
    return {
        alternates: {
            canonical: localizedUrl(locale, "/blog"),
            languages: languageAlternates("/blog"),
        },
    };
}

export default async function BlogPage({ params }: { params: Promise<{ locale: string }> }) {
    // Safely handle params
    const resolvedParams = await Promise.resolve(params);
    const currentLocale = resolvedParams.locale;

    const posts = await getPosts({ publishedOnly: true, limit: 100 }); // Increase limit for client-side search

    const t = await getTranslations({ locale: currentLocale, namespace: "BlogPage" });

    return (
        <>
            <NavbarContainer />

            <main className="flex min-h-screen flex-col">
                {/* ── Hero ── */}
                <section className="w-full pt-16 pb-10 md:pt-24 md:pb-14">
                    <div className="container mx-auto px-4">
                        <SectionHeader as="h1" eyebrow={t("eyebrow")} title={t("title")} sub={t("description")} />
                    </div>
                </section>

                {/* ── Posts ── */}
                <section className="w-full pb-20 md:pb-28">
                    <div className="container mx-auto px-4">
                        <BlogList posts={posts} locale={currentLocale} />
                    </div>
                </section>
            </main>

            <Footer />
        </>
    );
}
