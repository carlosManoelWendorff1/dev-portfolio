"use client";

import { useEffect, useRef } from "react";

// tiny internal resolution, scaled up with pixelated rendering
const W = 192;
const H = 108;
const GROUND = 84; // default roof height (y of the roof top)
const PX = 40; // runner's fixed x
const GRAVITY = 520;
const JUMP = -190;
const SPEED = 62; // px per second

type Roof = { x: number; w: number; y: number; crate: number | null };

/**
 * "Attract mode" mini-game for the main menu: an original night rooftop runner that plays itself,
 * like a demo loop on an old console. It jumps gaps and crates, now and then misses (GAME OVER) and starts again.
 * Not interactive on purpose; it is decoration. Frozen on one frame under reduced motion.
 */
export default function PsxDemo({ label, running }: { label: string; running: boolean }) {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const ctx = ref.current?.getContext("2d");
    if (!ctx) return;
    const font = getComputedStyle(document.documentElement).getPropertyValue("--font-vt323").trim() || "monospace";

    let seed = 11;
    const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;

    // far skyline (parallax), generated once
    const skyline = Array.from({ length: 14 }, (_, i) => ({ x: i * 18, w: 12 + rnd() * 8, h: 18 + rnd() * 30, lit: Math.floor(rnd() * 4) }));

    let roofs: Roof[] = [];
    let y = 0;
    let vy = 0;
    let score = 0;
    let dead = 0; // seconds since game over, 0 = alive
    let t = 0;

    const nextRoof = (x: number): Roof => {
      const w = 50 + rnd() * 70;
      return { x, w, y: GROUND - Math.floor(rnd() * 3) * 6, crate: rnd() < 0.55 ? 15 + rnd() * (w - 30) : null };
    };
    const reset = () => {
      roofs = [{ x: 0, w: 120, y: GROUND, crate: null }];
      while (roofs.length < 6) {
        const last = roofs[roofs.length - 1];
        roofs.push(nextRoof(last.x + last.w + 14 + rnd() * 10));
      }
      y = GROUND;
      vy = 0;
      score = 0;
      dead = 0;
    };
    reset();

    const roofAt = (x: number) => roofs.find((r) => x >= r.x && x <= r.x + r.w);

    const step = (dt: number) => {
      t += dt;
      if (dead) {
        dead += dt;
        y += vy * dt;
        vy += GRAVITY * dt;
        if (dead > 1.8) reset();
        return;
      }
      const dx = SPEED * dt;
      roofs.forEach((r) => (r.x -= dx));
      if (roofs[0].x + roofs[0].w < -10) {
        roofs.shift();
        const last = roofs[roofs.length - 1];
        roofs.push(nextRoof(last.x + last.w + 14 + rnd() * 10));
      }
      score += dt * 10;

      const under = roofAt(PX + 3);
      const onGround = under && Math.abs(y - under.y) < 0.5 && vy >= 0;
      if (onGround) {
        // "player" logic: look a few pixels ahead for an edge, a crate or a higher roof
        const ahead = roofAt(PX + 18);
        const crateAhead = under.crate !== null && under.x + under.crate - PX > 4 && under.x + under.crate - PX < 16;
        const edgeAhead = !ahead || (ahead !== under && ahead.y < under.y);
        // sometimes the "player" hesitates and misses, like a real person
        if ((crateAhead || edgeAhead) && rnd() > 0.012) vy = JUMP;
      }
      vy += GRAVITY * dt;
      y += vy * dt;

      const land = roofAt(PX + 3);
      if (land && vy >= 0 && y >= land.y && y - vy * dt <= land.y + 1) {
        y = land.y;
        vy = 0;
      }
      const crateHit = land && land.crate !== null && Math.abs(land.x + land.crate - (PX + 3)) < 4 && y > land.y - 6;
      if (crateHit || y > H + 10 || (land && y > land.y + 2)) {
        dead = 0.001;
        vy = -120;
      }
    };

    const draw = () => {
      const g = ctx.createLinearGradient(0, 0, 0, H);
      g.addColorStop(0, "#0B1A33");
      g.addColorStop(1, "#04070F");
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, W, H);
      // moon + stars
      ctx.fillStyle = "#E4EAF4";
      ctx.beginPath();
      ctx.arc(160, 20, 7, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = "#8A93A6";
      for (let i = 0; i < 12; i++) ctx.fillRect((i * 37) % W, (i * 23) % 40, 1, 1);
      // far skyline, slow parallax
      const off = (t * SPEED * 0.25) % (18 * 14);
      skyline.forEach((b) => {
        const x = ((b.x - off + 18 * 14) % (18 * 14)) - 18;
        ctx.fillStyle = "#14213C";
        ctx.fillRect(Math.round(x), H - 24 - b.h, Math.round(b.w), b.h + 24);
        ctx.fillStyle = "#FFC845";
        for (let k = 0; k < b.lit; k++) ctx.fillRect(Math.round(x) + 3 + (k % 2) * 5, H - 20 - b.h + 6 + k * 7, 2, 2);
      });
      // rooftops + crates
      roofs.forEach((r) => {
        ctx.fillStyle = "#1E2A44";
        ctx.fillRect(Math.round(r.x), r.y, Math.round(r.w), H - r.y);
        ctx.fillStyle = "#3A4A6A";
        ctx.fillRect(Math.round(r.x), r.y, Math.round(r.w), 2);
        if (r.crate !== null) {
          const cx = Math.round(r.x + r.crate) - 3;
          ctx.fillStyle = "#6B4A36";
          ctx.fillRect(cx, r.y - 6, 7, 6);
          ctx.fillStyle = "#4A3226";
          ctx.fillRect(cx, r.y - 4, 7, 1);
        }
      });
      // runner: 2-frame run cycle, tucked pose in the air
      const py = Math.round(y) - 9;
      const air = vy !== 0 && !dead;
      const frame = Math.floor(t * 10) % 2;
      ctx.fillStyle = "#EDEAE0";
      ctx.fillRect(PX + 1, py, 4, 3); // head
      ctx.fillStyle = "#FF4A3D";
      ctx.fillRect(PX, py + 3, 6, 3); // jacket
      ctx.fillStyle = "#EDEAE0";
      if (air) ctx.fillRect(PX + 1, py + 6, 4, 2);
      else {
        ctx.fillRect(PX + (frame ? 0 : 1), py + 6, 2, 3);
        ctx.fillRect(PX + (frame ? 4 : 3), py + 6, 2, 3);
      }
      // HUD
      ctx.font = `10px ${font}`;
      ctx.textBaseline = "top";
      ctx.fillStyle = "#EDEAE0";
      ctx.fillText(`1P ${String(Math.floor(score)).padStart(5, "0")}`, 4, 3);
      if (Math.floor(t * 2) % 2) {
        ctx.fillStyle = "#FFC845";
        ctx.fillText("DEMO", W - 26, 3);
      }
      if (dead) {
        ctx.fillStyle = "rgba(4,7,15,0.6)";
        ctx.fillRect(0, 44, W, 18);
        ctx.fillStyle = "#FF4A3D";
        ctx.font = `14px ${font}`;
        ctx.fillText("GAME OVER", W / 2 - 27, 46);
      }
    };

    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let raf = 0;
    let last = performance.now();
    const loop = (now: number) => {
      step(Math.min(0.05, (now - last) / 1000));
      last = now;
      draw();
      raf = requestAnimationFrame(loop);
    };
    if (still || !running) {
      step(0.5);
      draw();
    } else raf = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(raf);
  }, [running]);

  return (
    <canvas
      ref={ref}
      width={W}
      height={H}
      role="img"
      aria-label={label}
      className="aspect-video w-full border border-[var(--psx-muted)]/40 [image-rendering:pixelated]"
    />
  );
}
