"use client";

import { useRef, useMemo, useEffect, useState } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { useTheme } from "next-themes";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

function Scene() {
    const { resolvedTheme } = useTheme();
    const isDark = resolvedTheme === "dark";

    // Colors from snippet
    const fogColor = isDark ? "#050505" : "#f0f4f8";
    const mainShapeColor = isDark ? "#00f2ea" : "#2563eb";
    const particleColor = isDark ? "#ff0050" : "#dc2626";
    const ringColor = isDark ? "#444444" : "#94a3b8";

    // Mouse tracking ref
    const mouse = useRef({ x: 0, y: 0 });

    useEffect(() => {
        gsap.registerPlugin(ScrollTrigger);

        const handleMouseMove = (event: MouseEvent) => {
            mouse.current.x = (event.clientX - window.innerWidth / 2);
            mouse.current.y = (event.clientY - window.innerHeight / 2);
        };

        window.addEventListener("mousemove", handleMouseMove);
        return () => window.removeEventListener("mousemove", handleMouseMove);
    }, []);

    // Icosahedron
    const meshRef = useRef<THREE.Mesh>(null);

    // Particles
    const particlesRef = useRef<THREE.Points>(null);
    const particleCount = 700;

    const particlesPosition = useMemo(() => {
        const positions = new Float32Array(particleCount * 3);
        const spread = 40; // Increased spread
        for (let i = 0; i < particleCount; i++) {
            positions[i * 3] = (Math.random() - 0.5) * spread;
            positions[i * 3 + 1] = (Math.random() - 0.5) * spread;
            positions[i * 3 + 2] = (Math.random() - 0.5) * spread;
        }
        return positions;
    }, []);

    // Torus Ring
    const ringRef = useRef<THREE.Mesh>(null);

    // GSAP Scroll Interaction
    useEffect(() => {
        const trigger = ScrollTrigger.create({
            trigger: "body",
            start: "top top",
            end: "bottom bottom",
            onUpdate: (self) => {
                const progress = self.progress;
                // Accelerate rotation or camera movement
                if (meshRef.current) {
                    meshRef.current.rotation.z += progress * 0.05;
                }
            }
        });

        return () => trigger.kill();
    }, []);

    useFrame((state) => {
        const elapsedTime = state.clock.getElapsedTime();
        const progress = ScrollTrigger.getAll()[0]?.progress || 0;

        // Rotation slows down during zoom (progress increases)
        if (meshRef.current) {
            meshRef.current.rotation.y += 0.05 * ((mouse.current.x * 0.001) - meshRef.current.rotation.y);
            meshRef.current.rotation.x += 0.05 * ((mouse.current.y * 0.001) - meshRef.current.rotation.x);
            // Slower base rotation that decreses slightly with progress
            meshRef.current.rotation.z += 0.001 * (1 - progress * 0.5);
        }

        if (particlesRef.current) {
            particlesRef.current.rotation.y = -mouse.current.x * 0.0002;
            particlesRef.current.rotation.x = -mouse.current.y * 0.0002;
            particlesRef.current.position.y = Math.sin(elapsedTime * 0.5) * 0.5;
        }

        if (ringRef.current) {
            ringRef.current.rotation.z += 0.001;
            ringRef.current.rotation.x = (Math.PI / 2) + (Math.sin(elapsedTime * 0.2) * 0.2);
        }

        // Camera distance based on scroll: 20 -> 10
        state.camera.position.z = 20 - (progress * 10);
    });

    return (
        <>
            <fog attach="fog" args={[fogColor, 0.002]} />

            {/* Main Shape */}
            <mesh ref={meshRef}>
                <icosahedronGeometry args={[10, 1]} />
                <meshBasicMaterial
                    color={new THREE.Color(mainShapeColor)}
                    wireframe
                    transparent
                    opacity={isDark ? 0.15 : 0.4}
                />
            </mesh>

            {/* Particles */}
            <points ref={particlesRef}>
                <bufferGeometry>
                    <bufferAttribute
                        attach="attributes-position"
                        count={particleCount}
                        array={particlesPosition}
                        itemSize={3}
                        args={[particlesPosition, 3]}
                    />
                </bufferGeometry>
                <pointsMaterial
                    size={isDark ? 0.05 : 0.08}
                    color={new THREE.Color(particleColor)}
                    transparent
                    opacity={0.8}
                    blending={isDark ? THREE.AdditiveBlending : THREE.NormalBlending}
                />
            </points>

            {/* Ring */}
            <mesh ref={ringRef} rotation={[Math.PI / 2, Math.PI / 6, 0]}>
                <torusGeometry args={[15, 0.02, 16, 100]} />
                <meshBasicMaterial color={ringColor} transparent opacity={isDark ? 0.3 : 0.5} />
            </mesh>
        </>
    );
}

export default function ThreeBackground() {
    const [mounted, setMounted] = useState(false);
    const [isMobile, setIsMobile] = useState(false);

    useEffect(() => {
        setMounted(true);
        const checkMobile = () => {
            setIsMobile(window.innerWidth < 768);
        };
        checkMobile();
        window.addEventListener("resize", checkMobile);
        return () => window.removeEventListener("resize", checkMobile);
    }, []);

    if (!mounted || isMobile) return null;

    return (
        <div className="fixed inset-0 z-[-1] pointer-events-none opacity-60 transition-colors duration-500">
            <Canvas camera={{ position: [0, 0, 20], fov: 75 }}>
                <Scene />
            </Canvas>
        </div>
    );
}
