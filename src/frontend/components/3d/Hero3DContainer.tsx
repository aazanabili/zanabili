"use client";

import dynamic from "next/dynamic";

const HeroGeometry = dynamic(() => import("@/frontend/components/3d/HeroGeometry").then(mod => mod.HeroGeometry), { ssr: false });

export function Hero3DContainer() {
    return <HeroGeometry />;
}
