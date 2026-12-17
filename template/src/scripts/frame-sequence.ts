/**
 * FrameSequence: gambar berurutan (misalnya hasil video Dreamina yang
 * dipotong ffmpeg jadi WebP) digambar ke <canvas> sesuai progress 0..1.
 *
 * - Frame dimuat bertahap: frame kunci dulu (tiap 8), lalu sisanya, jadi
 *   scrub sudah bisa jalan sebelum semua frame selesai.
 * - Kalau frame yang diminta belum siap, dipakai frame terdekat yang siap.
 * - Selama belum ada frame siap, elemen `fallback` (gambar diam) tetap
 *   terlihat; begitu frame pertama siap, canvas yang tampil.
 */
export interface FrameSequenceOptions {
  /** pola URL, `{i}` diganti nomor frame, misalnya '/assets/frames/{i}.webp' */
  pattern: string;
  /** jumlah frame; 0 = tidak dipakai */
  count: number;
  /** nomor frame pertama (ffmpeg mulai dari 1) */
  start?: number;
  /** jumlah digit nomor, misalnya 3 untuk 001 */
  pad?: number;
  /** di layar kecil hanya pakai tiap n frame (hemat data) */
  mobileStep?: number;
}

export interface FrameSequence {
  /** progress 0..1 */
  set(progress: number): void;
  readonly ready: boolean;
  destroy(): void;
}

export function createFrameSequence(
  canvas: HTMLCanvasElement,
  opts: FrameSequenceOptions,
  fallback?: HTMLElement | null,
): FrameSequence | null {
  if (!opts.count || opts.count < 2) return null;
  const ctx = canvas.getContext('2d');
  if (!ctx) return null;
  const start = opts.start ?? 1;
  const pad = opts.pad ?? 3;
  const step = matchMedia('(max-width: 820px)').matches ? Math.max(1, opts.mobileStep ?? 2) : 1;
  const ids: number[] = [];
  for (let i = 0; i < opts.count; i += step) ids.push(i);
  const imgs: (HTMLImageElement | null)[] = ids.map(() => null);
  const url = (n: number) => opts.pattern.replace('{i}', String(n + start).padStart(pad, '0'));
  let current = 0;
  let drawn = -1;
  let alive = true;
  let ready = false;

  const order: number[] = [];
  for (let k = 0; k < ids.length; k += 8) order.push(k);
  for (let k = 0; k < ids.length; k++) if (k % 8) order.push(k);

  let next = 0;
  const load = () => {
    if (!alive || next >= order.length) return;
    const k = order[next++];
    const im = new Image();
    im.decoding = 'async';
    im.onload = () => {
      imgs[k] = im;
      if (!ready) {
        ready = true;
        canvas.width = im.naturalWidth;
        canvas.height = im.naturalHeight;
        canvas.style.opacity = '1';
        if (fallback) fallback.style.opacity = '0';
      }
      draw(true);
      load();
    };
    im.onerror = () => load();
    im.src = url(ids[k]);
  };
  for (let n = 0; n < 4; n++) load(); // 4 unduhan paralel

  function nearest(k: number) {
    if (imgs[k]) return k;
    for (let d = 1; d < ids.length; d++) {
      if (k - d >= 0 && imgs[k - d]) return k - d;
      if (k + d < ids.length && imgs[k + d]) return k + d;
    }
    return -1;
  }
  function draw(force = false) {
    const k = nearest(current);
    if (k < 0 || (k === drawn && !force)) return;
    drawn = k;
    ctx!.clearRect(0, 0, canvas.width, canvas.height);
    ctx!.drawImage(imgs[k]!, 0, 0, canvas.width, canvas.height);
  }

  return {
    set(p: number) {
      current = Math.round(Math.min(1, Math.max(0, p)) * (ids.length - 1));
      draw();
    },
    get ready() { return ready; },
    destroy() { alive = false; },
  };
}
