import { getTranslations } from "next-intl/server";
import { SpotlightCard } from "./SpotlightCard";
import { IconMap } from "@/frontend/constants/icons";
import { getServices } from "@/backend/actions/services";
import { Code, ArrowRight } from "lucide-react";
import { Link } from "@/localization/navigation";

export async function ServicesSection({ locale }: { locale: string }) {
    const t = await getTranslations({ locale, namespace: "Services" });
    const tHome = await getTranslations({ locale, namespace: "HomePage" });
    const tSvc = await getTranslations({ locale, namespace: "ServicesPage" });

    // Fetch from DB
    let dbServices = [];
    try {
        dbServices = await getServices();
    } catch (e) {
        console.error("Failed to fetch services", e);
    }

    // Fallback if DB is empty
    const defaultServices = [
        {
            icon: "Code",
            title: t("webDev"),
            description: t("webDevDesc"),
        },
        {
            icon: "Server",
            title: t("apiDesign"),
            description: t("apiDesignDesc"),
        },
        {
            icon: "Terminal",
            title: t("techConsulting"),
            description: t("techConsultingDesc"),
        },
    ];

    const displayServices = dbServices.length > 0 ? dbServices : defaultServices;

    return (
        <section id="services" className="w-full py-12 md:py-24 px-4 bg-white/30 dark:bg-neutral-900/30">
            <div className="container mx-auto">
                <h2 className="text-3xl font-bold mb-12 text-center">{tHome("services")}</h2>
                <div className="flex flex-wrap justify-center gap-6">
                    {displayServices.map((service: any, index: number) => {
                        const IconComponent = IconMap[service.icon] || Code;

                        // Localized Content logic
                        // If it's from DB, it has {en, ar, de}. If default, it's just a string.
                        let title = service.title;
                        let description = service.description;

                        if (typeof title === 'object' && title !== null) {
                            title = title[locale] || title['en'] || "Untitled";
                        }
                        if (typeof description === 'object' && description !== null) {
                            description = description[locale] || description['en'] || "No description";
                        }

                        return (
                            <SpotlightCard key={service._id || index} className="p-8 w-full md:w-80 flex flex-col items-start min-h-[250px] bg-card hover:bg-card/80 transition-colors">
                                <div className="mb-4 p-3 bg-neutral-100 dark:bg-neutral-900 rounded-lg">
                                    <IconComponent className="w-8 h-8 text-blue-500" />
                                </div>
                                <h3 className="text-xl font-bold mb-3">
                                    {title}
                                </h3>
                                <div
                                    className="text-muted-foreground leading-relaxed prose dark:prose-invert max-w-none text-sm"
                                    dangerouslySetInnerHTML={{ __html: description }}
                                />
                            </SpotlightCard>
                        );
                    })}
                </div>

                {/* CTA to full catalog */}
                <div className="flex justify-center mt-12">
                    <Link
                        href="/services"
                        className="inline-flex items-center gap-2 bg-primary/10 hover:bg-primary/20 border border-primary/30 text-primary px-6 py-3 rounded-full font-semibold transition-all duration-300 hover:shadow-[0_0_20px_rgba(0,242,234,0.3)]"
                    >
                        {tSvc("viewCatalog")}
                        <ArrowRight className="h-4 w-4" />
                    </Link>
                </div>
            </div>
        </section>
    );
}
