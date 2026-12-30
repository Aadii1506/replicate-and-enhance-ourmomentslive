"use client";

import { useEffect, useRef } from "react";

export function ConfettiBurst({ active, onDone }: { active: boolean; onDone?: () => void }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    if (!active) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const width = window.innerWidth;
    const height = window.innerHeight;
    canvas.width = width * dpr;
    canvas.height = height * dpr;
    canvas.style.width = `${width}px`;
    canvas.style.height = `${height}px`;
    ctx.scale(dpr, dpr);

    const colors = ["#c44b6c", "#e7a6b8", "#d4a359", "#7d4d8c", "#6fa6a3", "#f5d187", "#74223d"];
    const pieces = Array.from({ length: 125 }, () => ({
      x: width * (0.25 + Math.random() * 0.5),
      y: height * (0.3 + Math.random() * 0.22),
      vx: (Math.random() - 0.5) * 17,
      vy: -5 - Math.random() * 12,
      gravity: 0.21 + Math.random() * 0.12,
      drag: 0.985,
      rotation: Math.random() * Math.PI * 2,
      vr: (Math.random() - 0.5) * 0.24,
      size: 5 + Math.random() * 8,
      color: colors[Math.floor(Math.random() * colors.length)],
      shape: Math.random() > 0.35 ? "rect" : "circle",
      alpha: 1,
    }));

    let raf = 0;
    let ticks = 0;
    const draw = () => {
      ctx.clearRect(0, 0, width, height);
      let alive = 0;
      for (const p of pieces) {
        if (p.alpha <= 0.02) continue;
        alive++;
        p.vx *= p.drag;
        p.vy += p.gravity;
        p.x += p.vx;
        p.y += p.vy;
        p.rotation += p.vr;
        if (ticks > 55) p.alpha -= 0.016;
        ctx.save();
        ctx.globalAlpha = Math.max(0, p.alpha);
        ctx.translate(p.x, p.y);
        ctx.rotate(p.rotation);
        ctx.fillStyle = p.color;
        if (p.shape === "rect") {
          ctx.fillRect(-p.size / 2, -p.size / 3, p.size, p.size * 0.65);
        } else {
          ctx.beginPath();
          ctx.arc(0, 0, p.size / 2.5, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.restore();
      }
      ticks++;
      if (alive > 0 && ticks < 220) {
        raf = requestAnimationFrame(draw);
      } else {
        ctx.clearRect(0, 0, width, height);
        onDone?.();
      }
    };
    raf = requestAnimationFrame(draw);
    return () => cancelAnimationFrame(raf);
  }, [active, onDone]);

  if (!active) return null;
  return <canvas ref={canvasRef} className="pointer-events-none fixed inset-0 z-[120]" aria-hidden="true" />;
}
