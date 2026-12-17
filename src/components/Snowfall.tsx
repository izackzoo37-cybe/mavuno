import { useEffect, useRef } from "react";

type Kind = "dot" | "crystal";

interface Flake {
  kind: Kind;
  x: number;
  y: number;
  size: number;
  speed: number;
  drift: number;
  phase: number;
  rotation: number;
  spin: number;
  opacity: number;
}

const SPRITE = 96; // px, drawn once then scaled per flake

// A six-armed snowflake crystal with side branches, like a classic winter
// illustration. Drawn once to an offscreen canvas and reused for every flake.
function makeCrystalSprite(): HTMLCanvasElement {
  const c = document.createElement("canvas");
  c.width = c.height = SPRITE;
  const g = c.getContext("2d")!;
  const mid = SPRITE / 2;
  const arm = SPRITE * 0.4;

  g.translate(mid, mid);
  g.strokeStyle = "#ffffff";
  g.lineCap = "round";
  // Soft blue shadow so white flakes still show on the site's cream sections.
  g.shadowColor = "rgba(40, 90, 140, 0.55)";
  g.shadowBlur = 5;

  for (let i = 0; i < 6; i++) {
    g.save();
    g.rotate((Math.PI / 3) * i);
    g.lineWidth = SPRITE * 0.045;
    g.beginPath();
    g.moveTo(0, 0);
    g.lineTo(0, -arm);
    g.stroke();

    g.lineWidth = SPRITE * 0.035;
    for (const [at, len] of [
      [0.35, 0.22],
      [0.6, 0.18],
      [0.82, 0.11],
    ]) {
      const y = -arm * at;
      const l = arm * len;
      g.beginPath();
      g.moveTo(0, y);
      g.lineTo(-l * 0.8, y - l);
      g.moveTo(0, y);
      g.lineTo(l * 0.8, y - l);
      g.stroke();
    }
    g.restore();
  }

  g.beginPath();
  g.arc(0, 0, SPRITE * 0.05, 0, Math.PI * 2);
  g.fillStyle = "#ffffff";
  g.fill();
  return c;
}

// A soft round snow dot with a faint glow.
function makeDotSprite(): HTMLCanvasElement {
  const c = document.createElement("canvas");
  c.width = c.height = SPRITE;
  const g = c.getContext("2d")!;
  const mid = SPRITE / 2;
  const grad = g.createRadialGradient(mid, mid, 0, mid, mid, mid);
  grad.addColorStop(0, "rgba(255,255,255,1)");
  grad.addColorStop(0.45, "rgba(255,255,255,0.95)");
  grad.addColorStop(0.6, "rgba(170,205,235,0.5)");
  grad.addColorStop(1, "rgba(150,190,230,0)");
  g.fillStyle = grad;
  g.fillRect(0, 0, SPRITE, SPRITE);
  return c;
}

// Seasonal falling-snow overlay on a single <canvas>: clicks pass through,
// it pauses when the tab is hidden, and it is skipped for reduced motion.
export default function Snowfall() {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !ctx) return;

    const crystal = makeCrystalSprite();
    const dot = makeDotSprite();

    let width = 0;
    let height = 0;
    let flakes: Flake[] = [];
    let frame = 0;
    let last = performance.now();

    function makeFlake(randomY: boolean): Flake {
      // Roughly 1 in 4 flakes is a crystal; a few of those are large.
      const kind: Kind = Math.random() < 0.25 ? "crystal" : "dot";
      const size =
        kind === "crystal"
          ? Math.random() < 0.15
            ? 46 + Math.random() * 26 // occasional big foreground crystal
            : 18 + Math.random() * 18
          : 6 + Math.random() * 10;
      // Bigger flakes are "closer", so they fall a little faster.
      const speed = 20 + size * 0.9 + Math.random() * 22;
      return {
        kind,
        x: Math.random() * width,
        y: randomY ? Math.random() * height : -size,
        size,
        speed,
        drift: 10 + Math.random() * 22,
        phase: Math.random() * Math.PI * 2,
        rotation: Math.random() * Math.PI * 2,
        spin: (Math.random() - 0.5) * 0.8,
        opacity: kind === "crystal" ? 0.75 + Math.random() * 0.25 : 0.6 + Math.random() * 0.4,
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
      const target = Math.min(180, Math.round(width / 8));
      flakes = Array.from({ length: target }, () => makeFlake(true));
    }

    function draw(now: number) {
      const dt = Math.min((now - last) / 1000, 0.05);
      last = now;
      ctx!.clearRect(0, 0, width, height);

      for (const f of flakes) {
        f.y += f.speed * dt;
        f.phase += dt * 0.8;
        f.rotation += f.spin * dt;
        if (f.y > height + f.size) Object.assign(f, makeFlake(false));

        const x = f.x + Math.sin(f.phase) * f.drift;
        const half = f.size / 2;
        ctx!.globalAlpha = f.opacity;
        if (f.kind === "crystal") {
          ctx!.save();
          ctx!.translate(x, f.y);
          ctx!.rotate(f.rotation);
          ctx!.drawImage(crystal, -half, -half, f.size, f.size);
          ctx!.restore();
        } else {
          ctx!.drawImage(dot, x - half, f.y - half, f.size, f.size);
        }
      }
      ctx!.globalAlpha = 1;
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
