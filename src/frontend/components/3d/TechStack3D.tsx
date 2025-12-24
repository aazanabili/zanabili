"use client";

import { Canvas, useFrame } from "@react-three/fiber";
import { Float, Text, Html } from "@react-three/drei";
import { useMemo, useRef, useState, Suspense } from "react";
import * as THREE from "three";
import { useTheme } from "next-themes";

const technologies = [
    "React", "Next.js", "TypeScript", "Tailwind", "Node.js", "Three.js", "PostgreSQL", "GraphQL"
];

function FloatingText({ text, position }: { text: string, position: [number, number, number] }) {
    const mesh = useRef<THREE.Mesh>(null);
    const [hovered, setHover] = useState(false);
    const { theme } = useTheme();

    useFrame((state) => {
        if (mesh.current) {
            // Look at camera
            mesh.current.lookAt(state.camera.position);
        }
    });

    const color = theme === 'dark' ? (hovered ? "#ffffff" : "#cccccc") : (hovered ? "#000000" : "#555555");

    return (
        <Float floatIntensity={2} rotationIntensity={1}>
            <group position={position}
                onPointerOver={() => setHover(true)}
                onPointerOut={() => setHover(false)}>
                <Text
                    ref={mesh}
                    fontSize={0.5}
                    color={color}
                    anchorX="center"
                    anchorY="middle"
                    font="/fonts/GeistMono-Bold.otf" // Fallback to default if not found
                >
                    {text}
                </Text>
            </group>
        </Float>
    );
}

function Cloud({ count = 8, radius = 4 }) {
    const words = useMemo(() => {
        const temp = [];
        const phi = Math.PI * (3 - Math.sqrt(5)); // golden angle
        for (let i = 0; i < count; i++) {
            const y = 1 - (i / (count - 1)) * 2; // y goes from 1 to -1
            const radiusAtY = Math.sqrt(1 - y * y); // radius at y
            const theta = phi * i; // golden angle increment
            const x = Math.cos(theta) * radiusAtY;
            const z = Math.sin(theta) * radiusAtY;
            temp.push({
                pos: new THREE.Vector3(x * radius, y * radius, z * radius),
                text: technologies[i % technologies.length]
            });
        }
        return temp;
    }, [count, radius]);

    return (
        <>
            {words.map((word, i) => (
                <FloatingText key={i} text={word.text} position={[word.pos.x, word.pos.y, word.pos.z]} />
            ))}
        </>
    );
}

export function TechStack3D() {
    return (
        <div className="w-full h-[400px] relative">
            <Canvas camera={{ position: [0, 0, 8], fov: 50 }} dpr={[1, 2]}>
                <ambientLight intensity={0.5} />
                <pointLight position={[10, 10, 10]} />
                <Suspense fallback={null}>
                    <Cloud count={12} radius={3.5} />
                </Suspense>
            </Canvas>
        </div>
    );
}
