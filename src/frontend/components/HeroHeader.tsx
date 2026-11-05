"use client";

import { motion } from "framer-motion";
import { ArrowRight } from "lucide-react";
import "./motion/reveal.css";
import { useTranslations } from "next-intl";
import { Link } from "@/localization/navigation";
import { Button } from "@/frontend/components/ui/button";

interface HeroHeaderProps {
    title: string;
    subtitle: string;
    availabilityStatus?: "available" | "busy" | "limited";
    whatsappUrl?: string | null;
    /** Tighter type and spacing so the homepage scene can share the viewport with the editor. */
    density?: "default" | "scene";
}

type Status = "available" | "limited" | "busy";

const availabilityDot: Record<Status, string> = {
    available: "bg-emerald-500",
    limited: "bg-amber-500",
    busy: "bg-red-500",
};

const availabilityLabel: Record<Status, string> = {
    available: "availabilityAvailable",
    limited: "availabilityLimited",
    busy: "availabilityBusy",
};

export function HeroHeader({ title, subtitle, availabilityStatus = "available", whatsappUrl, density = "default" }: HeroHeaderProps) {
    const t = useTranslations("HomePage");
    const tNav = useTranslations("Navigation");

    const status: Status = availabilityStatus in availabilityDot ? availabilityStatus : "available";
    const scene = density === "scene";

    const contactClass =
        "inline-flex items-center gap-1 text-accent font-medium transition-colors hover:underline";

    return (
        <div className="relative z-10 flex flex-col items-center text-center">
            {/* Availability chip */}
            <div className="glass inline-flex items-center gap-2 rounded-full px-4 py-2 text-sm text-ink-muted">
                <span className={`size-2 rounded-full ${availabilityDot[status]}`} />
                {t(availabilityLabel[status])}
            </div>

            {/* Title */}
            <motion.h1
                data-reveal=""
                initial={{ y: 16 }}
                animate={{ y: 0 }}
                transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
                className={`${scene ? "mt-5 text-[clamp(2.5rem,7vw,5.25rem)]" : "mt-8 text-[clamp(3rem,8vw,6.5rem)]"} font-extrabold tracking-[-0.03em] leading-[1.05] text-ink`}
            >
                {title}
            </motion.h1>

            {/* Subtitle */}
            <motion.p
                data-reveal=""
                initial={{ y: 16 }}
                animate={{ y: 0 }}
                transition={{ duration: 0.7, delay: 0.08, ease: [0.22, 1, 0.36, 1] }}
                className={`${scene ? "mt-4 text-[clamp(1.05rem,2vw,1.35rem)]" : "mt-6 text-[clamp(1.125rem,2vw,1.5rem)]"} max-w-2xl text-ink-muted`}
            >
                {subtitle}
            </motion.p>

            {/* CTAs */}
            <div className={`${scene ? "mt-6" : "mt-10"} flex flex-wrap items-center justify-center gap-6`}>
                <Button asChild size="lg">
                    <Link href="/projects" id="hero-cta-projects">
                        {tNav("projects")}
                    </Link>
                </Button>

                {whatsappUrl ? (
                    <a
                        href={whatsappUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        id="hero-cta-contact"
                        className={contactClass}
                    >
                        {tNav("contact")}
                        <ArrowRight className="size-[18px] rtl:rotate-180" />
                    </a>
                ) : (
                    <Link href="/#contact" id="hero-cta-contact" className={contactClass}>
                        {tNav("contact")}
                        <ArrowRight className="size-[18px] rtl:rotate-180" />
                    </Link>
                )}
            </div>
        </div>
    );
}
