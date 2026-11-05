import { getTranslations } from "next-intl/server";
import { ArrowRight, Code2, Lightbulb, Network } from "lucide-react";
import { Link } from "@/localization/navigation";
import { Card } from "@/frontend/components/ui/card";
import { SectionHeader } from "@/frontend/components/ui/SectionHeader";
import { Reveal } from "@/frontend/components/motion/Reveal";

export async function ServicesPreview() {
    const tHome = await getTranslations("HomePage");
    const tServices = await getTranslations("Services");
    const tServicesPage = await getTranslations("ServicesPage");
    const tCommon = await getTranslations("Common");

    const items = [
        {
            icon: Code2,
            title: tServices("webDev"),
            description: tServices("webDevDesc"),
        },
        {
            icon: Network,
            title: tServices("apiDesign"),
            description: tServices("apiDesignDesc"),
        },
        {
            icon: Lightbulb,
            title: tServices("techConsulting"),
            description: tServices("techConsultingDesc"),
        },
    ];

    return (
        <section className="w-full bg-surface py-20 md:py-28">
            <div className="container mx-auto px-4">
                <Reveal>
                    <SectionHeader
                        eyebrow={tHome("services")}
                        title={tServicesPage("subtitle")}
                    />
                </Reveal>

                <div className="mt-12 grid gap-6 md:grid-cols-3">
                    {items.map((item, index) => (
                        <Reveal key={item.title} delay={index * 0.08} className="h-full">
                            <Card className="h-full gap-0 p-8">
                                <div className="flex size-12 items-center justify-center rounded-full bg-surface text-accent">
                                    <item.icon className="size-5" />
                                </div>
                                <h3 className="mt-5 text-xl font-semibold text-ink">{item.title}</h3>
                                <p className="mt-2 text-ink-muted">{item.description}</p>
                                <Link
                                    href="/services"
                                    className="mt-4 inline-flex items-center gap-1 text-sm font-medium text-accent transition-colors hover:underline"
                                >
                                    {tCommon("actions.readMore")}
                                    <ArrowRight className="size-4 rtl:rotate-180" />
                                </Link>
                            </Card>
                        </Reveal>
                    ))}
                </div>
            </div>
        </section>
    );
}
