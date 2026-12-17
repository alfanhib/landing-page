/**
 * Semua gerak hero Shuyi (lihat docs/konsep/rencana-animasi-dan-prompt-dreamina.md):
 * 1. intro saat halaman dibuka, 2. diam (gelas melayang, daun bergoyang, tetes air),
 * 3. scroll: hero di-pin, gelas berputar (frame Dreamina atau gerak cadangan),
 *    label berganti, panah 360° muncul, latar memudar ke warna susu teh.
 */
import { gsap, ScrollTrigger, initSmoothScroll, reducedMotion } from '@landing/template/scripts/smooth-scroll';
import { createFrameSequence, type FrameSequenceOptions } from '@landing/template/scripts/frame-sequence';

const SVGNS = 'http://www.w3.org/2000/svg';
const q = <T extends Element = HTMLElement>(s: string, r: ParentNode = document) => r.querySelector<T>(s)!;
const qa = <T extends Element = HTMLElement>(s: string, r: ParentNode = document) => [...r.querySelectorAll<T>(s)];
const center = (el: Element) => { const b = el.getBoundingClientRect(); return { x: b.left + b.width / 2, y: b.top + b.height / 2 }; };

interface SpinConfig extends FrameSequenceOptions { fit?: { scale: number; x: number; y: number } }

export function initHero(spin: SpinConfig) {
  initSmoothScroll();
  const root = q('[data-hero]');
  if (!root) return;
  const reduced = reducedMotion();
  const mobile = () => innerWidth <= 820 || innerHeight > innerWidth * 1.05;

  /* ---------- frame sequence (Dreamina) ---------- */
  const canvas = q<HTMLCanvasElement>('[data-fs-canvas]', root);
  const still = q('[data-fs-still]', root);
  const seq = createFrameSequence(canvas, spin, still);
  if (seq && spin.fit) gsap.set(canvas, { scale: spin.fit.scale, xPercent: spin.fit.x, yPercent: spin.fit.y });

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

  function showSet(set: 'a' | 'b', instant = false) {
    for (const h of huds) {
      const on = h.set.includes(set);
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
  function placeHang() {
    // daun gantung ditaruh tepat di atas permukaan jelly
    if (!hang || !tip) return;
    gsap.set(hang, { x: 0 });
    const t = center(tip), s = center(surface);
    gsap.set(hang, { x: s.x - t.x });
  }
  function mk<K extends keyof SVGElementTagNameMap>(tag: K, attrs: Record<string, string | number>) {
    const e = document.createElementNS(SVGNS, tag);
    for (const k in attrs) e.setAttribute(k, String(attrs[k]));
    return e;
  }
  const DROP = 'M0,-11 C3.5,-5 6,-1.5 6,2.2 A6,6 0 1 1 -6,2.2 C-6,-1.5 -3.5,-5 0,-11Z';
  let dripTl: gsap.core.Timeline | null = null;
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
  const jelly = q('[data-jelly]', root);
  const navEls = qa('[data-nav] > *');

  const idle: gsap.core.Animation[] = [];
  function startIdle() {
    if (reduced) return;
    idle.push(gsap.to(q('[data-cup-float]', root), { y: 8, rotation: 1.5, duration: 3, ease: 'sine.inOut', yoyo: true, repeat: -1, startAt: { y: -8, rotation: -1.5 } }));
    idle.push(gsap.to(jelly, { y: -10, duration: 3.6, ease: 'sine.inOut', yoyo: true, repeat: -1 }));
    swayLeaves();
    gsap.delayedCall(0.6, drip);
  }

  placeHang();
  if (reduced) {
    showSet('a', true);
  } else {
    const tl = gsap.timeline({ defaults: { ease: 'expo.out' }, delay: 0.15 });
    tl.from(q('[data-sun]', root), { scale: 0.86, opacity: 0, duration: 1.6, ease: 'power3.out' }, 0)
      .from(q('[data-ink]', root), { yPercent: 8, opacity: 0, duration: 1.8, ease: 'power3.out' }, 0)
      .from(rise, { yPercent: 105, duration: 1.2, stagger: 0.08 }, 0.05)
      .from(cupIntro, { y: 120, rotation: 11, filter: 'blur(6px)', opacity: 0, duration: 1.3 }, 0.1)
      .from(qa('.lf', root), { opacity: 0, y: (i) => (i % 2 ? 40 : -40), duration: 1.4, stagger: 0.06 }, 0.2)
      .from(jelly, { y: 120, opacity: 0, duration: 1.2 }, 0.4)
      .add(() => showSet('a'), 0.75)
      .from(fades, { y: 18, opacity: 0, duration: 0.9, stagger: 0.08 }, 0.9)
      .from(navEls, { y: -14, opacity: 0, duration: 0.8, stagger: 0.05 }, 0.9)
      .add(startIdle, 1.1);
  }

  /* ---------- parallax mouse untuk daun depan ---------- */
  if (!reduced && matchMedia('(pointer: fine)').matches) {
    const front = q('.h-leaves-front', root), back = q('.h-leaves-back', root);
    const fx = gsap.quickTo(front, 'x', { duration: 1.2, ease: 'power3' }), fy = gsap.quickTo(front, 'y', { duration: 1.2, ease: 'power3' });
    const bx = gsap.quickTo(back, 'x', { duration: 1.6, ease: 'power3' }), by = gsap.quickTo(back, 'y', { duration: 1.6, ease: 'power3' });
    addEventListener('pointermove', (e) => {
      const nx = e.clientX / innerWidth - 0.5, ny = e.clientY / innerHeight - 0.5;
      fx(nx * -20); fy(ny * -14); bx(nx * 8); by(ny * 6);
    });
  }

  /* ---------- scroll: pin + putar ---------- */
  const cupScroll = q('[data-cup-scroll]', root);
  const sun = q('[data-sun]', root);
  const inkEl = q('[data-ink]', root);
  const orbit = q<SVGPathElement>('.orbit-path', root);
  const orbitLabel = q('[data-orbit-label]', root);
  gsap.set(orbit, { strokeDasharray: 1, strokeDashoffset: 1 });
  gsap.set([q('[data-orbit]', root), orbitLabel], { opacity: 0 });
  const bar = q('[data-scroll-bar]', root);
  const count = q('[data-scroll-count]', root);
  let set: 'a' | 'b' = 'a';
  const mm = gsap.matchMedia();
  mm.add({ reduce: '(prefers-reduced-motion: reduce)', ok: '(prefers-reduced-motion: no-preference)' }, (ctx) => {
    if (ctx.conditions!.reduce) return;
    const st = gsap.timeline({
      defaults: { ease: 'none' },
      scrollTrigger: {
        trigger: root, start: 'top top', end: '+=220%', pin: true, scrub: 1,
        onUpdate(self) {
          const p = self.progress;
          seq?.set(gsap.utils.clamp(0, 1, (p - 0.05) / 0.7));
          const want = p > 0.38 ? 'b' : 'a';
          if (want !== set) { set = want; showSet(set); }
          gsap.set(bar, { scaleX: Math.max(0.08, p) });
          count.textContent = `0${Math.min(5, 1 + Math.floor(p * 2.2))} / 05`;
          // jeda gerak diam saat hero sudah lewat
          const pause = p > 0.97;
          idle.forEach((a) => a.paused(pause));
        },
      },
    });
    // gelas: tegak + putar. Tanpa frame Dreamina: putar 3D kecil sebagai cadangan.
    // CSS memberi miring -13deg (rotate); rotation +13 di sini membuat gelas tegak.
    st.to(cupScroll, { rotation: 13, scale: 1.05, duration: 0.7, ease: 'power1.inOut' }, 0);
    if (!seq) {
      st.to(cupScroll, { keyframes: [
        { rotationY: 26, duration: 0.25, ease: 'sine.inOut' },
        { rotationY: -22, duration: 0.3, ease: 'sine.inOut' },
        { rotationY: 0, duration: 0.2, ease: 'sine.inOut' },
      ] }, 0);
    }
    st.to(qa('.h-type-top [data-rise]', root), { yPercent: -30, opacity: 0.18, duration: 0.45 }, 0)
      .to(q('.h-type-bottom', root), { yPercent: 25, opacity: 0.3, duration: 0.5 }, 0.1)
      .to(sun, { scale: 1.12, duration: 1 }, 0)
      .to(inkEl, { yPercent: -6, duration: 1 }, 0)
      .to([q('[data-orbit]', root), orbitLabel], { opacity: 1, duration: 0.06 }, 0.1)
      .to(orbit, { strokeDashoffset: 0, duration: 0.32, ease: 'power1.inOut' }, 0.1)
      .to([q('[data-orbit]', root), orbitLabel], { opacity: 0, duration: 0.1 }, 0.62)
      .to(q('.h-leaves-front', root), { scale: 1.12, opacity: 0.85, duration: 1 }, 0)
      .to(jelly, { yPercent: 60, duration: 0.8 }, 0)
      .to(q('[data-wash]', root), { opacity: 1, duration: 0.25 }, 0.75)
      .to(qa('.h-huds, .h-lines, .h-meta, .h-foot, .h-vert, .h-leaves, .h-type, .h-jelly', root), { opacity: 0, duration: 0.2 }, 0.78)
      .to(q('[data-cup-pos]', root), { opacity: 0, scale: 0.92, duration: 0.15 }, 0.85);
    return () => {};
  });

  /* ---------- jalan terus: garis label tiap frame ---------- */
  gsap.ticker.add(drawLines);
  addEventListener('resize', () => { placeHang(); ScrollTrigger.refresh(); });

  // hemat baterai: tetes berhenti saat tab tidak terlihat
  document.addEventListener('visibilitychange', () => { if (dripTl) dripTl.paused(document.hidden); });
  void mobile;
}
