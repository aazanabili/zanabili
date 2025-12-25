"use client";

import { motion, useScroll, useTransform } from "framer-motion";
import { useState, useRef } from "react";
// import Image from "next/image"; // Using img tag for consistency with snippet or next/image if preferred. Staying with img for now as per snippet or previous code.

interface ProfileHeroProps {
    profileImage?: string;
}

export function ProfileHero({ profileImage }: ProfileHeroProps) {
    const ref = useRef<HTMLDivElement>(null);
    const { scrollY } = useScroll();

    const [rotateX, setRotateX] = useState(0);
    const [rotateY, setRotateY] = useState(0);

    const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
        if (!ref.current) return;
        const rect = ref.current.getBoundingClientRect();
        const centerX = rect.left + rect.width / 2;
        const centerY = rect.top + rect.height / 2;
        const x = e.clientX - centerX;
        const y = e.clientY - centerY;

        // Limited tilt range
        setRotateX((-y / rect.height) * 20);
        setRotateY((x / rect.width) * 20);
    };

    const handleMouseLeave = () => {
        setRotateX(0);
        setRotateY(0);
    };

    return (
        <motion.div
            ref={ref}
            onMouseMove={handleMouseMove}
            onMouseLeave={handleMouseLeave}
            animate={{
                y: [0, -10, 0],
                rotateX,
                rotateY,
            }}
            transition={{
                y: { duration: 6, repeat: Infinity, ease: "easeInOut" },
                rotateX: { type: "spring", stiffness: 100, damping: 20 },
                rotateY: { type: "spring", stiffness: 100, damping: 20 },
            }}
            style={{ perspective: 1000 }}
            className="relative mx-auto mb-16 z-10 flex justify-center w-full group cursor-pointer"
        >
            <div className="relative w-64 h-80 lg:w-72 lg:h-96 xl:w-80 xl:h-[450px]">
                {/* Modern Interactive Frame */}
                <div className="absolute -inset-1 bg-gradient-to-tr from-primary via-secondary to-primary rounded-3xl opacity-20 group-hover:opacity-60 blur transition-opacity duration-500"></div>

                <div className="absolute inset-0 bg-background/40 backdrop-blur-xl border border-white/20 rounded-3xl overflow-hidden shadow-2xl">
                    {/* Inner Glow/Hologram Effect */}
                    <motion.div
                        className="absolute inset-0 bg-gradient-to-tr from-primary/10 via-transparent to-secondary/10 opacity-0 group-hover:opacity-100 transition-opacity"
                        style={{
                            transform: `translateX(${rotateY * 2}px) translateY(${rotateX * 2}px)`
                        }}
                    />

                    {profileImage ? (
                        <div className="w-full h-full relative">
                            <img
                                src={profileImage}
                                alt="Profile"
                                className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
                            />
                            {/* Texture Overlay */}
                            <div className="absolute inset-0 bg-[url('https://grainy-gradients.vercel.app/noise.svg')] opacity-20 mix-blend-overlay pointer-events-none"></div>
                        </div>
                    ) : (
                        <div className="w-full h-full flex items-center justify-center text-8xl grayscale opacity-50 bg-muted">👋</div>
                    )}

                    {/* Reflective Highlight */}
                    <div className="absolute top-0 left-0 w-full h-1/2 bg-gradient-to-b from-white/10 to-transparent skew-y-[-10deg] -translate-y-1/2 group-hover:translate-y-full transition-transform duration-1000"></div>
                </div>

                {/* Corner Accents */}
                <div className="absolute top-4 right-4 w-8 h-8 border-t-2 border-r-2 border-primary rounded-tr-lg opacity-40 group-hover:opacity-100 transition-opacity"></div>
                <div className="absolute bottom-4 left-4 w-8 h-8 border-b-2 border-l-2 border-secondary rounded-bl-lg opacity-40 group-hover:opacity-100 transition-opacity"></div>
            </div>
        </motion.div>
    );
}
