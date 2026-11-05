import { getTranslations } from "next-intl/server";
import { Reveal } from "@/frontend/components/motion/Reveal";

interface Testimonial {
    _id: string;
    clientName: { en: string; ar: string; de: string };
    clientTitle: { en: string; ar: string; de: string };
    content: { en: string; ar: string; de: string };
    clientImage?: string;
    rating: number;
    projectName?: string;
}

interface TestimonialsProps {
    testimonials: Testimonial[];
    locale: string;
}

export async function TestimonialsSection({ testimonials, locale }: TestimonialsProps) {
    const t = await getTranslations("HomePage");

    if (!testimonials || !testimonials.length) return null;

    const quote = testimonials[0];
    const lang = locale as "en" | "ar" | "de";
    const name = quote.clientName?.[lang] || quote.clientName?.en || "";
    const title = quote.clientTitle?.[lang] || quote.clientTitle?.en || "";
    const content = quote.content?.[lang] || quote.content?.en || "";

    if (!content) return null;

    return (
        <section id="testimonials" className="w-full py-20 md:py-28">
            <div className="container mx-auto px-4">
                <Reveal className="glass mx-auto max-w-4xl rounded-[28px] px-8 py-12 text-center md:px-16 md:py-16">
                    <p className="text-[0.8125rem] font-semibold uppercase tracking-[0.08em] text-accent">
                        {t("clientStories")}
                    </p>
                    <blockquote className="mt-6 text-[clamp(1.5rem,3.5vw,2.5rem)] font-semibold leading-[1.35] text-ink">
                        &ldquo;{content}&rdquo;
                    </blockquote>
                    <p className="mt-6 text-sm text-ink-muted">
                        {name}
                        {title ? <span> &mdash; {title}</span> : null}
                    </p>
                </Reveal>
            </div>
        </section>
    );
}
