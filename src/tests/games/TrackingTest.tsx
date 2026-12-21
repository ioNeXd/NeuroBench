import { useEffect, useRef } from 'react';
import { sensory } from '../../core/audio';
import type { GameArenaProps } from '../../core/types';
import { useBenchmarkStore } from '../../hooks/useBenchmarkStore';

const DURATION_MS = 20000;

export default function TrackingTest({
  deviceProfile,
  onComplete,
  onLiveStat,
}: GameArenaProps) {
  const { dict } = useBenchmarkStore();
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const pointerRef = useRef<{ x: number; y: number; active: boolean }>({
    x: -999,
    y: -999,
    active: false,
  });

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const styles = window.getComputedStyle(document.documentElement);
    const gridColor = styles.getPropertyValue('--grid-line').trim() || 'rgba(148,163,184,0.22)';
    const accentColor = styles.getPropertyValue('--accent-primary').trim() || '#06B6D4';
    const successColor = styles.getPropertyValue('--state-success').trim() || '#10B981';
    const trackBg = styles.getPropertyValue('--surface-2').trim() || '#1E293B';

    const targetRadius = deviceProfile === 'mobile' ? 36 : 30;
    let rafId = 0;
    let finished = false;
    const startMs = performance.now();
    let prevMs = startMs;
    let onTargetMs = 0;
    let lastHudUpdate = 0;
    let wasOnTarget = false;

    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.max(1, Math.floor(rect.width * dpr));
      canvas.height = Math.max(1, Math.floor(rect.height * dpr));
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    resize();
    window.addEventListener('resize', resize, { passive: true });

    const loop = (now: number) => {
      if (finished) return;
      const elapsed = now - startMs;
      const dt = Math.min(50, Math.max(0, now - prevMs));
      prevMs = now;

      const rect = canvas.getBoundingClientRect();
      const w = rect.width;
      const h = rect.height;

      // Smooth organic Lissajous + drift motion
      const t = elapsed / 1000;
      const ampX = Math.max(40, w * 0.36);
      const ampY = Math.max(40, h * 0.34);
      const tx = w / 2 + Math.sin(t * 1.35) * ampX * 0.72 + Math.cos(t * 2.15) * ampX * 0.28;
      const ty = h / 2 + Math.cos(t * 1.15) * ampY * 0.7 + Math.sin(t * 1.85) * ampY * 0.3;

      const ptr = pointerRef.current;
      const dx = ptr.x - tx;
      const dy = ptr.y - ty;
      const dist = Math.hypot(dx, dy);
      const isOnTarget = ptr.active && dist <= targetRadius + 6;

      if (isOnTarget) {
        onTargetMs += dt;
        if (!wasOnTarget) {
          sensory.click();
        }
      }
      wasOnTarget = isOnTarget;

      ctx.clearRect(0, 0, w, h);

      // Subtle reference grid matching active theme
      ctx.strokeStyle = gridColor;
      ctx.lineWidth = 1;
      const step = 48;
      ctx.beginPath();
      for (let gx = step; gx < w; gx += step) {
        ctx.moveTo(gx, 0);
        ctx.lineTo(gx, h);
      }
      for (let gy = step; gy < h; gy += step) {
        ctx.moveTo(0, gy);
        ctx.lineTo(w, gy);
      }
      ctx.stroke();

      // Target glow halo when locked
      if (isOnTarget) {
        ctx.beginPath();
        ctx.arc(tx, ty, targetRadius + 10, 0, Math.PI * 2);
        ctx.fillStyle = 'rgba(16, 185, 129, 0.16)';
        ctx.fill();
      }

      // Main target ring
      ctx.beginPath();
      ctx.arc(tx, ty, targetRadius, 0, Math.PI * 2);
      ctx.fillStyle = isOnTarget ? 'rgba(16, 185, 129, 0.24)' : 'rgba(6, 182, 212, 0.18)';
      ctx.fill();
      ctx.strokeStyle = isOnTarget ? successColor : accentColor;
      ctx.lineWidth = 2.5;
      ctx.stroke();

      // Center dot
      ctx.beginPath();
      ctx.arc(tx, ty, 5, 0, Math.PI * 2);
      ctx.fillStyle = isOnTarget ? successColor : accentColor;
      ctx.fill();

      // Time progress bar at top of canvas
      const pctDone = Math.min(1, elapsed / DURATION_MS);
      ctx.fillStyle = trackBg;
      ctx.fillRect(0, 0, w, 4);
      ctx.fillStyle = accentColor;
      ctx.fillRect(0, 0, w * (1 - pctDone), 4);

      if (now - lastHudUpdate > 160) {
        lastHudUpdate = now;
        const pct = Math.min(100, Math.round((onTargetMs / Math.max(1, elapsed)) * 100));
        const remSec = Math.max(0, Math.ceil((DURATION_MS - elapsed) / 1000));
        onLiveStat?.(dict.arena.timeLeft, `${remSec}s · ${pct}%`);
      }

      if (elapsed >= DURATION_MS) {
        finished = true;
        const finalPct = Math.min(100, Math.round((onTargetMs / DURATION_MS) * 1000) / 10);
        onComplete({
          rawValue: finalPct,
          secondaryMetrics: [
            { labelKey: 'accuracy', value: `${finalPct}%` },
            { labelKey: 'completed', value: '20 s' },
          ],
        });
        return;
      }

      rafId = window.requestAnimationFrame(loop);
    };

    rafId = window.requestAnimationFrame(loop);
    return () => {
      finished = true;
      window.cancelAnimationFrame(rafId);
      window.removeEventListener('resize', resize);
    };
  }, [deviceProfile, dict.arena.timeLeft, onComplete, onLiveStat]);

  const updatePointer = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    pointerRef.current = {
      x: e.clientX - rect.left,
      y: e.clientY - rect.top,
      active: true,
    };
  };

  return (
    <div className="flex-1 w-full relative flex flex-col">
      <canvas
        ref={canvasRef}
        onPointerMove={updatePointer}
        onPointerDown={updatePointer}
        onPointerUp={(e) => {
          if (e.pointerType === 'touch') {
            pointerRef.current.active = false;
          }
        }}
        onPointerCancel={() => {
          pointerRef.current.active = false;
        }}
        onPointerLeave={() => {
          pointerRef.current.active = false;
        }}
        className="flex-1 w-full h-full touch-none cursor-crosshair block"
      />
      <div className="pointer-events-none absolute bottom-3 left-1/2 -translate-x-1/2 text-xs text-[var(--text-muted)] whitespace-nowrap">
        {dict.gameplay.holdOrFollow}
      </div>
    </div>
  );
}
