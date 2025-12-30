"use client";

import { useEffect, useRef, useState } from "react";
import { Lightbox } from "./Lightbox";

interface ImageZoomWrapperProps {
    children: React.ReactNode;
}

export function ImageZoomWrapper({ children }: ImageZoomWrapperProps) {
    const containerRef = useRef<HTMLDivElement>(null);
    const [lightboxState, setLightboxState] = useState<{
        isOpen: boolean;
        src: string;
        alt: string;
    }>({
        isOpen: false,
        src: "",
        alt: ""
    });

    useEffect(() => {
        const container = containerRef.current;
        if (!container) return;

        const handleImageClick = (e: MouseEvent) => {
            const target = e.target as HTMLElement;
            if (target.tagName === 'IMG') {
                const img = target as HTMLImageElement;
                // Prevent opening if it's already inside a button or interactive element
                if (target.closest('button') || target.closest('a')) {
                    // Start checking if the anchor is just a link to the image itself or something else
                    // For now, let's respect explicit links and not override them unless needed.
                    // If user wants to override specific links, we can refine this.
                    return;
                }

                e.preventDefault();
                e.stopPropagation();

                setLightboxState({
                    isOpen: true,
                    src: img.src,
                    alt: img.alt || ""
                });
            }
        };

        container.addEventListener('click', handleImageClick);
        return () => container.removeEventListener('click', handleImageClick);
    }, []);

    return (
        <>
            <div ref={containerRef}>
                {children}
            </div>
            <Lightbox
                isOpen={lightboxState.isOpen}
                src={lightboxState.src}
                alt={lightboxState.alt}
                onClose={() => setLightboxState(prev => ({ ...prev, isOpen: false }))}
            />
        </>
    );
}
