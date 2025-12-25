"use client";

import { useState, useRef } from "react";
import { motion } from "framer-motion";
import { sanitize } from "@/frontend/lib/sanitize";

interface PersonalDetailsProps {
    userName: string;
    userDescription: string;
}

export function PersonalDetails({ userName, userDescription }: PersonalDetailsProps) {
    const [mousePos, setMousePos] = useState({ x: 0, y: 0 });
    const containerRef = useRef<HTMLDivElement>(null);

    const handleMouseMove = (e: React.MouseEvent) => {
        if (!containerRef.current) return;
        const rect = containerRef.current.getBoundingClientRect();
        setMousePos({
            x: e.clientX - rect.left,
            y: e.clientY - rect.top,
        });
    };

    return (
        <div
            ref={containerRef}
            onMouseMove={handleMouseMove}
            className="mt-8 text-center lg:text-left group/name relative"
        >
            {/* Interactive Glow Follower */}
            <motion.div
                className="pointer-events-none absolute -inset-20 z-0 bg-primary/5 rounded-full blur-[100px] opacity-0 group-hover/name:opacity-100 transition-opacity duration-500"
                animate={{
                    x: mousePos.x - 100,
                    y: mousePos.y - 100,
                }}
            />

            <motion.div
                whileHover={{
                    x: 15,
                    rotateX: -5,
                    rotateY: 10,
                }}
                transition={{ type: "spring", stiffness: 300, damping: 20 }}
                className="relative z-10 inline-block"
                style={{ perspective: 1000 }}
            >
                <h2 className="text-4xl md:text-5xl lg:text-6xl font-black mb-2 bg-clip-text text-transparent bg-gradient-to-r from-primary via-foreground to-secondary bg-[length:200%_auto] animate-gradient-x leading-[0.9] tracking-tighter">
                    {userName}
                </h2>
                {/* Animated Underline */}
                <motion.div
                    className="h-2 bg-gradient-to-r from-primary to-secondary rounded-full shadow-[0_0_15px_rgba(0,242,234,0.5)]"
                    initial={{ width: "2.5rem" }}
                    whileHover={{ width: "100%" }}
                    transition={{ type: "spring", stiffness: 200, damping: 15 }}
                />
            </motion.div>

            <div
                className="mt-8 text-black dark:text-muted-foreground font-bold text-xl leading-relaxed max-w-sm relative z-10"
                dangerouslySetInnerHTML={{ __html: sanitize(userDescription) }}
            />
        </div>
    );
}
