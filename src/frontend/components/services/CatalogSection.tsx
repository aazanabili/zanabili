import { Check } from "lucide-react";
import { Card } from "@/frontend/components/ui/card";
import { IconMap } from "@/frontend/constants/icons";

interface CatalogSectionProps {
    icon: string;
    title: string;
    description: string;
    items: {
        id: string;
        name: string;
        details: string;
        price: string;
    }[];
    colService: string;
    colDetails: string;
    colPrice: string;
}

export function CatalogSection({
    icon,
    title,
    description,
    items,
    colService,
    colDetails,
    colPrice,
}: CatalogSectionProps) {
    // Catalog icons are either a lucide icon name (from the admin icon picker)
    // or a plain emoji — both are rendered inside the same accent circle.
    const IconComponent = (IconMap as any)[icon];

    return (
        <Card glass className="h-full gap-0 p-10">
            <div className="flex size-12 items-center justify-center rounded-full bg-accent/10 text-accent">
                {IconComponent ? (
                    <IconComponent className="size-5" aria-hidden="true" />
                ) : (
                    <span aria-hidden="true" className="text-xl leading-none">
                        {icon}
                    </span>
                )}
            </div>

            <h3 className="mt-5 text-2xl font-semibold text-ink">{title}</h3>

            {description && (
                <p className="mt-3 text-ink-muted leading-relaxed">{description}</p>
            )}

            {items.length > 0 && (
                <ul className="mt-5 space-y-2 text-sm text-ink-muted" aria-label={colService}>
                    {items.map((item) => (
                        <li key={item.id}>
                            <div className="flex items-start justify-between gap-4">
                                <span className="flex items-start gap-2">
                                    <Check
                                        className="mt-0.5 size-4 shrink-0 text-accent"
                                        aria-hidden="true"
                                    />
                                    <span className="font-medium text-ink">{item.name}</span>
                                </span>

                                {item.price && (
                                    <span className="shrink-0 rounded-pill bg-surface px-3 py-1 text-xs font-medium text-ink">
                                        <span className="sr-only">{colPrice}: </span>
                                        {item.price}
                                    </span>
                                )}
                            </div>

                            {item.details && (
                                <div className="ms-6 mt-1 text-sm leading-relaxed text-ink-muted">
                                    <span className="sr-only">{colDetails}: </span>
                                    <span
                                        className="[&_a]:text-accent [&_a]:underline [&_p]:my-1"
                                        dangerouslySetInnerHTML={{ __html: item.details }}
                                    />
                                </div>
                            )}
                        </li>
                    ))}
                </ul>
            )}
        </Card>
    );
}
