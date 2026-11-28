"use client";

import React, { useEffect, useRef } from "react";

interface RainDrop {
  x: number;
  y: number;
  length: number;
  speed: number;
  width: number;
  bucket: 0 | 1 | 2;
}

export interface RainOverlayProps {
  count: number;
  theme: "dark" | "light";
  /** Vertical speed range in px per 60fps frame. */
  speed?: [number, number];
  /** Horizontal drift ratio relative to vertical speed (e.g. 0.16 = ~9deg slant). */
  slant?: number;
}

const BUCKET_STYLES = {
  dark: [
    "rgba(186, 230, 253, 0.16)",
    "rgba(165, 243, 252, 0.28)",
    "rgba(224, 242, 254, 0.42)",
  ],
  light: [
    "rgba(2, 132, 199, 0.15)",
    "rgba(14, 116, 144, 0.25)",
    "rgba(3, 105, 161, 0.36)",
  ],
} as const;

function randomBetween(min: number, max: number): number {
  return min + Math.random() * (max - min);
}

function createDrop(width: number, height: number, speedRange: [number, number], randomY: boolean): RainDrop {
  const depthRoll = Math.random();
  const bucket: 0 | 1 | 2 = depthRoll < 0.4 ? 0 : depthRoll < 0.8 ? 1 : 2;
  const depthScale = 0.72 + bucket * 0.22;

  return {
    x: randomBetween(-width * 0.15, width * 1.1),
    y: randomY ? randomBetween(-height, height) : randomBetween(-120, -20),
    length: randomBetween(16, 30) * depthScale,
    speed: randomBetween(speedRange[0], speedRange[1]) * depthScale,
    width: 0.85 + bucket * 0.3,
    bucket,
  };
}

/**
 * Lightweight directional 2D canvas rainfall for monsoon seasons.
 * Uses consistent wind slant (no random 360-degree rotation) and batched
 * stroke buckets so rain stays smooth behind glassmorphic cards.
 */
export function RainOverlay({
  count,
  theme,
  speed = [10, 16],
  slant = 0.16,
}: RainOverlayProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || count <= 0) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let width = window.innerWidth;
    let height = window.innerHeight;
    let dpr = Math.min(window.devicePixelRatio || 1, 2);

    const resize = () => {
      width = window.innerWidth;
      height = window.innerHeight;
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    resize();
    window.addEventListener("resize", resize);

    const drops: RainDrop[] = Array.from({ length: count }, () =>
      createDrop(width, height, speed, true),
    );

    const colors = BUCKET_STYLES[theme];
    let rafId = 0;
    let lastTime = performance.now();

    const tick = (now: number) => {
      // Clamp delta so switching browser tabs doesn't teleport drops
      const dt = Math.min((now - lastTime) / 16.667, 2.5);
      lastTime = now;

      ctx.clearRect(0, 0, width, height);
      ctx.lineCap = "round";

      for (let b = 0; b < 3; b++) {
        ctx.strokeStyle = colors[b];
        ctx.lineWidth = 0.9 + b * 0.3;
        ctx.beginPath();

        for (let i = 0; i < drops.length; i++) {
          const drop = drops[i];
          if (drop.bucket !== b) continue;

          const dy = drop.speed * dt;
          const dx = dy * slant;
          drop.x += dx;
          drop.y += dy;

          if (drop.y - drop.length > height || drop.x - drop.length > width * 1.15) {
            drop.x = randomBetween(-width * 0.15, width * 1.05);
            drop.y = randomBetween(-80, -10);
          }

          const tailX = drop.x - drop.length * slant;
          const tailY = drop.y - drop.length;
          ctx.moveTo(tailX, tailY);
          ctx.lineTo(drop.x, drop.y);
        }

        ctx.stroke();
      }

      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener("resize", resize);
    };
  }, [count, theme, speed, slant]);

  return (
    <canvas
      ref={canvasRef}
      data-testid="RainCanvas"
      style={{
        position: "fixed",
        inset: 0,
        width: "100vw",
        height: "100vh",
        pointerEvents: "none",
      }}
    />
  );
}
