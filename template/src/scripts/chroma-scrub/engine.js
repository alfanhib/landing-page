/*
 * ChromaScrub: video berlatar hijau (chroma key) yang di-key di WebGL2 dan
 * diputar maju-mundur mengikuti scroll, dari cache frame JPEG yang dibuat
 * worker (WebCodecs). Port setia dari halaman Red Tile Soda single-file.
 *
 * Semua angka khusus klien (jumlah frame, titik scroll, catatan, posisi
 * gelas, urutan potongan klip) datang dari `config`, lihat types.d.ts.
 */
import { gsap } from 'gsap';
import mp4boxUrl from 'mp4box/dist/mp4box.all.min.js?url';
import { buildWorkerSource } from './worker-src.js';

const DEFAULT_PROXY = 'https://images.higgs.ai/?default=1&output=webp&url={url}&w=1080&q=85';

export function startChromaScrub(root, config) {
  /* ---------- aset ---------- */
  const useLocal = /[?&]local\b/.test(location.search) || config.assetMode === 'local';
  const AS = Object.assign(
    { mp4box: mp4boxUrl, proxy: DEFAULT_PROXY },
    config.assets,
    useLocal ? Object.assign({ proxy: false }, config.localAssets) : {},
    (config.globalOverride && window[config.globalOverride]) || {},
  );
  const abs = (u) => new URL(u, location.href).href;
  const proxied = (u) => {
    if (!AS.proxy) return abs(u);
    const tpl = AS.proxy === true ? DEFAULT_PROXY : AS.proxy;
    return tpl.replace('{url}', encodeURIComponent(u));
  };

  /* ---------- konstanta ---------- */
  const FPS = config.fps, TOTAL = config.total, END = TOTAL / FPS, LAST = TOTAL - 1;
  const KEYS = config.keys.map(([v, t]) => [v, t === 'end' ? END : t]);
  const NOTES = (config.notes || []).map(([a, b, text]) => [a, b === null ? Infinity : b, text]);
  const { rim: RIM, base: BASE, gw: GW } = config.geometry;
  const KEYCOL = config.keyColor || [0.024, 0.635, 0.259];
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------- elemen ---------- */
  const canvas = root.querySelector('[data-cs-canvas]');
  const shadow = root.querySelector('[data-cs-shadow]');
  const note = document.querySelector('[data-cs-note]');
  const noteText = note && note.querySelector('[data-cs-note-text]');
  const heads = [...document.querySelectorAll(config.headSelector || '.head')];

  /* ---------- layout ---------- */
  const L = {};
  let noteKey = null, dirty = true;
  function layout() {
    const W = innerWidth, H = innerHeight;
    const mobile = W <= 820 || H > W;
    let Hf, Wf, fx, ext = 1, centred = false;
    if (!mobile) {
      Hf = H; Wf = Hf * 9 / 16; fx = Math.min(W - Wf, .6 * W - Wf / 2);
    } else {
      Hf = Math.min(W * 16 / 9, .84 * H); Wf = Hf * 9 / 16;
      if (Wf >= W) { fx = (W - Wf) / 2; centred = true; }
      else fx = Math.min(W - Wf, .6 * W - Wf / 2);
    }
    if (!centred) ext = Math.max(1, (W - fx) / Wf);
    const dpr = Math.min(2, devicePixelRatio || 1);
    const x0 = Math.max(0, Math.floor(fx)), x1 = Math.min(W, Math.ceil(fx + Wf * ext));
    const y0 = 0, y1 = Math.min(H, Math.ceil(Hf));
    Object.assign(L, { W, H, mobile, Hf, Wf, fx, ext, dpr, x0, x1, y0, y1,
      gcx: fx + Wf / 2, gbase: BASE * Hf, gw: GW * Wf, gh: (BASE - RIM) * Hf,
      fadeL: fx >= 0 ? .01 : .002, fadeR: ext > 1 ? 0 : .002, fadeTop: .002 });
    Object.assign(canvas.style, { left: x0 + 'px', top: y0 + 'px', width: (x1 - x0) + 'px', height: (y1 - y0) + 'px' });
    const pw = Math.max(1, Math.round((x1 - x0) * dpr)), ph = Math.max(1, Math.round((y1 - y0) * dpr));
    if (canvas.width !== pw || canvas.height !== ph) { canvas.width = pw; canvas.height = ph; }
    if (shadow) Object.assign(shadow.style, {
      left: (L.gcx - .42 * L.gw) + 'px', top: (L.gbase - .07 * L.gw) + 'px',
      width: (1.35 * L.gw) + 'px', height: (.16 * L.gw) + 'px',
    });
    fitHeads();
    noteKey = null;
    dirty = true;
  }
  /* judul besar dikecilkan kalau menabrak gelas */
  function fitHeads() {
    for (const h of heads) {
      h.style.fontSize = '';
      if (L.mobile) continue;
      const limit = L.gcx - .5 * L.gw - 28;
      const r = h.getBoundingClientRect();
      const span = h.querySelector('.line > span');
      const w = (span && span.scrollWidth) || r.width;
      if (r.left + w > limit) {
        const room = limit - r.left;
        const fs = parseFloat(getComputedStyle(h).fontSize);
        h.style.fontSize = (fs * Math.max(.2, room / w)) + 'px';
      }
    }
  }

  /* ---------- WebGL ---------- */
  const gl = canvas.getContext('webgl2', { premultipliedAlpha: true, alpha: true, antialias: false });
  let loc = {}, texs = [], texFrame = [-2, -2], texSize = [[1, 1], [1, 1]];
  function sh(type, src) {
    const s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s);
    if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s));
    return s;
  }
  function initGL() {
    if (!gl) return false;
    const vs = `#version 300 es
    in vec2 aPos; in vec2 aUv; out vec2 vUv;
    void main(){ vUv = aUv; gl_Position = vec4(aPos, 0., 1.); }`;
    const fs = `#version 300 es
    precision highp float;
    in vec2 vUv; out vec4 o;
    uniform sampler2D uA, uB; uniform float uMix; uniform vec2 uTxA, uTxB; uniform vec3 uFade;
    const vec3 K = vec3(${KEYCOL.map((n) => n.toFixed(4)).join(', ')});
    float matte(vec3 c){ float d = c.g - max(c.r, c.b); return 1. - smoothstep(.07, .24, d); }
    vec4 key(sampler2D s, vec2 uv, vec2 tx){
      vec3 c = texture(s, uv).rgb;
      float a = matte(c);
      if (a > .02 && a < .98) c = clamp((c - (1. - a) * K) / a, 0., 1.);
      c.g = min(c.g, max(c.r, c.b) * .96);
      float e = min(min(matte(texture(s, uv + vec2(tx.x, 0.)).rgb), matte(texture(s, uv - vec2(tx.x, 0.)).rgb)),
                    min(matte(texture(s, uv + vec2(0., tx.y)).rgb), matte(texture(s, uv - vec2(0., tx.y)).rgb)));
      a = min(a, mix(a, e, .85));
      return vec4(c * a, a);
    }
    void main(){
      vec4 A = key(uA, vUv, uTxA);
      vec4 B = uMix > 0. ? key(uB, vUv, uTxB) : A;
      vec4 k = mix(A, B, uMix);
      float u = vUv.x, v = vUv.y;
      float edge = smoothstep(0., uFade.x, u)
                 * (uFade.y > 0. ? 1. - smoothstep(1. - uFade.y, 1., u) : 1.)
                 * smoothstep(0., uFade.z, v)
                 * (1. - smoothstep(.99, 1., v));
      o = k * edge;
    }`;
    const prog = gl.createProgram();
    gl.attachShader(prog, sh(gl.VERTEX_SHADER, vs)); gl.attachShader(prog, sh(gl.FRAGMENT_SHADER, fs));
    gl.linkProgram(prog);
    if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(prog));
    gl.useProgram(prog);
    for (const n of ['aPos', 'aUv']) loc[n] = gl.getAttribLocation(prog, n);
    for (const n of ['uA', 'uB', 'uMix', 'uTxA', 'uTxB', 'uFade']) loc[n] = gl.getUniformLocation(prog, n);
    loc.pos = gl.createBuffer(); loc.uv = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, loc.pos);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
    gl.enableVertexAttribArray(loc.aPos); gl.vertexAttribPointer(loc.aPos, 2, gl.FLOAT, false, 0, 0);
    for (let i = 0; i < 2; i++) {
      const t = gl.createTexture();
      gl.activeTexture(gl.TEXTURE0 + i); gl.bindTexture(gl.TEXTURE_2D, t);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, 1, 1, 0, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array(4));
      texs.push(t);
    }
    gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false);
    gl.pixelStorei(gl.UNPACK_COLORSPACE_CONVERSION_WEBGL, gl.NONE);
    gl.uniform1i(loc.uA, 0); gl.uniform1i(loc.uB, 1);
    gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
    return true;
  }
  const glOK = (() => { try { return initGL(); } catch (e) { console.error(e); return false; } })();
  let lastUv = '', drawnKey = '';
  function upload(slot, id, bmp) {
    if (texFrame[slot] === id) return;
    gl.activeTexture(gl.TEXTURE0 + slot); gl.bindTexture(gl.TEXTURE_2D, texs[slot]);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, bmp);
    texFrame[slot] = id; texSize[slot] = [bmp.width, bmp.height];
  }
  /* idA/idB: id frame (foto diam -10/-11); mix 0..1 */
  function draw(idA, bmpA, idB, bmpB, mix) {
    if (!glOK) return;
    const m = Math.round(mix * 16) / 16;
    const k = idA + '|' + (m > 0 ? idB : '') + '|' + m;
    if (k === drawnKey && !dirty) return;
    if (texFrame[1] === idA && texFrame[0] !== idA) {
      [texs[0], texs[1]] = [texs[1], texs[0]];
      [texFrame[0], texFrame[1]] = [texFrame[1], texFrame[0]];
      [texSize[0], texSize[1]] = [texSize[1], texSize[0]];
    }
    upload(0, idA, bmpA);
    if (m > 0) upload(1, idB, bmpB);
    gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, texs[0]);
    gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, texs[1]);
    const u0 = (L.x0 - L.fx) / L.Wf, u1 = (L.x1 - L.fx) / L.Wf, v0 = L.y0 / L.Hf, v1 = L.y1 / L.Hf;
    const uvk = [u0, u1, v0, v1].join();
    if (uvk !== lastUv) {
      gl.bindBuffer(gl.ARRAY_BUFFER, loc.uv);
      gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([u0, v1, u1, v1, u0, v0, u1, v0]), gl.STATIC_DRAW);
      gl.enableVertexAttribArray(loc.aUv); gl.vertexAttribPointer(loc.aUv, 2, gl.FLOAT, false, 0, 0);
      lastUv = uvk;
    }
    gl.uniform1f(loc.uMix, m);
    gl.uniform2f(loc.uTxA, 1 / texSize[0][0], 1 / texSize[0][1]);
    gl.uniform2f(loc.uTxB, 1 / texSize[1][0], 1 / texSize[1][1]);
    gl.uniform3f(loc.uFade, L.fadeL, L.fadeR, L.fadeTop);
    gl.viewport(0, 0, canvas.width, canvas.height);
    gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT);
    gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    drawnKey = k; dirty = false;
  }

  /* ---------- foto diam (fallback selama frame belum siap) ---------- */
  const stills = { empty: null, full: null };
  function loadStill(name, url) {
    if (!url) return;
    const img = new Image(); img.crossOrigin = 'anonymous'; img.decoding = 'async';
    img.onload = async () => { try { stills[name] = await createImageBitmap(img); dirty = true; } catch (e) { console.warn('still', e); } };
    img.onerror = () => console.warn('Still failed to load:', url);
    img.src = proxied(url);
  }

  /* ---------- worker cache frame ---------- */
  const WORKER_SRC = buildWorkerSource(TOTAL);
  const slots = new Array(TOTAL).fill(null);
  let avail = 0, got = 0, worker = null, tries = 0;
  function cacheSize() {
    const ch = Math.min(1920, Math.max(640, Math.ceil(L.Hf * L.dpr / 64) * 64));
    return { cw: Math.round(ch * 9 / 16 / 2) * 2, ch };
  }
  function startWorker() {
    if (!('VideoDecoder' in window) || !('OffscreenCanvas' in window) || !glOK) {
      console.warn('WebCodecs/OffscreenCanvas/WebGL2 missing: showing stills only'); return;
    }
    const url = URL.createObjectURL(new Blob([WORKER_SRC], { type: 'text/javascript' }));
    worker = new Worker(url);
    const { cw, ch } = cacheSize();
    worker.onmessage = (e) => {
      const d = e.data;
      if (d.blob) {
        if (!slots[d.i]) { slots[d.i] = d.blob; got++; }
        while (avail < TOTAL && slots[avail]) avail++;
      } else if (d.done) console.info('frame cache complete:', got, 'frames');
      else if (d.error) { console.warn('frame cache error:', d.error); retry(); }
    };
    worker.onerror = (e) => { console.warn('worker error', e.message); retry(); };
    worker.postMessage({
      clips: AS.clips.map(abs), mp4box: abs(AS.mp4box), cw, ch,
      timeline: config.timeline, places: config.clipPlaces || [], quality: config.jpegQuality || 0.9,
    });
  }
  function retry() {
    if (got > 0) return; // hanya sebelum ada frame yang masuk
    if (worker) { worker.terminate(); worker = null; }
    if (tries >= 3) return;
    tries++;
    setTimeout(startWorker, 1500 * tries);
  }

  /* ---------- LRU ImageBitmap ---------- */
  const bmps = new Map();
  const inflight = new Set();
  let shownA = -1, shownB = -1, lastDir = 1;
  function touch(i) { const b = bmps.get(i); bmps.delete(i); bmps.set(i, b); }
  function request(i) {
    inflight.add(i);
    createImageBitmap(slots[i]).then((b) => {
      inflight.delete(i);
      if (bmps.has(i)) { b.close(); return; }
      bmps.set(i, b); evict();
    }, () => inflight.delete(i));
  }
  function evict() {
    while (bmps.size > 72) {
      let victim = null;
      for (const k of bmps.keys()) { if (k !== shownA && k !== shownB) { victim = k; break; } }
      if (victim === null) break;
      bmps.get(victim).close(); bmps.delete(victim);
    }
  }
  function prefetch(cur, targetF) {
    const dir = targetF > cur ? 1 : targetF < cur ? -1 : lastDir; lastDir = dir;
    const far = dir > 0 ? Math.min(LAST, Math.max(cur, targetF) + 24) : Math.max(0, Math.min(cur, targetF) - 24);
    const list = [];
    for (let i = cur; dir > 0 ? i <= far : i >= far; i += dir) list.push(i);
    for (let k = 1; k <= 3; k++) list.push(cur - dir * k);
    let n = 0;
    for (const i of list) {
      if (i < 0 || i > LAST || ++n > 64) continue;
      if (bmps.has(i)) { touch(i); continue; }
      if (inflight.size >= 8) break;
      if (!slots[i] || inflight.has(i)) continue;
      request(i);
    }
  }

  /* ---------- scroll -> waktu video ---------- */
  function mapV(v) {
    if (v <= 0) return 0;
    for (let k = 1; k < KEYS.length; k++) {
      const [v1, t1] = KEYS[k], [v0, t0] = KEYS[k - 1];
      if (v <= v1) return t0 + (t1 - t0) * (v - v0) / (v1 - v0);
    }
    return END;
  }

  /* ---------- catatan tulisan tangan ---------- */
  function updateNote(t) {
    if (!note) return;
    let cur = null;
    for (const n of NOTES) if (t >= n[0] - .05 && t <= n[1]) { cur = n; break; }
    if (!cur) { note.style.opacity = 0; return; }
    if (noteKey !== cur[2]) {
      noteText.textContent = cur[2]; noteKey = cur[2];
      const nw = note.offsetWidth;
      let left, top;
      if (!L.mobile) { left = L.gcx - .9 * L.gw - nw; top = Math.max(120, L.gbase - 1.22 * L.gh); }
      else { left = Math.min(Math.max(L.gcx - .5 * L.gw - .35 * nw, 12), L.W - nw - 16); top = Math.max(96, L.gbase - 1.42 * L.gh); }
      note.style.left = left + 'px'; note.style.top = top + 'px';
    }
    const op = Math.max(0, Math.min(1, (t - cur[0] + .05) / .35, (cur[1] - t) / .3));
    note.style.opacity = op.toFixed(3);
  }

  /* ---------- loop utama (gsap.ticker, setelah Lenis) ---------- */
  let t = 0, prev = performance.now();
  function frame() {
    const now = performance.now();
    const dt = Math.min(.1, Math.max(0, (now - prev) / 1000)); prev = now;
    const v = (window.scrollY || document.documentElement.scrollTop) / innerHeight;
    const target = mapV(v);
    const framesReady = avail > 2;

    if (reduced) t = target;
    else if (framesReady) {
      const goal = avail < TOTAL ? Math.max(0, Math.min(target, (avail - 2) / FPS)) : target;
      let step = (goal - t) * (1 - Math.exp(-9 * dt));
      step = Math.max(-4 * dt, Math.min(4 * dt, step));
      t += step;
      if (Math.abs(goal - t) < .01) { const g = Math.round(goal * FPS) / FPS; t += (g - t) * Math.min(1, 12 * dt); }
    } else t = 0;

    if (framesReady && !reduced) {
      const f = Math.min(LAST, Math.max(0, t * FPS));
      const i = Math.floor(f), j = Math.min(LAST, i + 1), mix = i === LAST ? 0 : f - i;
      prefetch(i, Math.min(LAST, Math.round(target * FPS)));
      const A = bmps.get(i), B = bmps.get(j);
      if (A && (mix === 0 || B)) { shownA = i; shownB = j; draw(i, A, j, B, mix); }
      else if (A) { shownA = i; shownB = -1; draw(i, A, i, A, 0); }
      updateNote(t);
    } else {
      const useFull = reduced ? target >= END - 1e-6 : target > END - .3;
      const s = useFull ? (stills.full || stills.empty) : (stills.empty || null);
      if (s) draw(s === stills.full ? -11 : -10, s, 0, s, 0);
      updateNote(reduced ? target : 0);
    }
  }

  /* ---------- mulai ---------- */
  layout();
  addEventListener('resize', layout);
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(() => { fitHeads(); noteKey = null; });
  loadStill('empty', AS.stillEmpty);
  loadStill('full', AS.stillFull);
  if (!reduced) startWorker();
  gsap.ticker.add(frame);

  return {
    stop() { gsap.ticker.remove(frame); removeEventListener('resize', layout); if (worker) worker.terminate(); },
  };
}
