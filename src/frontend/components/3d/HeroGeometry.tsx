"use client";

import { Canvas, useFrame } from "@react-three/fiber";
import { Float, MeshDistortMaterial, Sphere, Torus, Octahedron } from "@react-three/drei";
import { Suspense, useRef, useState } from "react";
import * as THREE from "three";

function AnimatedShape(props: any) {
    const mesh = useRef<THREE.Mesh>(null);
    const [hovered, setHover] = useState(false);

    useFrame((state) => {
        if (mesh.current) {
            mesh.current.rotation.x = state.clock.getElapsedTime() * 0.2;
            mesh.current.rotation.y = state.clock.getElapsedTime() * 0.3;
        }
    });

    return (
        <Float speed={2} rotationIntensity={0.5} floatIntensity={1}>
            <mesh
                {...props}
                ref={mesh}
                onPointerOver={() => setHover(true)}
                onPointerOut={() => setHover(false)}
                scale={hovered ? 1.2 : 1}
            >
                <octahedronGeometry args={[1.5, 0]} />
                <MeshDistortMaterial
                    color={hovered ? "#3b82f6" : "#6366f1"}
                    speed={2}
                    distort={0.4}
                    radius={1}
                />
            </mesh>
        </Float>
    );
}

export function HeroGeometry() {
    return (
        <div className="absolute inset-0 z-0 flex items-center justify-center opacity-30 pointer-events-none md:pointer-events-auto">
            <Canvas>
                <ambientLight intensity={0.5} />
                <directionalLight position={[2, 5, 2]} intensity={1} />
                <Suspense fallback={null}>
                    <AnimatedShape position={[3, 0, -2]} />
                    <AnimatedShape position={[-3, 2, -5]} scale={0.5} />
                </Suspense>
            </Canvas>
        </div>
    );
}
