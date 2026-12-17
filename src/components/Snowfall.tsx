import { useEffect, useRef } from "react";

interface Flake {
  x: number;
  y: number;
  r: number;
  speed: number;
  drift: number;
  phase: number;
  opacity: number;
}

// Seasonal falling-snow overlay. Drawn on a single <canvas> so it stays cheap:
// no DOM nodes per flake, clicks pass straight through, it pauses when the tab
// is hidden, and it is skipped entirely for visitors who prefer reduced motion.
export default function Snowfall() {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !ctx) return;

    let width = 0;
    let height = 0;
    let flakes: Flake[] = [];
    let frame = 0;
    let last = performance.now();

    function makeFlake(randomY: boolean): Flake {
      return {
        x: Math.random() * width,
        y: randomY ? Math.random() * height : -10,
        r: 1.2 + Math.random() * 2.8,
        speed: 22 + Math.random() * 45, // px per second
        drift: 8 + Math.random() * 18,
        phase: Math.random() * Math.PI * 2,
        opacity: 0.55 + Math.random() * 0.4,
      };
    }

    function resize() {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = window.innerWidth;
      height = window.innerHeight;
      canvas!.width = width * dpr;
      canvas!.height = height * dpr;
      canvas!.style.width = `${width}px`;
      canvas!.style.height = `${height}px`;
      ctx!.setTransform(dpr, 0, 0, dpr, 0, 0);
      // Fewer flakes on phones, capped on large screens.
      const target = Math.min(110, Math.round(width / 14));
      flakes = Array.from({ length: target }, () => makeFlake(true));
    }

    function draw(now: number) {
      const dt = Math.min((now - last) / 1000, 0.05);
      last = now;
      ctx!.clearRect(0, 0, width, height);
      for (const f of flakes) {
        f.y += f.speed * dt;
        f.phase += dt;
        const x = f.x + Math.sin(f.phase) * f.drift;
        if (f.y > height + 10) Object.assign(f, makeFlake(false));
        ctx!.beginPath();
        ctx!.arc(x, f.y, f.r, 0, Math.PI * 2);
        // White flake with a faint green edge so it still reads on cream sections.
        ctx!.fillStyle = `rgba(255,255,255,${f.opacity})`;
        ctx!.fill();
        ctx!.strokeStyle = `rgba(28,74,50,${f.opacity * 0.18})`;
        ctx!.lineWidth = 0.6;
        ctx!.stroke();
      }
      frame = requestAnimationFrame(draw);
    }

    function onVisibility() {
      if (document.hidden) {
        cancelAnimationFrame(frame);
      } else {
        last = performance.now();
        frame = requestAnimationFrame(draw);
      }
    }

    resize();
    frame = requestAnimationFrame(draw);
    window.addEventListener("resize", resize);
    document.addEventListener("visibilitychange", onVisibility);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("resize", resize);
      document.removeEventListener("visibilitychange", onVisibility);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-[45]"
    />
  );
}
