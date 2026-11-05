"use client";

import { HTMLMotionProps, motion } from "framer-motion";
import { cn } from "@/frontend/lib/utils";
import "@/frontend/components/motion/reveal.css";

interface SpotlightCardProps extends HTMLMotionProps<"div"> {
    children: React.ReactNode;
    className?: string;
    /** @deprecated The glow/spotlight effect was removed in the Apple-like redesign. Kept for API compatibility. */
    spotlightColor?: string;
}

export function SpotlightCard({
    children,
    className = "",
    spotlightColor,
    ...props
}: SpotlightCardProps) {
    // Kept for API compatibility only — the new surface treatment has no spotlight layer.
    void spotlightColor;

    return (
        <motion.div
            data-reveal=""
            className={cn(
                "rounded-[28px] bg-white shadow-card transition-shadow duration-300 hover:shadow-lift dark:bg-surface",
                className
            )}
            {...props}
        >
            {children}
        </motion.div>
    );
}
