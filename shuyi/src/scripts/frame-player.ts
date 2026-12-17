/**
 * FramePlayer: memutar frame berurutan (WebP dari video Dreamina) ke <canvas> dengan mulus.
 *
 * Beda dengan createFrameSequence (yang drawImage dari <img> dan men-decode frame di thread
 * utama saat pertama digambar), di sini:
 * - semua frame diunduh dulu sebagai Blob (terkompres, kecil) lewat beberapa fetch paralel,
 * - decode dikerjakan createImageBitmap (di luar thread utama) hanya untuk jendela kecil
 *   di depan playhead; bitmap yang sudah lewat langsung di-close() supaya memori hemat,
 * - waktu berdasarkan elapsed time di requestAnimationFrame (bukan tween), jadi frame
 *   dilewati kalau terlambat, tidak pernah menahan thread,
 * - kalau bitmap frame yang diminta belum siap, frame terakhir yang tergambar tetap tampil.
 */
import type { FrameSequenceOptions } from '@landing/template/scripts/frame-sequence';

export interface FramePlayerOptions extends FrameSequenceOptions {
  /** frame per detik pada layar besar (di layar kecil dengan mobileStep, durasi tetap sama) */
  fps: number;
  /** ulang terus dari awal setelah frame terakhir */
  loop: boolean;
  /** false = pemutar tidak menyentuh opacity canvas dan fallback saat frame pertama tergambar (dikelola pemanggil) */
  reveal?: boolean;
}

export interface FramePlayer {
  /** unduh semua frame lalu decode jendela pertama; selesai setelah keduanya */
  load(): Promise<void>;
  /** mulai dari frame pertama; onEnd dipanggil saat frame terakhir selesai (tidak untuk loop) */
  play(onEnd?: () => void, near?: { onNearEnd: number; cb: () => void }): void;
  pause(): void;
  resume(): void;
  stop(): void;
  /** gambar satu frame (indeks 0..frameCount-1) */
  drawFrame(i: number): void;
  readonly frameCount: number;
  /** detik */
  readonly duration: number;
  destroy(): void;
}

type Bitmap = ImageBitmap | HTMLImageElement;

const WINDOW = 10; // jumlah frame di depan playhead yang di-decode
const PARALLEL = 5; // unduhan paralel

export function createFramePlayer(
  canvas: HTMLCanvasElement,
  opts: FramePlayerOptions,
  fallback?: HTMLElement | null,
): FramePlayer | null {
  if (!opts.count || opts.count < 2) return null;
  const ctx = canvas.getContext('2d');
  if (!ctx) return null;
  const start = opts.start ?? 1;
  const pad = opts.pad ?? 3;
  const step = matchMedia('(max-width: 820px)').matches ? Math.max(1, opts.mobileStep ?? 2) : 1;
  const ids: number[] = [];
  for (let i = 0; i < opts.count; i += step) ids.push(i);
  const n = ids.length;
  const fps = opts.fps / step; // durasi total tetap sama walau frame dijarangkan
  const url = (k: number) => opts.pattern.replace('{i}', String(ids[k] + start).padStart(pad, '0'));
  const reveal = opts.reveal !== false;

  const blobs: (Blob | null)[] = new Array(n).fill(null);
  const bitmaps: (Bitmap | null)[] = new Array(n).fill(null);
  const pending: (Promise<void> | null)[] = new Array(n).fill(null);
  let alive = true;
  let sized = false;
  let drawn = -1;
  let head = 0; // frame yang sedang diminta playhead

  // state pemutaran
  let active = false; // sudah play() dan belum selesai/stop
  let running = false; // rAF sedang jalan
  let raf = 0;
  let elapsed = 0; // detik terkumpul sebelum segmen jalan sekarang
  let segStart = 0; // performance.now() awal segmen jalan sekarang
  let onEnd: (() => void) | undefined;
  let near: { onNearEnd: number; cb: () => void } | undefined;
  let nearFired = false;

  const duration = n / fps;

  function decode(k: number): Promise<Bitmap> {
    const blob = blobs[k]!;
    if (typeof createImageBitmap === 'function') return createImageBitmap(blob);
    // cadangan untuk browser tanpa createImageBitmap
    const img = new Image();
    const u = URL.createObjectURL(blob);
    img.src = u;
    return img.decode().then(() => { URL.revokeObjectURL(u); return img; });
  }
  const closeBm = (b: Bitmap | null) => { if (b && 'close' in b) b.close(); };
  /** jarak maju dari playhead ke frame k (loop: melingkar), kecil = dekat di depan */
  const dist = (k: number) => (opts.loop ? (k - head + n) % n : k - head);
  const inWindow = (k: number) => { const d = dist(k); return d >= 0 && d <= WINDOW; };

  function want(k: number): Promise<void> {
    if (bitmaps[k]) return Promise.resolve();
    if (pending[k]) return pending[k]!;
    if (!blobs[k]) return Promise.resolve();
    const p = decode(k).then((bm) => {
      pending[k] = null;
      if (!alive || (!inWindow(k) && k !== drawn)) { closeBm(bm); return; }
      bitmaps[k] = bm;
    }, () => { pending[k] = null; });
    pending[k] = p;
    return p;
  }
  /** decode jendela di depan playhead, lepas bitmap yang sudah tertinggal */
  function slide() {
    for (let j = 0; j <= WINDOW; j++) {
      const k = opts.loop ? (head + j) % n : head + j;
      if (k < n) void want(k);
    }
    for (let k = 0; k < n; k++) {
      if (bitmaps[k] && k !== drawn && !inWindow(k)) { closeBm(bitmaps[k]); bitmaps[k] = null; }
    }
  }

  function paint(k: number) {
    const bm = bitmaps[k];
    if (!bm) return;
    if (!sized) {
      sized = true;
      const w = 'naturalWidth' in bm ? bm.naturalWidth : bm.width;
      const h = 'naturalHeight' in bm ? bm.naturalHeight : bm.height;
      canvas.width = w;
      canvas.height = h;
      if (reveal) {
        canvas.style.opacity = '1';
        if (fallback) fallback.style.opacity = '0';
      }
    }
    ctx!.clearRect(0, 0, canvas.width, canvas.height);
    ctx!.drawImage(bm, 0, 0, canvas.width, canvas.height);
    drawn = k;
  }

  function tick() {
    if (!running) return;
    const now = performance.now();
    const t = elapsed + (now - segStart) / 1000;
    if (!opts.loop && t >= duration) {
      head = n - 1;
      slide();
      paint(n - 1); // kalau belum siap, frame terakhir yang tergambar tetap tampil
      running = false;
      active = false;
      const cb = onEnd;
      onEnd = undefined;
      cb?.();
      return;
    }
    if (near && !nearFired && duration - t <= near.onNearEnd) { nearFired = true; near.cb(); }
    const k = Math.floor(t * fps) % n;
    if (k !== head) { head = k; slide(); }
    if (k !== drawn && bitmaps[k]) paint(k); // belum siap: biarkan frame sebelumnya, jangan blokir
    raf = requestAnimationFrame(tick);
  }
  function run() {
    if (!alive || running) return;
    running = true;
    segStart = performance.now();
    raf = requestAnimationFrame(tick);
  }

  return {
    async load() {
      let next = 0;
      const worker = async () => {
        while (alive && next < n) {
          const k = next++;
          try {
            const r = await fetch(url(k));
            if (r.ok) blobs[k] = await r.blob();
          } catch { /* frame hilang dilewati */ }
        }
      };
      await Promise.all(Array.from({ length: PARALLEL }, worker));
      if (!alive) return;
      const first: Promise<void>[] = [];
      for (let j = 0; j <= WINDOW && j < n; j++) first.push(want(j));
      await Promise.all(first);
    },
    play(end, nearEnd) {
      if (!alive) return;
      cancelAnimationFrame(raf);
      running = false;
      active = true;
      elapsed = 0;
      head = 0;
      onEnd = end;
      near = nearEnd;
      nearFired = false;
      slide();
      if (bitmaps[0]) paint(0);
      run();
    },
    pause() {
      if (!running) return;
      elapsed += (performance.now() - segStart) / 1000; // waktu jeda tidak ikut dihitung
      running = false;
      cancelAnimationFrame(raf);
    },
    resume() {
      if (active && !running) run();
    },
    stop() {
      running = false;
      active = false;
      cancelAnimationFrame(raf);
      elapsed = 0;
    },
    drawFrame(i) {
      const k = Math.min(n - 1, Math.max(0, Math.round(i)));
      if (bitmaps[k]) { paint(k); return; }
      if (!blobs[k]) return;
      head = k;
      void want(k).then(() => { if (alive) paint(k); });
    },
    get frameCount() { return n; },
    get duration() { return duration; },
    destroy() {
      alive = false;
      cancelAnimationFrame(raf);
      running = false;
      active = false;
      for (let k = 0; k < n; k++) { closeBm(bitmaps[k]); bitmaps[k] = null; blobs[k] = null; }
    },
  };
}
