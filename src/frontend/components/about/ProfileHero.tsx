"use client";

import { motion, useScroll, useTransform } from "framer-motion";
import { useRef } from "react";
import Image from "next/image";

interface ProfileHeroProps {
    profileImage?: string;
}

export function ProfileHero({ profileImage }: ProfileHeroProps) {
    const ref = useRef<HTMLDivElement>(null);
    const { scrollY } = useScroll();

    // Parallax effects
    const y = useTransform(scrollY, [0, 500], [0, 150]);
    const scale = useTransform(scrollY, [0, 300], [1, 0.9]);
    const rotate = useTransform(scrollY, [0, 300], [0, 5]);
    const opacity = useTransform(scrollY, [0, 400], [1, 0.5]);

    return (
        <motion.div
            ref={ref}
            style={{ y, scale, rotate, opacity }}
            className="relative mx-auto mb-12 z-10"
        >
            {/* Glow / Background Effect */}
            <div className="absolute -inset-4 bg-gradient-to-tr from-primary/30 to-purple-500/30 rounded-full blur-2xl animate-pulse"></div>

            {/* Main Container - Significantly Larger */}
            <div className="relative w-64 h-64 md:w-80 md:h-80 mx-auto rounded-full p-2 bg-gradient-to-br from-background via-muted to-background shadow-2xl border border-border/50">
                <div className="w-full h-full rounded-full overflow-hidden relative bg-muted border-4 border-background group">
                    {profileImage ? (
                        <img
                            src={profileImage}
                            alt="Profile"
                            className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110"
                        />
                    ) : (
                        <div className="w-full h-full flex items-center justify-center text-8xl grayscale opacity-50">👋</div>
                    )}

                    {/* Overlay Glint */}
                    <div className="absolute inset-0 bg-gradient-to-tr from-white/20 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500 pointer-events-none"></div>
                </div>
            </div>
        </motion.div>
    );
}
