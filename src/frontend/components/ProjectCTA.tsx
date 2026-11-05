import { getTranslations } from "next-intl/server";
import { Button } from "@/frontend/components/ui/button";
import { Link } from "@/localization/navigation";
import { ContactFormContainer } from "@/frontend/components/ContactFormContainer";
import { ContactInfoCard } from "@/frontend/components/ContactInfoCard";

interface ProjectCTAProps {
    locale: string;
    /** Render the full closing block: headline + contact form + contact details. */
    showContact?: boolean;
}

export async function ProjectCTA({ showContact = false }: ProjectCTAProps) {
    const tHome = await getTranslations("HomePage");
    const tNav = await getTranslations("Navigation");

    return (
        <section id="contact" className="w-full py-20 md:py-28">
            <div className="container mx-auto px-4">
                <div className="rounded-[28px] bg-surface p-8 md:p-16">
                    <div className="max-w-2xl">
                        <p className="text-[0.8125rem] font-semibold uppercase tracking-[0.08em] text-accent">
                            {tNav("contact")}
                        </p>
                        <h2 className="mt-3 text-[clamp(2.25rem,5vw,4rem)] font-bold tracking-[-0.02em] leading-[1.1] text-ink">
                            {tHome("ctaTitle")}
                        </h2>
                        <p className="mt-4 text-[1.0625rem] leading-relaxed text-ink-muted">
                            {tHome("ctaSub")}
                        </p>
                    </div>

                    {showContact ? (
                        <div className="mt-12 grid items-start gap-6 lg:grid-cols-2">
                            <div className="w-full rounded-[28px] border border-line bg-bg p-8">
                                <ContactFormContainer />
                            </div>
                            <ContactInfoCard />
                        </div>
                    ) : (
                        <div className="mt-8 flex flex-wrap items-center gap-4">
                            <Button asChild size="lg">
                                <Link href="/#contact" id="project-cta-contact">
                                    {tNav("contact")}
                                </Link>
                            </Button>
                            <Button asChild variant="secondary" size="lg">
                                <Link href="/services" id="project-cta-services">
                                    {tNav("services")}
                                </Link>
                            </Button>
                        </div>
                    )}
                </div>
            </div>
        </section>
    );
}
