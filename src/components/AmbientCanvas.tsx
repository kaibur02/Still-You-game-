import { useEffect, useRef } from 'react';
import type { SceneVisual } from '../story/assets';

interface AmbientCanvasProps {
  mode: SceneVisual['ambientParticles'];
  paused: boolean;
}

interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  alpha: number;
  phase: number;
  rot: number;
  vrot: number;
}

const POOL_SIZE = 44;

export function AmbientCanvas({ mode, paused }: AmbientCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const modeRef = useRef(mode);
  const pausedRef = useRef(paused);

  useEffect(() => {
    modeRef.current = mode;
  }, [mode]);

  useEffect(() => {
    pausedRef.current = paused;
  }, [paused]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const reducedMotion = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    if (reducedMotion) return;

    let width = canvas.clientWidth || window.innerWidth;
    let height = canvas.clientHeight || window.innerHeight;

    const resize = () => {
      if (!canvas) return;
      width = canvas.clientWidth || window.innerWidth;
      height = canvas.clientHeight || window.innerHeight;
      canvas.width = Math.max(1, Math.floor(width));
      canvas.height = Math.max(1, Math.floor(height));
    };

    resize();
    const observer = new ResizeObserver(resize);
    observer.observe(canvas);

    // Pre-allocated ring buffer of particles (zero GC allocations per frame)
    const pool: Particle[] = Array.from({ length: POOL_SIZE }, () => ({
      x: Math.random() * width,
      y: Math.random() * height,
      vx: (Math.random() - 0.5) * 14,
      vy: 10 + Math.random() * 24,
      size: 1.5 + Math.random() * 3.5,
      alpha: 0.15 + Math.random() * 0.45,
      phase: Math.random() * Math.PI * 2,
      rot: Math.random() * Math.PI * 2,
      vrot: (Math.random() - 0.5) * 1.4,
    }));

    let rafId = 0;
    let lastDraw = performance.now();
    const FRAME_INTERVAL_MS = 42; // 24fps film cadence: poetic motion, low CPU/battery cost

    const tick = (now: number) => {
      rafId = window.requestAnimationFrame(tick);
      if (pausedRef.current) return;

      const elapsed = now - lastDraw;
      if (elapsed < FRAME_INTERVAL_MS) return;
      lastDraw = now;

      const dt = Math.min(elapsed / 1000, 0.05);
      const activeMode = modeRef.current;

      ctx.clearRect(0, 0, width, height);

      for (let i = 0; i < POOL_SIZE; i += 1) {
        const p = pool[i];
        p.phase += dt * 1.2;

        if (activeMode === 'rain') {
          p.x -= 65 * dt;
          p.y += (310 + p.size * 55) * dt;
          if (p.y > height + 30 || p.x < -30) {
            p.x = Math.random() * (width + 120);
            p.y = -20 - Math.random() * 60;
          }
          ctx.strokeStyle = `rgba(246, 243, 238, ${p.alpha * 0.42})`;
          ctx.lineWidth = 1;
          ctx.beginPath();
          ctx.moveTo(p.x, p.y);
          ctx.lineTo(p.x - 4, p.y + 18);
          ctx.stroke();
        } else if (activeMode === 'petals') {
          p.x += (Math.sin(p.phase) * 22 - 14) * dt;
          p.y += (26 + p.size * 7) * dt;
          p.rot += p.vrot * dt;
          if (p.y > height + 24) {
            p.y = -18;
            p.x = Math.random() * width;
          }
          ctx.save();
          ctx.translate(p.x, p.y);
          ctx.rotate(p.rot);
          ctx.fillStyle = `rgba(185, 28, 34, ${p.alpha * 0.78})`;
          ctx.beginPath();
          ctx.ellipse(0, 0, p.size * 2.1, p.size * 1.15, 0, 0, Math.PI * 2);
          ctx.fill();
          ctx.restore();
        } else if (activeMode === 'mist') {
          p.x += (Math.sin(p.phase * 0.7) * 8 + 5) * dt;
          p.y += (6 + p.size * 2.4) * dt;
          if (p.y > height + 10) {
            p.y = -10;
            p.x = Math.random() * width;
          }
          if (p.x > width + 10) p.x = -10;
          ctx.fillStyle = `rgba(20, 18, 20, ${p.alpha * 0.2})`;
          ctx.beginPath();
          ctx.arc(p.x, p.y, p.size * 0.6, 0, Math.PI * 2);
          ctx.fill();
        } else {
          // dust motes in quiet light
          p.x += Math.sin(p.phase) * 7 * dt;
          p.y -= (4 + p.size * 1.5) * dt;
          if (p.y < -10) {
            p.y = height + 10;
            p.x = Math.random() * width;
          }
          ctx.fillStyle = `rgba(185, 28, 34, ${p.alpha * 0.16})`;
          ctx.beginPath();
          ctx.arc(p.x, p.y, p.size * 0.55, 0, Math.PI * 2);
          ctx.fill();
        }
      }
    };

    rafId = window.requestAnimationFrame(tick);

    return () => {
      window.cancelAnimationFrame(rafId);
      observer.disconnect();
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      data-testid="ambient-canvas"
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 h-full w-full"
    />
  );
}
