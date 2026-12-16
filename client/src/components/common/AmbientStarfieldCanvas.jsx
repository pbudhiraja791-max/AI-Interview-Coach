import React, { useEffect, useRef } from 'react';

/**
 * Full-page ambient cosmic starfield & subtle soft-focus bokeh layer.
 * Fixed behind all pages so scrolling through the site reveals continuous
 * drifting stars and gentle parallax depth matching the hero wave.
 */
export default function AmbientStarfieldCanvas({ paused = false }) {
  const canvasRef = useRef(null);
  const pausedRef = useRef(paused);

  useEffect(() => {
    pausedRef.current = paused;
  }, [paused]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    let width = window.innerWidth;
    let height = window.innerHeight;
    let dpr = Math.min(window.devicePixelRatio || 1, 2);

    const resize = () => {
      width = window.innerWidth;
      height = window.innerHeight;
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    resize();
    window.addEventListener('resize', resize);

    const pointer = { x: 0, y: 0, tx: 0, ty: 0 };
    const handlePointerMove = (e) => {
      pointer.tx = (e.clientX / Math.max(1, width) - 0.5) * 2;
      pointer.ty = (e.clientY / Math.max(1, height) - 0.5) * 2;
    };
    window.addEventListener('pointermove', handlePointerMove, { passive: true });

    let smoothScrollY = window.scrollY || 0;

    // Deterministic organic distribution across full viewport
    const rand = (seed) => {
      const x = Math.sin(seed * 12.9898 + 78.233) * 43758.5453;
      return x - Math.floor(x);
    };

    // 130 crisp twinkling stars + 18 dreamy background bokeh orbs
    const STARS = 130;
    const stars = Array.from({ length: STARS }, (_, i) => {
      const tint = rand(i * 5.71);
      return {
        x: rand(i * 1.13 + 0.4),
        y: rand(i * 2.47 + 0.9),
        depth: 0.25 + rand(i * 3.81) * 0.75,
        r: 0.65 + Math.pow(rand(i * 4.93), 1.8) * 1.65,
        vx: (rand(i * 6.17) - 0.5) * 0.008,
        vy: -(0.004 + rand(i * 7.29) * 0.009),
        phase: rand(i * 8.43) * Math.PI * 2,
        twinkleSpeed: 0.9 + rand(i * 9.61) * 1.6,
        alpha: 0.25 + rand(i * 10.77) * 0.6,
        color:
          tint < 0.35
            ? '186, 230, 253'
            : tint < 0.65
            ? '199, 210, 254'
            : '248, 250, 252',
      };
    });

    const ORBS = 18;
    const orbs = Array.from({ length: ORBS }, (_, i) => {
      const tint = rand(i * 3.31 + 12);
      return {
        x: rand(i * 2.19 + 4),
        y: rand(i * 4.13 + 8),
        depth: 0.4 + rand(i * 6.07) * 0.6,
        r: 18 + rand(i * 7.89) * 34,
        vx: (rand(i * 9.11) - 0.5) * 0.01,
        vy: -(0.006 + rand(i * 11.43) * 0.008),
        phase: rand(i * 13.71) * Math.PI * 2,
        alpha: 0.035 + rand(i * 15.23) * 0.065,
        color: tint < 0.5 ? '96, 165, 250' : '165, 180, 252',
      };
    });

    let elapsed = 0;
    let lastNow = performance.now();
    let animId = 0;

    const wrap01 = (v) => {
      const r = v % 1;
      return r < 0 ? r + 1 : r;
    };

    const draw = (now) => {
      const dt = Math.min((now - lastNow) / 1000, 0.05);
      lastNow = now;

      if (!pausedRef.current && !prefersReduced) {
        elapsed += dt;
      }

      pointer.x += (pointer.tx - pointer.x) * 0.04;
      pointer.y += (pointer.ty - pointer.y) * 0.04;
      const targetScroll = window.scrollY || 0;
      smoothScrollY += (targetScroll - smoothScrollY) * 0.1;

      ctx.clearRect(0, 0, width, height);

      // Subtle global radial midnight nebula wash
      const nebula = ctx.createRadialGradient(
        width * 0.5,
        height * 0.42,
        20,
        width * 0.5,
        height * 0.5,
        Math.max(width, height) * 0.78
      );
      nebula.addColorStop(0, 'rgba(15, 36, 96, 0.14)');
      nebula.addColorStop(0.55, 'rgba(5, 13, 38, 0.08)');
      nebula.addColorStop(1, 'rgba(2, 5, 16, 0)');
      ctx.fillStyle = nebula;
      ctx.fillRect(0, 0, width, height);

      // Soft ambient bokeh orbs
      for (let i = 0; i < ORBS; i++) {
        const o = orbs[i];
        const scrollShift = (smoothScrollY * 0.00018 * o.depth);
        const nx = wrap01(o.x + elapsed * o.vx - pointer.x * 0.015 * o.depth);
        const ny = wrap01(o.y + elapsed * o.vy - scrollShift - pointer.y * 0.012 * o.depth);

        const cx = nx * width;
        const cy = ny * height;
        const pulse = 0.8 + 0.2 * Math.sin(elapsed * 0.7 + o.phase);
        const alpha = o.alpha * pulse;

        const grad = ctx.createRadialGradient(cx, cy, 0, cx, cy, o.r);
        grad.addColorStop(0, `rgba(${o.color}, ${alpha})`);
        grad.addColorStop(0.55, `rgba(${o.color}, ${alpha * 0.35})`);
        grad.addColorStop(1, `rgba(${o.color}, 0)`);

        ctx.beginPath();
        ctx.arc(cx, cy, o.r, 0, Math.PI * 2);
        ctx.fillStyle = grad;
        ctx.fill();
      }

      // Crisp drifting stars
      for (let i = 0; i < STARS; i++) {
        const s = stars[i];
        const scrollShift = (smoothScrollY * 0.00024 * s.depth);
        const nx = wrap01(s.x + elapsed * s.vx - pointer.x * 0.012 * s.depth);
        const ny = wrap01(s.y + elapsed * s.vy - scrollShift - pointer.y * 0.01 * s.depth);

        const sx = nx * width;
        const sy = ny * height;
        const twinkle = 0.45 + 0.55 * Math.sin(elapsed * s.twinkleSpeed + s.phase);
        const alpha = s.alpha * twinkle;

        if (s.r > 1.45) {
          ctx.beginPath();
          ctx.arc(sx, sy, s.r * 2.6, 0, Math.PI * 2);
          ctx.fillStyle = `rgba(${s.color}, ${alpha * 0.16})`;
          ctx.fill();
        }

        ctx.beginPath();
        ctx.arc(sx, sy, s.r, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(${s.color}, ${alpha})`;
        ctx.fill();
      }

      if (!prefersReduced) {
        animId = requestAnimationFrame(draw);
      }
    };

    if (prefersReduced) {
      draw(performance.now());
    } else {
      animId = requestAnimationFrame(draw);
    }

    return () => {
      cancelAnimationFrame(animId);
      window.removeEventListener('resize', resize);
      window.removeEventListener('pointermove', handlePointerMove);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="fixed inset-0 z-0 w-full h-full pointer-events-none select-none"
    />
  );
}
