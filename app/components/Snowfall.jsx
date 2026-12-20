"use client";
import { useEffect, useRef } from "react";

export default function Snowfall() {
  const canvasRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");

    const resize = () => {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
    };
    resize();
    window.addEventListener("resize", resize);

    const count = window.innerWidth < 768 ? 35 : 70;
    const flakes = Array.from({ length: count }, () => {
      const r = Math.random() * 2.5 + 1; // 1px - 3.5px
      return {
        x: Math.random() * canvas.width,
        y: Math.random() * canvas.height,
        r,
        d: r * 0.25 + 0.25, // Kattaroq qor tezroq, kichigi sekinroq tushadi
        drift: Math.random() * 0.4 - 0.2,
        opacity: Math.random() * 0.4 + 0.25, // 0.25 - 0.65 oralig'ida shaffoflik
      };
    });

    let animationId;
    const draw = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);

      for (const f of flakes) {
        ctx.beginPath();
        ctx.arc(f.x, f.y, f.r, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(255, 255, 255, ${f.opacity})`;
        ctx.fill();

        f.y += f.d;
        f.x += f.drift + Math.sin(f.y * 0.01) * 0.25; // Yengil chayqalib tushish

        if (f.y > canvas.height) {
          f.y = -5;
          f.x = Math.random() * canvas.width;
        }
        if (f.x > canvas.width) f.x = 0;
        if (f.x < 0) f.x = canvas.width;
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
        zIndex: 50,
      }}
    />
  );
}
