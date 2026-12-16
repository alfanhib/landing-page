/**
 * Daun cincau (Mesona chinensis, 仙草) digambar sebagai SVG saat build.
 * Ini cadangan sampai PNG daun dari Dreamina (prompt no. 4) ada.
 * Daun: bulat telur, ujung runcing, tepi bergerigi, berpasangan di batang.
 */

/** pseudo-random tetap supaya hasil build selalu sama */
function rng(seed: number) {
  let s = seed >>> 0;
  return () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296);
}

const f = (n: number) => n.toFixed(1);

/** satu daun: pangkal di (0,0), mengarah ke +y, panjang L */
export function leafPath(L: number, wRatio = 0.58, teeth = 9, seed = 1) {
  const r = rng(seed);
  const W = L * wRatio;
  const pts: [number, number][] = [];
  const N = teeth * 2;
  // sisi kanan dari pangkal ke ujung, lalu sisi kiri kembali
  const side = (sgn: number) => {
    const out: [number, number][] = [];
    for (let i = 0; i <= N; i++) {
      const t = i / N;
      const y = t * L;
      // profil bulat telur: lebar maksimum di ~40% panjang, ujung runcing
      const prof = Math.pow(Math.sin(Math.PI * Math.pow(t, 0.85)), 0.9) * (1 - 0.25 * t);
      let x = (W / 2) * prof;
      if (i % 2 === 1 && t > 0.12 && t < 0.95) x *= 1.06 + r() * 0.03; // gerigi
      out.push([sgn * x, y]);
    }
    return out;
  };
  const right = side(1);
  const left = side(-1).reverse();
  pts.push(...right, ...left);
  let d = `M0,0`;
  for (const [x, y] of pts) d += `L${f(x)},${f(y)}`;
  return d + 'Z';
}

/** urat daun: tulang tengah + 5 urat samping tiap sisi */
export function veinPath(L: number, wRatio = 0.58) {
  const W = L * wRatio;
  let d = `M0,${f(L * 0.02)}L0,${f(L * 0.93)}`;
  for (let i = 1; i <= 5; i++) {
    const t = 0.12 + i * 0.14;
    const y = t * L;
    const reach = (W / 2) * 0.78 * Math.sin(Math.PI * Math.pow(t, 0.85));
    d += `M0,${f(y)}Q${f(reach * 0.5)},${f(y + L * 0.03)} ${f(reach)},${f(y + L * 0.12)}`;
    d += `M0,${f(y)}Q${f(-reach * 0.5)},${f(y + L * 0.03)} ${f(-reach)},${f(y + L * 0.12)}`;
  }
  return d;
}

export interface Leaf { x: number; y: number; angle: number; len: number; d: string; veins: string; dew: [number, number][]; shade: number }
export interface Sprig { stem: string; leaves: Leaf[]; tip: [number, number]; width: number; height: number }

/**
 * Batang dengan pasangan daun berhadapan. Batang mulai di (0,0) mengarah ke +y
 * (ke bawah); putar elemen pembungkusnya untuk arah lain.
 */
export function sprig(opts: { length: number; pairs: number; leaf: number; bend?: number; seed?: number; tipLeaf?: boolean }): Sprig {
  const { length, pairs, leaf, bend = 0.15, seed = 7, tipLeaf = true } = opts;
  const r = rng(seed);
  const at = (t: number): [number, number] => [Math.sin(t * Math.PI * 0.9) * bend * length, t * length];
  let stem = 'M0,0';
  for (let i = 1; i <= 24; i++) { const [x, y] = at(i / 24); stem += `L${f(x)},${f(y)}`; }
  const leaves: Leaf[] = [];
  for (let p = 0; p < pairs; p++) {
    const t = 0.28 + (p / Math.max(1, pairs)) * 0.62;
    const [x, y] = at(t);
    const len = leaf * (0.75 + 0.45 * (1 - p / pairs)) * (0.9 + r() * 0.2);
    for (const sgn of [-1, 1]) {
      const angle = sgn * (52 + r() * 18) - bend * 40; // mengarah keluar & sedikit ke bawah
      const dew: [number, number][] = r() > 0.45 ? [[(r() - 0.5) * len * 0.3, len * (0.35 + r() * 0.35)]] : [];
      leaves.push({ x, y, angle, len, d: leafPath(len, 0.56 + r() * 0.06, 8, seed * 31 + p * 7 + (sgn > 0 ? 1 : 0)), veins: veinPath(len), dew, shade: r() });
    }
  }
  const [tx, ty] = at(1);
  if (tipLeaf) {
    const len = leaf * 0.95;
    leaves.push({ x: tx, y: ty, angle: -bend * 30, len, d: leafPath(len, 0.66, 8, seed * 13), veins: veinPath(len, 0.66), dew: [], shade: r() });
  }
  // ujung daun terakhir (tempat tetes air terbentuk)
  const last = leaves[leaves.length - 1];
  const a = (last.angle * Math.PI) / 180;
  const tip: [number, number] = [last.x - Math.sin(a) * last.len, last.y + Math.cos(a) * last.len];
  return { stem, leaves, tip, width: length * 1.1, height: length * 1.15 };
}
