"use client";

import { motion, AnimatePresence } from "framer-motion";
import { X, ZoomIn, ZoomOut, RotateCcw } from "lucide-react";
import { useState, useEffect } from "react";
import { Button } from "./button";

interface LightboxProps {
    src: string;
    alt: string;
    isOpen: boolean;
    onClose: () => void;
}

export function Lightbox({ src, alt, isOpen, onClose }: LightboxProps) {
    const [scale, setScale] = useState(1);

    // Reset scale when opening a new image
    useEffect(() => {
        if (isOpen) {
            // eslint-disable-next-line react-hooks/set-state-in-effect -- reset zoom each time the lightbox opens
            setScale(1);
        }
         
    }, [isOpen]);

    const zoomIn = (e?: React.MouseEvent) => {
        e?.stopPropagation();
        setScale(prev => Math.min(prev + 0.5, 4));
    };

    const zoomOut = (e?: React.MouseEvent) => {
        e?.stopPropagation();
        setScale(prev => Math.max(prev - 0.5, 1));
    };

    const resetZoom = (e?: React.MouseEvent) => {
        e?.stopPropagation();
        setScale(1);
    };

    return (
        <AnimatePresence>
            {isOpen && (
                <motion.div
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    className="fixed inset-0 z-[100] flex items-center justify-center bg-black/90 backdrop-blur-sm"
                    onClick={onClose}
                >
                    {/* Controls */}
                    <div
                        className="absolute top-4 right-4 flex items-center gap-2 z-[101]"
                        onClick={(e) => e.stopPropagation()}
                    >
                        <div className="flex bg-black/50 rounded-full p-1 border border-white/10 backdrop-blur-md">
                            <Button
                                variant="ghost"
                                size="icon"
                                className="h-8 w-8 text-white hover:bg-white/20 rounded-full"
                                onClick={zoomOut}
                                disabled={scale <= 1}
                            >
                                <ZoomOut className="h-4 w-4" />
                            </Button>
                            <Button
                                variant="ghost"
                                size="icon"
                                className="h-8 w-8 text-white hover:bg-white/20 rounded-full"
                                onClick={resetZoom}
                            >
                                <RotateCcw className="h-4 w-4" />
                            </Button>
                            <Button
                                variant="ghost"
                                size="icon"
                                className="h-8 w-8 text-white hover:bg-white/20 rounded-full"
                                onClick={zoomIn}
                                disabled={scale >= 4}
                            >
                                <ZoomIn className="h-4 w-4" />
                            </Button>
                        </div>

                        <Button
                            variant="ghost"
                            size="icon"
                            className="h-10 w-10 text-white hover:bg-white/20 rounded-full bg-black/50 border border-white/10"
                            onClick={onClose}
                        >
                            <X className="h-5 w-5" />
                        </Button>
                    </div>

                    {/* Image Container */}
                    <div className="relative w-full h-full flex items-center justify-center p-4 overflow-hidden">
                        <motion.div
                            className="relative"
                            style={{ cursor: scale > 1 ? 'grab' : 'default' }}
                            drag={scale > 1}
                            dragConstraints={{
                                left: -100 * scale,
                                right: 100 * scale,
                                top: -100 * scale,
                                bottom: 100 * scale
                            }}
                            onClick={(e) => e.stopPropagation()}
                        >
                            <motion.img
                                src={src}
                                alt={alt}
                                className="max-w-[90vw] max-h-[90vh] object-contain select-none"
                                animate={{ scale }}
                                transition={{ type: "spring", damping: 20, stiffness: 300 }}
                            />
                        </motion.div>
                    </div>
                </motion.div>
            )}
        </AnimatePresence>
    );
}
