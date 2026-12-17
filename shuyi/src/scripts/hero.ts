/**
 * Semua gerak hero "segar" Shuyi:
 * 1. intro saat halaman dibuka (gelas jatuh masuk, bahan melayang muncul),
 * 2. efek air datang dari video Dreamina (frame WebP di canvas), bukan GSAP:
 *    - intro: frame percikan (spinFrames) diputar SEKALI otomatis saat halaman dibuka,
 *      label HUD belum tampil selama intro,
 *    - loop: setelah intro, frame tetes (loopFrames) diputar terus; berhenti saat hero sudah
 *      lewat atau tab tersembunyi. Ujung daun gantung disejajarkan dengan titik drip-origin.
 *      Kalau loopFrames.count 0, tetes GSAP lama dipakai lagi,
 * 3. diam: gelas melayang, daun bergoyang, bahan di tepi layar naik turun, awan, segel (GSAP kecil),
 * 4. scroll: hero di-pin, teks kiri pergi, gelas pindah ke tengah (frame TIDAK ikut gulir),
 *    bahan melayang bergeser keluar, label muncul dan berganti, latar memudar ke warna susu teh.
 * Reduced motion: tanpa intro dan loop, hanya foto diam.
 * Tampah, bukit di mulut gelas dan panah 360 bersifat opsional (flag show* di config.ts).
 */
import { gsap, ScrollTrigger, initSmoothScroll, reducedMotion } from '@landing/template/scripts/smooth-scroll';
import type { FrameSequenceOptions } from '@landing/template/scripts/frame-sequence';
import { createFramePlayer, type FramePlayer } from './frame-player';

const SVGNS = 'http://www.w3.org/2000/svg';
const q = <T extends Element = HTMLElement>(s: string, r: ParentNode = document) => r.querySelector<T>(s)!;
const qo = <T extends Element = HTMLElement>(s: string, r: ParentNode = document) => r.querySelector<T>(s);
const qa = <T extends Element = HTMLElement>(s: string, r: ParentNode = document) => [...r.querySelectorAll<T>(s)];
const center = (el: Element) => { const b = el.getBoundingClientRect(); return { x: b.left + b.width / 2, y: b.top + b.height / 2 }; };

type HudSet = 'none' | 'a' | 'b';
interface SpinConfig extends FrameSequenceOptions { fit?: { scale: number; x: number; y: number } }

interface LoopConfig extends FrameSequenceOptions { fps?: number }

export function initHero(spin: SpinConfig, extra: { loop?: LoopConfig } = {}) {
  initSmoothScroll();
  const root = q('[data-hero]');
  if (!root) return;
  const reduced = reducedMotion();
  const mobile = () => innerWidth <= 820 || innerHeight > innerWidth * 1.05;

  /* ---------- frame sequence (Dreamina) ---------- */
  const canvas = q<HTMLCanvasElement>('[data-fs-canvas]', root);
  const still = q('[data-fs-still]', root);
  const loopCanvas = qo<HTMLCanvasElement>('[data-loop-canvas]', root);
  const loopCfg = extra.loop;
  const useLoop = !!loopCfg && loopCfg.count > 1 && !!loopCanvas;
  const useIntro = spin.count > 1;
  // dengan frame: tanpa 3D cadangan. Tanpa frame (count 0) putar 3D kecil saat gulir seperti dulu
  const hasFrames = useIntro;
  let introPlayer: FramePlayer | null = null;
  let loopPlayer: FramePlayer | null = null;
  let introDone = reduced || !useIntro; // selama false, label HUD ditahan
  let introLoaded = false, introTlReached = false, introStarted = false;
  let loopLoaded = false, loopOn = false, scrolledPast = false;
  let introEnded = reduced || !useIntro, fadeDone = false;
  const fitTo = (c: HTMLCanvasElement) => { if (spin.fit) gsap.set(c, { scale: spin.fit.scale, xPercent: spin.fit.x, yPercent: spin.fit.y }); };
  const syncLoop = () => {
    if (!loopOn || !loopPlayer) return;
    if (scrolledPast || document.hidden) loopPlayer.pause(); else loopPlayer.resume();
  };
  const hideIntro = () => { canvas.style.visibility = 'hidden'; };

  // loop masuk dengan crossfade (bukan potong keras): canvas loop dinaikkan dari 0 ke 1 di atas canvas intro
  function startLoop() {
    if (loopOn || !loopPlayer || !loopCanvas || !loopLoaded) return;
    loopOn = true;
    loopCanvas.style.transition = 'none'; // transisi CSS .fs-canvas bentrok dengan tween GSAP
    loopCanvas.style.visibility = 'visible';
    gsap.set(loopCanvas, { opacity: 0 });
    loopPlayer.play();
    gsap.to(loopCanvas, {
      opacity: 1, duration: 0.6, ease: 'power1.inOut',
      onComplete: () => { fadeDone = true; if (introEnded) hideIntro(); },
    });
    syncLoop();
  }
  function afterIntro() {
    introDone = true;
    introEnded = true;
    applyHud();
    if (fadeDone) hideIntro();
    startLoop(); // kalau loop belum siap, frame terakhir intro tetap tampil dan startLoop dipanggil lagi saat siap
  }
  function tryIntro() {
    if (reduced || introStarted || !introLoaded || !introTlReached || !introPlayer) return;
    introStarted = true;
    // 0.5 detik sebelum intro habis loop mulai masuk (crossfade); kalau belum siap, dilakukan saat intro selesai
    introPlayer.play(afterIntro, { onNearEnd: 0.5, cb: startLoop });
  }

  if (!reduced) {
    // unduh semua frame sebagai blob, decode hanya jendela kecil di depan playhead (lihat frame-player.ts)
    if (useIntro) {
      introPlayer = createFramePlayer(canvas, { ...spin, fps: (spin as { introFps?: number }).introFps ?? 24, loop: false }, still);
      if (!introPlayer) { introLoaded = true; Promise.resolve().then(afterIntro); } // tunda: applyHud memakai variabel yang dideklarasi di bawah
    }
    const introReady = introPlayer ? introPlayer.load() : Promise.resolve();
    if (introPlayer) {
      introReady.then(() => {
        fitTo(canvas);
        introLoaded = true;
        tryIntro();
      });
    }
    if (useLoop) {
      // loop dimuat di latar setelah blob intro selesai diunduh.
      // Frame terakhir loop sama dengan pertama, jadi dibuang satu supaya tidak dobel
      loopPlayer = createFramePlayer(loopCanvas!, { ...loopCfg!, count: loopCfg!.count - 1, fps: loopCfg!.fps ?? 24, loop: true, reveal: false }, null);
      introReady.then(() => (loopPlayer ? loopPlayer.load() : undefined)).then(() => {
        if (!loopPlayer) return;
        // loop tetes memakai bingkai aslinya, tanpa fit intro
        loopPlayer.drawFrame(0); // frame pertama sudah tergambar (canvas masih tak terlihat) sebelum crossfade
        loopLoaded = true;
        if (introEnded) startLoop();
      });
    }
  }

  /* ---------- garis label ---------- */
  const svg = q<SVGSVGElement>('[data-lines]', root);
  const lineG = q<SVGGElement>('[data-line-group]', svg);
  const dripG = q<SVGGElement>('[data-drip-group]', svg);
  const huds = qa('[data-hud]', root).map((el) => {
    const id = el.dataset.hud!;
    const path = document.createElementNS(SVGNS, 'path');
    path.setAttribute('class', 'hud-line');
    const dot = document.createElementNS(SVGNS, 'circle');
    dot.setAttribute('class', 'hud-dot');
    dot.setAttribute('r', '3.5');
    lineG.append(path, dot);
    return { el, id, set: el.dataset.set!, box: q('[data-hud-box]', el), anchor: q(`[data-anchor="${id}"]`, root), path, dot, len: 0, shown: 0 };
  });

  function drawLines() {
    for (const h of huds) {
      const vis = Number(getComputedStyle(h.el).opacity);
      if (vis < 0.01) { h.path.style.opacity = '0'; h.dot.style.opacity = '0'; continue; }
      const a = center(h.anchor);
      const b = h.box.getBoundingClientRect();
      const right = b.left > a.x; // label di kanan titik
      const bx = right ? b.left - 8 : b.right + 8;
      const by = b.top + b.height / 2;
      const ex = right ? bx - Math.min(60, Math.abs(bx - a.x) * 0.25) : bx + Math.min(60, Math.abs(bx - a.x) * 0.25);
      h.path.setAttribute('d', `M${a.x.toFixed(1)},${a.y.toFixed(1)}L${ex.toFixed(1)},${by.toFixed(1)}L${bx.toFixed(1)},${by.toFixed(1)}`);
      const len = Math.hypot(ex - a.x, by - a.y) + Math.abs(bx - ex);
      h.path.style.strokeDasharray = `${len}`;
      h.path.style.strokeDashoffset = `${len * (1 - h.shown)}`;
      h.path.style.opacity = String(vis);
      h.dot.setAttribute('cx', a.x.toFixed(1));
      h.dot.setAttribute('cy', a.y.toFixed(1));
      h.dot.style.opacity = String(vis * h.shown);
    }
  }

  /* ---------- teks acak (scramble) untuk nama label ---------- */
  const CH = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
  function scramble(el: HTMLElement, dur = 0.6) {
    const final = el.dataset.text || (el.dataset.text = el.textContent || '');
    const o = { p: 0 };
    return gsap.to(o, {
      p: 1, duration: dur, ease: 'none',
      onUpdate() {
        const n = Math.floor(o.p * final.length);
        el.textContent = final.slice(0, n) + final.slice(n).replace(/\S/g, () => CH[(Math.random() * CH.length) | 0]);
      },
      onComplete() { el.textContent = final; },
    });
  }

  function showSet(set: HudSet, instant = false) {
    for (const h of huds) {
      const on = set !== 'none' && h.set.includes(set);
      const wasOn = h.el.classList.contains('on');
      if (on === wasOn && !instant) continue;
      h.el.classList.toggle('on', on);
      gsap.killTweensOf(h);
      if (instant) { h.shown = on ? 1 : 0; gsap.set(h.el, { autoAlpha: on ? 1 : 0 }); continue; }
      if (on) {
        gsap.set(h.el, { autoAlpha: 1 });
        gsap.fromTo(qa('.c', h.el), { scale: 0.2, opacity: 0 }, { scale: 1, opacity: 1, duration: 0.45, stagger: 0.04, ease: 'back.out(2)' });
        gsap.fromTo(h.box, { clipPath: 'inset(0 100% 0 0)' }, { clipPath: 'inset(0 0% 0 0)', duration: 0.5, ease: 'expo.out', delay: 0.1 });
        gsap.fromTo(q('.hud-tick', h.el), { scaleX: 0 }, { scaleX: 1, duration: 0.4, delay: 0.25, ease: 'power3.out' });
        scramble(q('[data-scramble]', h.el)).delay(0.12);
        gsap.to(h, { shown: 1, duration: 0.7, ease: 'power2.out' });
      } else {
        gsap.to(h, { shown: 0, duration: 0.3 });
        gsap.to(h.el, { autoAlpha: 0, duration: 0.3 });
      }
    }
  }

  /* ---------- daun bergoyang ---------- */
  const sprigs = qa<SVGElement | HTMLElement>('[data-sprig]', root);
  function swayLeaves() {
    for (const s of sprigs) {
      const g = s.querySelector('.sprig-g') || s.querySelector('img');
      if (!g) continue;
      const amp = 2 + Math.random() * 1.5; // ±3°
      const opts = g instanceof SVGElement ? { svgOrigin: '0 0' } : { transformOrigin: '50% 0%' };
      gsap.fromTo(g, { rotation: -amp, ...opts }, { rotation: amp, ...opts, duration: 4 + Math.random() * 2, ease: 'sine.inOut', yoyo: true, repeat: -1, delay: -Math.random() * 5 });
      qa('.leaf', s).forEach((l) =>
        gsap.fromTo(l, { rotation: -2, svgOrigin: '0 0' }, { rotation: 2.5, svgOrigin: '0 0', duration: 2.4 + Math.random() * 2, ease: 'sine.inOut', yoyo: true, repeat: -1, delay: -Math.random() * 3 }),
      );
      qa('.dew', s).forEach((d) => gsap.to(d, { opacity: 0.55, duration: 1.2 + Math.random(), yoyo: true, repeat: -1, ease: 'sine.inOut', delay: Math.random() * 2 }));
    }
  }

  /* ---------- tetes air dari daun atas ke gelas ---------- */
  const tip = root.querySelector('[data-drip-tip]');
  const surface = q('[data-anchor="surface"]', root);
  const hang = root.querySelector<HTMLElement>('.lf-hang');
  const impact = qo<HTMLElement>('[data-impact-splash]', root);
  const dripOrigin = qo('[data-anchor="drip-origin"]', root);
  function placeHang() {
    // ujung daun gantung disejajarkan dengan titik tetes di video loop (x dan y);
    // tanpa loop, cukup di atas permukaan jelly (x saja)
    if (!hang || !tip) return;
    gsap.set(hang, { x: 0, y: 0 });
    const t = center(tip);
    if (useLoop && dripOrigin) {
      const d = center(dripOrigin);
      gsap.set(hang, { x: d.x - t.x, y: d.y - t.y });
    } else {
      gsap.set(hang, { x: center(surface).x - t.x });
    }
  }
  function mk<K extends keyof SVGElementTagNameMap>(tag: K, attrs: Record<string, string | number>) {
    const e = document.createElementNS(SVGNS, tag);
    for (const k in attrs) e.setAttribute(k, String(attrs[k]));
    return e;
  }
  const DROP = 'M0,-11 C3.5,-5 6,-1.5 6,2.2 A6,6 0 1 1 -6,2.2 C-6,-1.5 -3.5,-5 0,-11Z';
  let dripTl: gsap.core.Timeline | null = null;
  // percikan susu teh saat tetes kena: muncul, membesar, hilang (satu tween, yang lama dimatikan)
  function splashImpact() {
    if (!impact) return;
    gsap.killTweensOf(impact);
    gsap.set(impact, { opacity: 0, scale: 0.35, transformOrigin: '50% 100%' });
    gsap.timeline()
      .to(impact, { opacity: 1, duration: 0.18, ease: 'power2.out' }, 0)
      .to(impact, { scale: 1.05, duration: 0.75, ease: 'power2.out' }, 0)
      .to(impact, { opacity: 0, duration: 0.4, ease: 'power1.in' }, 0.35);
  }
  function drip() {
    if (!tip) return;
    const t0 = center(tip);
    const drop = mk('g', {});
    const body = mk('path', { d: DROP, class: 'drop' });
    const shine = mk('circle', { r: 1.6, cx: -2, cy: 0.5, fill: '#fff', 'fill-opacity': 0.85 });
    drop.append(body, shine);
    dripG.append(drop);
    const p = { x: t0.x, y: t0.y + 4, s: 0, sy: 1 };
    const render = () => drop.setAttribute('transform', `translate(${p.x.toFixed(1)} ${p.y.toFixed(1)}) scale(${(p.s).toFixed(3)} ${(p.s * p.sy).toFixed(3)})`);
    render();
    const tl = gsap.timeline({ onComplete: () => { drop.remove(); dripTl = gsap.delayedCall(1 + Math.random() * 2, drip) as unknown as gsap.core.Timeline; } });
    // a. tetes membesar di ujung daun (ikut daun yang bergoyang)
    tl.to(p, { s: 1, duration: 1.6, ease: 'sine.out', onUpdate() { const c = center(tip); p.x = c.x; p.y = c.y + 4 + 6 * p.s; render(); } });
    // b. jatuh ke permukaan jelly
    tl.to(p, { y: () => center(surface).y - 4, duration: 0.45, ease: 'power2.in', onUpdate: render });
    tl.to(p, { sy: 1.6, duration: 0.45, ease: 'power2.in' }, '<');
    // c. kena: riak + cipratan
    tl.add(() => {
      const c = center(surface);
      drop.style.opacity = '0';
      splashImpact();
      for (let i = 0; i < 2; i++) {
        const e = mk('ellipse', { cx: c.x, cy: c.y, rx: 2, ry: 0.8, class: 'ripple' });
        dripG.append(e);
        gsap.to(e, { attr: { rx: 26 + i * 12, ry: 7 + i * 3 }, opacity: 0, duration: 0.6 + i * 0.15, delay: i * 0.08, ease: 'power2.out', onComplete: () => e.remove() });
      }
      for (let i = 0; i < 4; i++) {
        const e = mk('circle', { cx: c.x, cy: c.y, r: 1.2 + Math.random() * 1.2, class: 'splash' });
        dripG.append(e);
        const dx = (Math.random() - 0.5) * 46, up = 14 + Math.random() * 18, o = { t: 0 };
        gsap.to(o, { t: 1, duration: 0.55, ease: 'none', onUpdate() { e.setAttribute('cx', (c.x + dx * o.t).toFixed(1)); e.setAttribute('cy', (c.y - up * 4 * o.t * (1 - o.t) + 4 * o.t).toFixed(1)); e.setAttribute('opacity', (1 - o.t).toFixed(2)); }, onComplete: () => e.remove() });
      }
    });
    tl.to({}, { duration: 0.7 });
    dripTl = tl;
  }

  /* ---------- intro ---------- */
  const rise = qa('[data-rise]', root);
  const cupIntro = q('[data-cup-intro]', root);
  const fades = qa('.fade-in', root);
  const tray = qa('.tray', root);
  const floaters = qa<HTMLElement>('[data-floater]', root);
  const mouth = qo('[data-mouth]', root);
  const clouds = qa('[data-cloud]', root);
  const seal = q('[data-seal]', root);
  const navEls = qa('[data-nav] > *');

  const idle: gsap.core.Animation[] = [];
  // bahan di tepi layar naik turun pelan, tiap satu beda fase (dipanggil setelah intro bahan itu selesai)
  function floatIdle(el: HTMLElement) {
    idle.push(gsap.to(el, { y: (Math.random() < 0.5 ? -1 : 1) * (8 + Math.random() * 8), rotation: `+=${(Math.random() < 0.5 ? -1 : 1) * (3 + Math.random() * 3)}`, duration: 3.5 + Math.random() * 2.5, ease: 'sine.inOut', yoyo: true, repeat: -1, delay: Math.random() * 2 }));
  }
  function startIdle() {
    if (reduced) return;
    // gelas melayang pelan di atas tampah
    idle.push(gsap.to(q('[data-cup-float]', root), { y: -10, rotation: 0.8, duration: 3.2, ease: 'sine.inOut', yoyo: true, repeat: -1, startAt: { y: 0, rotation: -0.8 } }));
    clouds.forEach((c, i) => idle.push(gsap.to(c, { x: (i % 2 ? -1 : 1) * (18 + i * 6), duration: 9 + i * 2, ease: 'sine.inOut', yoyo: true, repeat: -1 })));
    idle.push(gsap.to(seal, { rotation: 6, y: -6, duration: 4.2, ease: 'sine.inOut', yoyo: true, repeat: -1, startAt: { rotation: -4, y: 0 } }));
    swayLeaves();
    if (!useLoop) gsap.delayedCall(0.6, drip); // tetes GSAP hanya kalau tidak ada video loop
  }

  placeHang();
  if (reduced) {
    showSet('none', true);
  } else {
    const tl = gsap.timeline({ defaults: { ease: 'expo.out' }, delay: 0.15 });
    if (tray.length) tl.from(tray, { scale: 0.7, opacity: 0, duration: 1.2, transformOrigin: '50% 55%' }, 0.15);
    if (mouth) tl.from(mouth, { scaleY: 0, transformOrigin: '50% 100%', duration: 1.1, ease: 'power3.out' }, 0.85);
    // hanya transform dan opacity (murah); gerak diam tiap bahan baru mulai setelah intronya selesai supaya tidak bentrok di y
    floaters.forEach((el, i) => tl.fromTo(el, { opacity: 0, y: 24, scale: 0.85 }, { opacity: 1, y: 0, scale: 1, duration: 1.2, ease: 'power3.out', force3D: true, onComplete: () => floatIdle(el) }, 0.5 + i * 0.1));
    tl.from(q('[data-hills]', root), { yPercent: 10, opacity: 0, duration: 1.8, ease: 'power3.out' }, 0)
      .from(clouds, { y: 30, opacity: 0, scale: 0.9, duration: 1.4, stagger: 0.1, ease: 'power3.out' }, 0.1)
      .from(rise, { yPercent: 105, duration: 1.2, stagger: 0.08 }, 0.05)
      .from(cupIntro, { y: -160, opacity: 0, duration: 1.3, force3D: true }, 0.25)
      .from(qa('.lf', root), { opacity: 0, y: (i) => (i % 2 ? 40 : -40), duration: 1.4, stagger: 0.06 }, 0.3)
      .from(seal, { scale: 0, rotation: -40, duration: 1, ease: 'back.out(1.8)' }, 0.9)
      .from(fades, { y: 18, opacity: 0, duration: 0.9, stagger: 0.08 }, 0.7)
      .from(navEls, { y: -14, opacity: 0, duration: 0.8, stagger: 0.05 }, 0.9)
      .add(startIdle, 1.1)
      .add(() => { introTlReached = true; tryIntro(); }, 0.25);
  }

  /* ---------- parallax mouse untuk daun depan ---------- */
  if (!reduced && matchMedia('(pointer: fine)').matches) {
    const front = q('.h-leaves-front', root), back = q('.h-leaves-back', root);
    const fx = gsap.quickTo(front, 'x', { duration: 1.2, ease: 'power3' }), fy = gsap.quickTo(front, 'y', { duration: 1.2, ease: 'power3' });
    const bx = gsap.quickTo(back, 'x', { duration: 1.6, ease: 'power3' }), by = gsap.quickTo(back, 'y', { duration: 1.6, ease: 'power3' });
    // bahan melayang ikut bergeser menurut depth (yang depan lebih jauh), lewat wadahnya
    const layers = [qo('.h-floaters-back', root), qo('.h-floaters-front', root)];
    const fl = layers.map((el, i) => el && ({
      x: gsap.quickTo(el, 'x', { duration: 1.4, ease: 'power3' }), y: gsap.quickTo(el, 'y', { duration: 1.4, ease: 'power3' }), k: i ? 1 : 0.5,
    }));
    addEventListener('pointermove', (e) => {
      const nx = e.clientX / innerWidth - 0.5, ny = e.clientY / innerHeight - 0.5;
      fx(nx * -20); fy(ny * -14); bx(nx * 8); by(ny * 6);
      fl.forEach((f) => { if (f) { f.x(nx * -28 * f.k); f.y(ny * -20 * f.k); } });
    });
  }

  /* ---------- scroll: pin + pindah gelas ---------- */
  const cupScroll = q('[data-cup-scroll]', root);
  const hillsEl = q('[data-hills]', root);
  const cupPos = q('[data-cup-pos]', root);
  const orbit = qo<SVGPathElement>('.orbit-path', root);
  const orbitEls = [qo('[data-orbit]', root), qo('[data-orbit-label]', root)].filter((e): e is HTMLElement => !!e);
  if (orbit) gsap.set(orbit, { strokeDasharray: 1, strokeDashoffset: 1 });
  if (orbitEls.length) gsap.set(orbitEls, { opacity: 0 });
  const bar = q('[data-scroll-bar]', root);
  const count = q('[data-scroll-count]', root);
  let set: HudSet = 'none';
  let lastP = 0;
  function applyHud() {
    // selama intro belum selesai label HUD tidak tampil
    const want: HudSet = !introDone ? 'none' : lastP < 0.12 ? 'none' : lastP > 0.45 ? 'b' : 'a';
    if (want !== set) { set = want; showSet(set); }
  }
  const mm = gsap.matchMedia();
  mm.add({ reduce: '(prefers-reduced-motion: reduce)', ok: '(prefers-reduced-motion: no-preference)' }, (ctx) => {
    if (ctx.conditions!.reduce) return;
    const st = gsap.timeline({
      defaults: { ease: 'none' },
      scrollTrigger: {
        trigger: root, start: 'top top', end: '+=220%', pin: true, scrub: 1, invalidateOnRefresh: true,
        onUpdate(self) {
          const p = self.progress;
          lastP = p;
          placeHang();
          applyHud();
          gsap.set(bar, { scaleX: Math.max(0.08, p) });
          count.textContent = `0${Math.min(5, 1 + Math.floor(p * 2.2))} / 05`;
          // jeda gerak diam saat hero sudah lewat
          const pause = p > 0.97;
          idle.forEach((a) => a.paused(pause));
          scrolledPast = pause;
          syncLoop();
        },
      },
    });
    // teks kiri pergi, gelas pindah ke tengah (frame video tidak ikut gulir).
    // Tanpa frame Dreamina: putar 3D kecil sebagai cadangan.
    st.to(qa('.h-copy, .h-vert', root), { y: -60, opacity: 0, duration: 0.18, ease: 'power2.in' }, 0)
      .to(seal, { x: 80, opacity: 0, duration: 0.18, ease: 'power2.in' }, 0)
      .to(cupPos, { left: '50%', top: '54%', duration: 0.22, ease: 'power2.inOut' }, 0)
      .to(cupScroll, { scale: 1.18, duration: 0.3, ease: 'power1.inOut' }, 0.05)
      .to(clouds, { y: -80, opacity: 0.4, duration: 0.6, stagger: 0.02 }, 0);
    if (tray.length) st.to(tray, { opacity: 0, y: 40, duration: 0.18 }, 0.1);
    // bahan melayang bergeser keluar dari tengah layar dan naik, makin kuat menurut depth.
    // Lewat variabel CSS --dx/--dy (properti translate) supaya tidak bentrok dengan gerak diam (transform)
    floaters.forEach((el) => {
      const d = Number(el.dataset.depth) || 0.5;
      const r = el.getBoundingClientRect();
      const away = r.left + r.width / 2 < innerWidth / 2 ? -1 : 1;
      st.to(el, { '--dx': `${away * 80 * d}px`, '--dy': `${-140 * d}px`, duration: 0.75 }, 0);
    });
    if (!hasFrames) {
      st.to(cupScroll, { keyframes: [
        { rotationY: 26, duration: 0.25, ease: 'sine.inOut' },
        { rotationY: -22, duration: 0.3, ease: 'sine.inOut' },
        { rotationY: 0, duration: 0.2, ease: 'sine.inOut' },
      ] }, 0);
    }
    st.to(hillsEl, { yPercent: 8, duration: 1 }, 0)
      .to(q('[data-wash]', root), { opacity: 1, duration: 0.25 }, 0.75)
      .to(qa('.h-huds, .h-lines, .h-foot, .h-leaves, .h-clouds, .h-floaters', root), { opacity: 0, duration: 0.2 }, 0.78)
      .to(q('[data-cup-pos]', root), { opacity: 0, scale: 0.92, duration: 0.15 }, 0.85);
    if (orbit && orbitEls.length) {
      st.to(orbitEls, { opacity: 1, duration: 0.06 }, 0.2)
        .to(orbit, { strokeDashoffset: 0, duration: 0.32, ease: 'power1.inOut' }, 0.2)
        .to(orbitEls, { opacity: 0, duration: 0.1 }, 0.66);
    }
    return () => {};
  });

  /* ---------- jalan terus: garis label tiap frame ---------- */
  gsap.ticker.add(drawLines);
  addEventListener('resize', () => { placeHang(); ScrollTrigger.refresh(); });

  // hemat baterai: tetes berhenti saat tab tidak terlihat
  document.addEventListener('visibilitychange', () => { if (dripTl) dripTl.paused(document.hidden); if (introStarted && !introEnded) { if (document.hidden) introPlayer?.pause(); else introPlayer?.resume(); } syncLoop(); });
  void mobile;
}
