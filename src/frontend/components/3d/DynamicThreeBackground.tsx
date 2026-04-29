"use client";

import dynamic from 'next/dynamic';
import { useState, useEffect } from 'react';

const ThreeBackground = dynamic(
  () => import('./ThreeBackground'),
  { ssr: false }
);

export function DynamicThreeBackground() {
  const [load, setLoad] = useState(false);

  useEffect(() => {
    // Wait until the browser is idle to load the heavy 3D background.
    // This prevents Three.js and GSAP from blocking the main thread during LCP/FCP.
    let handle: any;
    
    if (typeof window !== 'undefined' && 'requestIdleCallback' in window) {
      handle = (window as any).requestIdleCallback(() => setLoad(true), { timeout: 3000 });
    } else {
      handle = setTimeout(() => setLoad(true), 1500);
    }

    return () => {
      if (typeof window !== 'undefined' && 'requestIdleCallback' in window) {
        (window as any).cancelIdleCallback(handle);
      } else {
        clearTimeout(handle);
      }
    };
  }, []);

  if (!load) return null;

  return <ThreeBackground />;
}
