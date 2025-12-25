"use client";

import { Canvas, useFrame } from "@react-three/fiber";
import { Float, Icosahedron, MeshDistortMaterial } from "@react-three/drei";
import { useRef, useState, Suspense } from "react";
import * as THREE from "three";
import { useTheme } from "next-themes";

function AnimatedCrystal() {
    const mesh = useRef<THREE.Mesh>(null);
    const [hovered, setHover] = useState(false);
    const { theme } = useTheme();

    useFrame((state) => {
        if (mesh.current) {
            mesh.current.rotation.x = state.clock.getElapsedTime() * 0.2;
            mesh.current.rotation.y = state.clock.getElapsedTime() * 0.1;
        }
    });

    const color = theme === 'dark' ? "#818cf8" : "#4f46e5"; // Indigo-400 / Indigo-600

    return (
        <Float speed={2} rotationIntensity={1} floatIntensity={1}>
            <mesh
                ref={mesh}
                onPointerOver={() => setHover(true)}
                onPointerOut={() => setHover(false)}
                scale={hovered ? 1.1 : 1}
            >
                <Icosahedron args={[1, 0]} />
                <MeshDistortMaterial
                    color={color}
                    attach="material"
                    distort={0.3}
                    speed={2}
                    roughness={0.2}
                    metalness={0.8}
                />
            </mesh>
        </Float>
    );
}

export function Philosophy3D() {
    return (
        <div className="w-full h-[300px] md:h-full relative min-h-[300px]">
            <Canvas camera={{ position: [0, 0, 4] }}>
                <ambientLight intensity={0.5} />
                <pointLight position={[10, 10, 10]} intensity={1} />
                <Suspense fallback={null}>
                    <AnimatedCrystal />
                </Suspense>
            </Canvas>
        </div>
    );
}
