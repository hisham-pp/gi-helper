"use client";

import React, { useEffect, useMemo, useState } from "react";
import { useTheme } from "next-themes";
import Snowfall from "react-snowfall";
import { usePrefersReducedMotion } from "@/lib/hooks";
import {
  getSeasonParticleImages,
  resolveSeasonVisuals,
  useSeason,
} from "@/lib/season";
import { RainOverlay } from "./RainOverlay";

export function BackgroundEffects() {
  const { season, climateProfile, mounted } = useSeason();
  const { resolvedTheme } = useTheme();
  const activeTheme = resolvedTheme === "light" ? "light" : "dark";
  const reducedMotion = usePrefersReducedMotion();
  const [isMobile, setIsMobile] = useState(false);
  const [modalOpen, setModalOpen] = useState(false);
  const [particles, setParticles] = useState<
    Array<{
      id: number;
      size: number;
      left: number;
      duration: number;
      delay: number;
      color: string;
      swayDuration: number;
      swayType: string;
    }>
  >([]);

  const visuals = useMemo(
    () => resolveSeasonVisuals(season, climateProfile),
    [season, climateProfile],
  );

  const particleImages = useMemo(
    () => getSeasonParticleImages(visuals.particleMode, visuals.id, activeTheme),
    [visuals.particleMode, visuals.id, activeTheme],
  );

  // Track mobile viewport width so glass blur stays smooth on phones
  useEffect(() => {
    const mq = window.matchMedia("(max-width: 640px)");
    setIsMobile(mq.matches);
    const handleChange = () => setIsMobile(mq.matches);
    mq.addEventListener("change", handleChange);
    return () => mq.removeEventListener("change", handleChange);
  }, []);

  // Pause Snowfall canvas drawing while a modal's blurred backdrop covers the screen
  useEffect(() => {
    const root = document.documentElement;
    setModalOpen(root.hasAttribute("data-modal-open"));
    const observer = new MutationObserver(() => {
      setModalOpen(root.hasAttribute("data-modal-open"));
    });
    observer.observe(root, { attributes: true, attributeFilter: ["data-modal-open"] });
    return () => observer.disconnect();
  }, []);

  // Preload the seasonal/regional backdrop before swapping body::before's image
  useEffect(() => {
    if (!mounted) return;
    const root = document.documentElement;
    let cancelled = false;
    const img = new Image();
    img.onload = () => {
      if (!cancelled) {
        root.style.setProperty("--season-bg-image", `url("${visuals.backdropUrl}")`);
      }
    };
    img.src = visuals.backdropUrl;
    return () => {
      cancelled = true;
    };
  }, [mounted, visuals.backdropUrl]);

  // Ethereal floating motes tinted to the active season/region palette
  useEffect(() => {
    if (!mounted || reducedMotion) {
      setParticles([]);
      return;
    }

    // Fewer motes when Snowfall is also active, and fewer still on phones
    const baseCount = visuals.particleMode === "motes" ? 28 : 14;
    const count = isMobile ? Math.round(baseCount * 0.5) : baseCount;
    const colors = visuals.moteColors;
    const newParticles = [];

    for (let i = 0; i < count; i++) {
      newParticles.push({
        id: i,
        size: Math.random() * 25 + 10, // 10px to 35px
        left: Math.random() * 100, // 0% to 100%
        duration: Math.random() * 30 + 20, // 20s to 50s
        delay: Math.random() * 15,
        color: colors[Math.floor(Math.random() * colors.length)],
        swayDuration: Math.random() * 4 + 3, // 3s to 7s
        swayType: Math.random() > 0.5 ? "anim-sway-left" : "anim-sway-right",
      });
    }
    setParticles(newParticles);
  }, [mounted, reducedMotion, isMobile, visuals.moteColors, visuals.particleMode]);

  // While the page scrolls, the glass already has to re-blur what passes under
  // it: freezing the background (motes and pan) until scrolling stops keeps
  // scrolling smooth
  useEffect(() => {
    const root = document.documentElement;
    let timer: ReturnType<typeof setTimeout> | undefined;
    const handleScroll = () => {
      if (timer === undefined) root.setAttribute("data-scrolling", "");
      else clearTimeout(timer);
      timer = setTimeout(() => {
        root.removeAttribute("data-scrolling");
        timer = undefined;
      }, 150);
    };
    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => {
      window.removeEventListener("scroll", handleScroll);
      if (timer !== undefined) clearTimeout(timer);
      root.removeAttribute("data-scrolling");
    };
  }, []);

  const activeSnowfallCount = isMobile
    ? Math.max(10, Math.round(visuals.particleCount * 0.5))
    : visuals.particleCount;

  return (
    <>
      <style suppressHydrationWarning>{`
        @keyframes float-up {
          0% { transform: translateY(0); opacity: 0; }
          10% { opacity: 1; }
          90% { opacity: 1; }
          100% { transform: translateY(-120vh); opacity: 0; }
        }
        @keyframes sway-left {
          0%, 100% { transform: translateX(-40px); }
          50% { transform: translateX(40px); }
        }
        @keyframes sway-right {
          0%, 100% { transform: translateX(40px); }
          50% { transform: translateX(-40px); }
        }
        .anim-float-up {
          animation-name: float-up;
          animation-timing-function: linear;
          animation-iteration-count: infinite;
        }
        .anim-sway-left {
          animation-name: sway-left;
          animation-timing-function: ease-in-out;
          animation-iteration-count: infinite;
        }
        .anim-sway-right {
          animation-name: sway-right;
          animation-timing-function: ease-in-out;
          animation-iteration-count: infinite;
        }
        /* Hidden under a modal's blurred backdrop: freezing the motes
           spares the GPU re-blurring the whole screen every frame. Same while
           scrolling (data-scrolling, set above). */
        html[data-modal-open] .anim-float-up,
        html[data-modal-open] .anim-sway-left,
        html[data-modal-open] .anim-sway-right,
        html[data-scrolling] .anim-float-up,
        html[data-scrolling] .anim-sway-left,
        html[data-scrolling] .anim-sway-right {
          animation-play-state: paused;
        }
      `}</style>
      <div
        className="pointer-events-none fixed inset-0 overflow-hidden"
        style={{ zIndex: 0 }}
      >
        {/* Seasonal snow / leaf / petal / sunlit mote canvas via react-snowfall,
            plus dedicated directional rain canvas for monsoon */}
        {mounted && !reducedMotion && !modalOpen && visuals.particleCount > 0 && (
          visuals.particleMode === "rain" ? (
            <RainOverlay
              key={`${visuals.id}-${activeTheme}`}
              count={activeSnowfallCount}
              theme={activeTheme}
              speed={visuals.speed}
              slant={visuals.wind[0]}
            />
          ) : (
            <Snowfall
              key={`${visuals.id}-${activeTheme}`}
              snowflakeCount={activeSnowfallCount}
              images={particleImages}
              speed={visuals.speed}
              wind={visuals.wind}
              radius={visuals.radius}
              rotationSpeed={visuals.rotationSpeed}
              opacity={visuals.opacity}
              enable3DRotation={visuals.enable3DRotation}
              color={visuals.particleColor[activeTheme]}
              style={{
                position: "fixed",
                inset: 0,
                width: "100vw",
                height: "100vh",
                pointerEvents: "none",
              }}
            />
          )
        )}

        {/* Ethereal Floating Motes */}
        {particles.map((p) => (
          <div
            key={p.id}
            className="anim-float-up absolute opacity-0"
            style={{
              left: `${p.left}%`,
              bottom: "-10%",
              animationDuration: `${p.duration}s`,
              animationDelay: `${p.delay}s`,
            }}
          >
            <div
              className={`rounded-full ${p.swayType as string}`}
              style={{
                width: `${p.size}px`,
                height: `${p.size}px`,
                // The gradient's fade gives the soft edge; a blur() filter on
                // each moving mote cost far more than it showed
                background: `radial-gradient(circle, rgba(${p.color}, 0.6) 0%, rgba(${p.color}, 0.2) 40%, rgba(${p.color}, 0) 70%)`,
                animationDuration: `${p.swayDuration}s`,
                animationDelay: `${p.delay}s`,
              }}
            />
          </div>
        ))}
      </div>
    </>
  );
}
