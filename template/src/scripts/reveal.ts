import { reducedMotion } from './smooth-scroll';

/**
 * Menambah class `in` ke tiap elemen saat 35% terlihat (sekali saja).
 * CSS yang menentukan animasinya (lihat styles/reveal.css).
 */
export function initReveals(selector = '.pin', threshold = 0.35) {
  const els = document.querySelectorAll(selector);
  if (reducedMotion() || !('IntersectionObserver' in window)) {
    els.forEach((el) => el.classList.add('in'));
    return;
  }
  const io = new IntersectionObserver(
    (es) => {
      for (const e of es) if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); }
    },
    { threshold },
  );
  els.forEach((el) => io.observe(el));
}
