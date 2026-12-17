/**
 * Lanskap tinta (gaya 水墨) untuk latar hero versi Indonesia: beberapa punggung gunung
 * berlapis, dibuat saat build dari angka acak yang tetap (seed), jadi tidak perlu file gambar.
 */
function rng(seed: number) {
  let s = seed >>> 0;
  return () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296);
}

/** garis punggung gunung dengan midpoint displacement */
function ridgeLine(r: () => number, w: number, base: number, rough: number, peaks: number) {
  const n = 128;
  const pts: number[] = new Array(n + 1).fill(base);
  // beberapa puncak besar
  for (let k = 0; k < peaks; k++) {
    const cx = r() * n, width = 10 + r() * 30, h = (0.35 + r() * 0.65) * rough * 2.2;
    for (let i = 0; i <= n; i++) {
      const d = (i - cx) / width;
      pts[i] -= h * Math.exp(-d * d * 1.6) * (0.8 + 0.2 * Math.cos(d * 3));
    }
  }
  // detail kecil
  let step = n / 2, amp = rough * 0.55;
  const noise: number[] = new Array(n + 1).fill(0);
  while (step >= 1) {
    for (let i = step; i < n; i += step * 2) noise[i] = (noise[i - step] + noise[i + step]) / 2 + (r() - 0.5) * amp;
    step /= 2; amp *= 0.52;
  }
  return pts.map((y, i) => [(i / n) * w, y + noise[i]] as const);
}

export interface InkLayer { d: string; opacity: number; blur: number }

export function inkLandscape(seed = 7, w = 1600, h = 700): InkLayer[] {
  const r = rng(seed);
  const specs = [
    { base: 0.5, rough: 120, peaks: 3, opacity: 0.16, blur: 6 },
    { base: 0.6, rough: 95, peaks: 4, opacity: 0.24, blur: 3 },
    { base: 0.72, rough: 80, peaks: 4, opacity: 0.32, blur: 1.6 },
    { base: 0.86, rough: 60, peaks: 5, opacity: 0.4, blur: 0.8 },
  ];
  return specs.map((s) => {
    const line = ridgeLine(r, w, s.base * h, s.rough, s.peaks);
    const d = `M0,${h}L` + line.map(([x, y]) => `${x.toFixed(1)},${y.toFixed(1)}`).join('L') + `L${w},${h}Z`;
    return { d, opacity: s.opacity, blur: s.blur };
  });
}

/**
 * Bukit cat air untuk hero cat air (docs/konsep/indonesia/06-hero-cat-air-2-ide-baru.jpg):
 * punggung bukit landai berwarna hijau pastel. Warna dan blur diatur di HeroShuyi.astro.
 */
export interface HillLayer { d: string; color: string; opacity: number }
export interface HillSpec { base: number; rough: number; peaks: number; color: string; opacity: number }

export function hills(seed: number, w: number, h: number, specs: HillSpec[]): HillLayer[] {
  const r = rng(seed);
  return specs.map((s) => {
    const line = ridgeLine(r, w, s.base * h, s.rough, s.peaks);
    const d = `M0,${h}L` + line.map(([x, y]) => `${x.toFixed(1)},${y.toFixed(1)}`).join('L') + `L${w},${h}Z`;
    return { d, color: s.color, opacity: s.opacity };
  });
}
