"use client";

import dynamic from "next/dynamic";

const Philosophy3D = dynamic(() => import("@/frontend/components/3d/Philosophy3D").then(mod => mod.Philosophy3D), { ssr: false });

export function Philosophy3DContainer() {
    return <Philosophy3D />;
}
