"use client";

import dynamic from "next/dynamic";

const TechStack3D = dynamic(() => import("@/frontend/components/3d/TechStack3D").then(mod => mod.TechStack3D), { ssr: false });

export function TechStack3DContainer() {
    return <TechStack3D />;
}
