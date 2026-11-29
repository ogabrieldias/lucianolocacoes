// Curvas e tempos compartilhados entre CSS (--ease-out / --ease-in-out) e GSAP 3.14

function solveCubicBezier(x1: number, y1: number, x2: number, y2: number) {
  const cx = 3 * x1;
  const bx = 3 * (x2 - x1) - cx;
  const ax = 1 - cx - bx;
  const cy = 3 * y1;
  const by = 3 * (y2 - y1) - cy;
  const ay = 1 - cy - by;

  return (t: number) => {
    if (t <= 0) return 0;
    if (t >= 1) return 1;
    let s = t;
    for (let i = 0; i < 8; i += 1) {
      const dx = ((ax * s + bx) * s + cx) * s - t;
      const d = (3 * ax * s + 2 * bx) * s + cx;
      if (Math.abs(dx) < 1e-6 || d === 0) break;
      s -= dx / d;
    }
    return ((ay * s + by) * s + cy) * s;
  };
}

/** Equivale exatamente ao token CSS `--ease-out` (cubic-bezier(0.23, 1, 0.32, 1)) */
export const easeOut = solveCubicBezier(0.23, 1, 0.32, 1);

/** Equivale exatamente ao token CSS `--ease-in-out` (cubic-bezier(0.77, 0, 0.175, 1)) */
export const easeInOut = solveCubicBezier(0.77, 0, 0.175, 1);

/** Delays não-uniformes (intervalos decrescentes criam onda natural) */
const WAVE_DELAYS = [0, 0.055, 0.095, 0.125, 0.15, 0.17];

export function waveDelay(index: number): number {
  return WAVE_DELAYS[Math.min(index, WAVE_DELAYS.length - 1)];
}
