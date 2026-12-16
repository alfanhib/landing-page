import Lenis from 'lenis';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

export const reducedMotion = (): boolean =>
  typeof matchMedia !== 'undefined' && matchMedia('(prefers-reduced-motion: reduce)').matches;

let lenis: Lenis | null = null;
let started = false;

export interface SmoothScrollOptions {
  duration?: number;
  wheelMultiplier?: number;
  /** durasi scroll saat klik link #anchor */
  anchorDuration?: number;
}

/**
 * Lenis + GSAP dalam satu jam (gsap.ticker), jadi ScrollTrigger dan Lenis
 * selalu membaca posisi scroll yang sama. Aman dipanggil berkali-kali.
 * Kalau pengguna minta gerak dikurangi, Lenis tidak dipakai.
 */
export function initSmoothScroll(opts: SmoothScrollOptions = {}): Lenis | null {
  if (started) return lenis;
  started = true;
  if (!reducedMotion()) {
    lenis = new Lenis({
      duration: opts.duration ?? 1.4,
      wheelMultiplier: opts.wheelMultiplier ?? 0.9,
      smoothWheel: true,
      easing: (t: number) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
    });
    lenis.on('scroll', ScrollTrigger.update);
    gsap.ticker.add((time) => lenis!.raf(time * 1000));
    gsap.ticker.lagSmoothing(0);
  }
  const anchorDuration = opts.anchorDuration ?? 2;
  document.querySelectorAll<HTMLAnchorElement>('a[href^="#"]').forEach((a) =>
    a.addEventListener('click', (e) => {
      const href = a.getAttribute('href')!;
      const el = href.length > 1 ? document.querySelector(href) : null;
      if (!el) return;
      e.preventDefault();
      if (lenis) lenis.scrollTo(href, { duration: anchorDuration });
      else el.scrollIntoView({ behavior: reducedMotion() ? 'auto' : 'smooth' });
    }),
  );
  return lenis;
}

export const getLenis = () => lenis;
export { gsap, ScrollTrigger };
