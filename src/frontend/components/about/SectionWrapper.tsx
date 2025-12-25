"use client";

import { motion } from "framer-motion";
import { ReactNode } from "react";
import { cn } from "@/frontend/lib/utils";

interface SectionWrapperProps {
    title: string;
    icon?: ReactNode;
    children: ReactNode;
    className?: string;
    delay?: number;
    color?: string; // Kept for compatibility but ignored or used for accents
    id?: string;
}

export function SectionWrapper({
    title,
    icon,
    children,
    className,
    delay = 0,
    id
}: SectionWrapperProps) {

    return (
        <motion.div
            id={id}
            initial={{ opacity: 0, y: 50 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-100px" }}
            transition={{ duration: 0.7, delay: delay * 0.1 }}
            className={cn("w-full py-16 md:py-24 relative", className)}
        >
            {/* Header */}
            <div className="flex flex-col items-center mb-16 text-center relative z-10">
                {icon && (
                    <div className="w-14 h-14 bg-primary/10 rounded-lg flex items-center justify-center mb-6 text-primary border border-primary/20 shadow-[0_0_15px_rgba(0,242,234,0.1)]">
                        {icon}
                    </div>
                )}
                <h2 className="text-4xl md:text-5xl font-bold mb-4 tracking-tighter text-foreground">
                    {title} <span className="text-primary/70 block md:inline md:text-3xl font-light tracking-widest uppercase mt-2 md:mt-0 md:ml-4 opacity-70"></span>
                </h2>
                <div className="h-1 w-24 rounded-full bg-gradient-to-r from-transparent via-primary to-transparent opacity-80"></div>
            </div>

            {/* Content Container */}
            <div className="relative max-w-6xl mx-auto px-6">

                {/* Main Card */}
                <div className="relative bg-white/50 dark:bg-white/5 backdrop-blur-md border border-border/50 rounded-2xl p-8 md:p-12 shadow-2xl hover:border-primary/30 transition-all duration-500">
                    {/* Subtle Glow Behind */}
                    <div className="absolute -inset-4 bg-primary/10 rounded-[2.5rem] blur-2xl -z-10 opacity-30 dark:opacity-50"></div>

                    <div className="text-foreground leading-relaxed">
                        {children}
                    </div>
                </div>
            </div>
        </motion.div>
    );
}
