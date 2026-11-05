import { Card } from "@/frontend/components/ui/card";
import { IconMap } from "@/frontend/constants/icons";
import { Code } from "lucide-react";

interface ServiceCardProps {
    icon: string;
    title: string;
    description: string;
}

export function ServiceCard({ icon, title, description }: ServiceCardProps) {
    const IconComponent = (IconMap as any)[icon] || Code;

    return (
        <Card glass className="h-full gap-0 p-10">
            <div className="flex size-12 items-center justify-center rounded-full bg-accent/10 text-accent">
                <IconComponent className="size-5" aria-hidden="true" />
            </div>

            <h3 className="mt-5 text-2xl font-semibold text-ink">{title}</h3>

            {description && (
                <div
                    className="mt-3 text-ink-muted leading-relaxed [&_a]:text-accent [&_a]:underline [&_p]:mb-2 [&_strong]:font-medium [&_strong]:text-ink [&_ul]:mb-2 [&_ul]:ps-5 [&_li]:mb-1"
                    dangerouslySetInnerHTML={{ __html: description }}
                />
            )}
        </Card>
    );
}
