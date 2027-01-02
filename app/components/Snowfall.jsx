"use client";
import { useEffect, useRef } from "react";

export default function Snowfall() {
  const canvasRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");

    const prefersReducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;
    if (prefersReducedMotion) return;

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

    const count = width < 768 ? 24 : 48;
    const flakes = Array.from({ length: count }, () => {
      const isSoftBackground = Math.random() < 0.75;
      const r = isSoftBackground
        ? Math.random() * 1.1 + 0.7
        : Math.random() * 1.2 + 1.6;
      const speed = isSoftBackground
        ? Math.random() * 0.25 + 0.16
        : Math.random() * 0.32 + 0.32;
      const opacity = isSoftBackground
        ? Math.random() * 0.18 + 0.12
        : Math.random() * 0.18 + 0.22;

      return {
        x: Math.random() * width,
        y: Math.random() * height,
        r,
        speed,
        phase: Math.random() * Math.PI * 2,
        swaySpeed: Math.random() * 0.008 + 0.004,
        swayAmp: isSoftBackground ? 0.18 : 0.32,
        opacity,
        tint: Math.random() < 0.3 ? "235, 244, 255" : "255, 255, 255",
      };
    });

    let animationId;
    const draw = () => {
      ctx.clearRect(0, 0, width, height);

      for (const f of flakes) {
        f.phase += f.swaySpeed;
        f.y += f.speed;
        f.x += Math.sin(f.phase) * f.swayAmp;

        const gradient = ctx.createRadialGradient(
          f.x,
          f.y,
          0,
          f.x,
          f.y,
          f.r * 1.8,
        );
        gradient.addColorStop(0, `rgba(${f.tint}, ${f.opacity})`);
        gradient.addColorStop(0.6, `rgba(${f.tint}, ${f.opacity * 0.35})`);
        gradient.addColorStop(1, `rgba(${f.tint}, 0)`);

        ctx.beginPath();
        ctx.arc(f.x, f.y, f.r * 1.8, 0, Math.PI * 2);
        ctx.fillStyle = gradient;
        ctx.fill();

        if (f.y - f.r * 2 > height) {
          f.y = -f.r * 2;
          f.x = Math.random() * width;
        }
        if (f.x > width + 10) f.x = -10;
        if (f.x < -10) f.x = width + 10;
      }

      animationId = requestAnimationFrame(draw);
    };

    draw();

    return () => {
      window.removeEventListener("resize", resize);
      cancelAnimationFrame(animationId);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      style={{
        position: "fixed",
        inset: 0,
        width: "100%",
        height: "100%",
        pointerEvents: "none",
        zIndex: 30,
      }}
    />
  );
}
