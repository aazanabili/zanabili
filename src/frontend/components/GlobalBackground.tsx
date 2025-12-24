"use client";

import { useMotionTemplate, useMotionValue, motion } from "framer-motion";
import React, { useEffect } from "react";
import { cn } from "@/frontend/lib/utils";
import dynamic from "next/dynamic";

const InteractiveBackground = dynamic(() => import("@/frontend/components/3d/InteractiveBackground").then(mod => mod.InteractiveBackground), { ssr: false });

export const GlobalBackground = () => {
    const mouseX = useMotionValue(0);
    const mouseY = useMotionValue(0);

    useEffect(() => {
        function handleMouseMove({ clientX, clientY }: MouseEvent) {
            mouseX.set(clientX);
            mouseY.set(clientY);
        }

        window.addEventListener("mousemove", handleMouseMove);
        return () => window.removeEventListener("mousemove", handleMouseMove);
        // Dynamic color based on theme is handled via CSS variables or simple logic
        // But since we are in JS motion template, we might need a color.
        // Let's use a CSS variable for the color or just RGBA that works on both?
        // Actually, let's use a CSS variable `--spotlight-color` defined in globals.css or inline style.
        // For simplicity, let's set it here.
    }, [mouseX, mouseY]);

    return (
        <div style={{ "--spotlight-color": "rgba(29, 78, 216, 0.15)" } as React.CSSProperties} className="contents">
            <div className="fixed inset-0 z-[-1] overflow-hidden bg-background pointer-events-none transition-colors duration-300">
                <InteractiveBackground />
                {/* Grid Pattern */}
                <div className="absolute inset-0 bg-grid-black/[0.05] dark:bg-grid-white/[0.03] bg-[size:50px_50px]" />

                {/* Mouse Gradient Follower */}
                <motion.div
                    className="absolute inset-0 opacity-100 transition duration-300"
                    style={{
                        background: useMotionTemplate`
        radial-gradient(
          600px circle at ${mouseX}px ${mouseY}px,
          var(--spotlight-color),
          transparent 80%
        )
      `,
                    }}
                />

                {/* Ambient Blobs - Hidden in light mode or adjusted */}
                <div className="absolute top-0 left-0 w-full h-full overflow-hidden opacity-30 dark:opacity-100">
                    <div className="absolute top-[-10%] left-[-10%] w-[40%] h-[40%] rounded-full bg-purple-500/10 dark:bg-purple-900/10 blur-[120px] animate-pulse" />
                    <div className="absolute bottom-[-10%] right-[-10%] w-[40%] h-[40%] rounded-full bg-blue-500/10 dark:bg-blue-900/10 blur-[120px] animate-pulse" />
                </div>
            </div>
        </div>
    );
};
