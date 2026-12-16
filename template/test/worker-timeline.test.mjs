import vm from 'node:vm';
// Uji logika rute frame di worker tanpa browser (API browser dipalsukan).
// Jalankan: npm test -w @landing/template   (opsional: path ke versi minified)
const { buildWorkerSource } = await import(process.argv[2] ? new URL(process.argv[2], 'file://' + process.cwd() + '/').href : '../src/scripts/chroma-scrub/worker-src.js');
const TOTAL = 355;
const src = buildWorkerSource(TOTAL);
const results = new Map(); let done = null; let error = null;
const counts = [361, 97];
function makeCtx(isEnc, onPost) {
  const ctx = {
    console, setTimeout, Promise, Uint8Array, JSON, Math, String, Error,
    importScripts() {},
    URL: { createObjectURL: (b) => b },
    Blob: class { constructor(p) { this.src = p.join(''); } },
    postMessage: (m) => onPost(m),
    fetch: async (u) => ({ ok: true, arrayBuffer: async () => ({ u }) }),
    DataStream: class { constructor() { this.buffer = new ArrayBuffer(16); } static BIG_ENDIAN = 1; },
    EncodedVideoChunk: class { constructor(o) { Object.assign(this, o); } },
    createImageBitmap: async (f) => ({ n: f.n, clip: f.clip, close() {} }),
    OffscreenCanvas: class { constructor() {} getContext() { return { drawImage() {}, fillRect() {}, set fillStyle(v) {}, set globalAlpha(v) {} }; } async convertToBlob() { return 'blob'; } },
  };
  ctx.Worker = class {
    constructor(blob) {
      const self = this;
      const c = makeCtx(true, (m) => setTimeout(() => self.onmessage && self.onmessage({ data: m })));
      vm.createContext(c); vm.runInContext(blob.src, c); this.c = c;
    }
    postMessage(m) { setTimeout(() => this.c.onmessage({ data: m })); }
  };
  let clipCounter = 0;
  ctx.MP4Box = { createFile() {
    const f = { appendBuffer(buf) { f.clip = buf.u === 'a' ? 0 : 1; }, flush() { setTimeout(() => f.onReady({ videoTracks: [{ id: 1, nb_samples: counts[f.clip], codec: 'avc1', video: { width: 1080, height: 1920 } }] })); },
      setExtractionOptions() {}, start() { const s = []; for (let i = 0; i < counts[f.clip]; i++) s.push({ is_sync: i === 0, cts: i, timescale: 24, duration: 1, data: new Uint8Array(1), n: i }); setTimeout(() => f.onSamples(1, null, s)); },
      getTrackById() { return { mdia: { minf: { stbl: { stsd: { entries: [{ avcC: { write() {} } }] } } } } }; } };
    return f; } };
  ctx.VideoDecoder = class {
    constructor(o) { this.o = o; this.decodeQueueSize = 0; this.q = []; }
    configure() {}
    decode(chunk) { const clip = this.clip; this.q.push(chunk); }
    async flush() { for (const c of this.q) await this.o.output({ n: Math.round(c.timestamp * 24 / 1e6), close() {} }); }
    close() {}
  };
  return ctx;
}
const main = makeCtx(false, (m) => { if (m.blob) { if (results.has(m.i)) error = 'dup ' + m.i; results.set(m.i, 1); } else if (m.done) done = m; else if (m.error) error = m.error; });
vm.createContext(main); vm.runInContext(src, main);
main.onmessage({ data: { clips: ['a', 'b'], mp4box: 'x', cw: 540, ch: 960, timeline: [
  { type: 'clip', clip: 0, from: 0, to: 123, at: 0 },
  { type: 'blend', at: 124, base: { clip: 0, from: 124, to: 126 }, over: { clip: 1, from: 0, to: 2 } },
  { type: 'clip', clip: 1, from: 3, to: 96, at: 127 },
  { type: 'clip', clip: 0, from: 227, to: 360, at: 221 }],
  places: [null, { x: 9, y: -3, w: 1099, h: 1954, pad: { w: 10, color: '#08a443' } }] } });
await new Promise((r) => setTimeout(r, 1500));
const missing = []; for (let i = 0; i < TOTAL; i++) if (!results.has(i)) missing.push(i);
console.log({ done, error, got: results.size, missing: missing.slice(0, 10) });
if (error || missing.length || !done) process.exit(1);
