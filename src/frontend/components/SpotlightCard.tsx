"use client";

import { useRef, useState, useEffect } from "react";
import { HTMLMotionProps, motion, useMotionTemplate, useMotionValue, useTransform } from "framer-motion";
import { cn } from "@/frontend/lib/utils";

interface SpotlightCardProps extends HTMLMotionProps<"div"> {
    children: React.ReactNode;
    className?: string;
    spotlightColor?: string;
}

export function SpotlightCard({
    children,
    className = "",
    spotlightColor = "rgba(255, 255, 255, 0.25)",
    ...props
}: SpotlightCardProps) {
    const divRef = useRef<HTMLDivElement>(null);
    const mouseX = useMotionValue(0);
    const mouseY = useMotionValue(0);

    const rotateX = useTransform(mouseY, [0, 400], [5, -5]);
    const rotateY = useTransform(mouseX, [0, 400], [-5, 5]);

    function handleMouseMove({
        currentTarget,
        clientX,
        clientY,
    }: React.MouseEvent) {
        const { left, top, width, height } = currentTarget.getBoundingClientRect();
        mouseX.set(clientX - left);
        mouseY.set(clientY - top);
    }

    return (
        <motion.div
            ref={divRef}
            onMouseMove={handleMouseMove}
            style={{
                perspective: 1000,
                rotateX,
                rotateY
            }}
            className={cn(
                "group relative border border-neutral-200 dark:border-neutral-800 bg-card text-card-foreground overflow-hidden rounded-xl transition-all duration-300 hover:shadow-xl hover:border-sidebar-primary/50",
                className
            )}
            {...props}
        >
            <motion.div
                className="pointer-events-none absolute -inset-px rounded-xl opacity-0 transition duration-300 group-hover:opacity-100"
                style={{
                    background: useMotionTemplate`
            radial-gradient(
              650px circle at ${mouseX}px ${mouseY}px,
              ${spotlightColor},
              transparent 80%
            )
          `,
                }}
            />
            <div className="relative h-full transform-style-3d">{children}</div>
        </motion.div>
    );
}
