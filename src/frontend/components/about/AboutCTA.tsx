import { getTranslations } from "next-intl/server";
import { Button } from "@/frontend/components/ui/button";
import { Link } from "@/localization/navigation";

export async function AboutCTA() {
    const tHome = await getTranslations("HomePage");
    const tNav = await getTranslations("Navigation");

    return (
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
                            <Link href="/#contact" id="about-cta-contact">
                                {tNav("contact")}
                            </Link>
                        </Button>
                    </div>
                </div>
            </div>
        </section>
    );
}
