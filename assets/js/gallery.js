import { gallery } from './content.js';
import { trapFocus, lockScroll } from './nav.js';

const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
const pad = (n) => String(n).padStart(2, '0');

/* Traka koja polako klizi i uspori kad je miš preko nje */
function initStrip() {
  const strip = document.querySelector('[data-strip]');
  const toggle = document.querySelector('[data-strip-toggle]');
  if (!strip) return;

  if (reduceMotion.matches) {
    toggle?.setAttribute('hidden', '');
    return;
  }

  strip.classList.add('is-moving');
  const track = strip.querySelector('.strip__track');
  const anim = () => track.getAnimations()[0];

  let target = 1;
  let rate = 1;
  let raf = 0;
  const ease = () => {
    rate += (target - rate) * 0.08;
    const a = anim();
    if (a) a.playbackRate = rate;
    if (Math.abs(target - rate) > 0.005) raf = requestAnimationFrame(ease);
  };
  const setRate = (r) => {
    target = r;
    cancelAnimationFrame(raf);
    raf = requestAnimationFrame(ease);
  };

  strip.addEventListener('pointerenter', (e) => e.pointerType === 'mouse' && setRate(0.2));
  strip.addEventListener('pointerleave', () => setRate(1));

  let userPaused = false;
  const setPaused = (paused) => strip.classList.toggle('is-paused', paused);

  strip.addEventListener('focusin', () => setPaused(true));
  strip.addEventListener('focusout', (e) => {
    if (!strip.contains(e.relatedTarget) && !userPaused) setPaused(false);
  });

  toggle?.addEventListener('click', () => {
    userPaused = !userPaused;
    setPaused(userPaused);
    toggle.setAttribute('aria-pressed', String(userPaused));
    toggle.textContent = userPaused ? 'Pokreni traku' : 'Zaustavi traku';
  });

  /* Kad traka nije na ekranu, ne troši snagu */
  new IntersectionObserver(([e]) => {
    const a = anim();
    if (!a) return;
    if (e.isIntersecting && !userPaused) a.play();
    else a.pause();
  }).observe(strip);
}

/* Lightbox */
function initLightbox() {
  const box = document.querySelector('[data-lightbox]');
  if (!box || typeof box.showModal !== 'function') return;

  const img = box.querySelector('[data-lightbox-img]');
  const count = box.querySelector('[data-lightbox-count]');
  const alt = box.querySelector('[data-lightbox-alt]');
  const total = gallery.length;
  let index = 0;
  let trigger = null;

  const show = (i) => {
    index = (i + total) % total;
    const p = gallery[index];
    img.removeAttribute('srcset');
    if (p.srcset) {
      img.srcset = p.srcset;
      img.sizes = '(min-width: 900px) 80vw, 100vw';
    }
    img.src = p.src;
    img.alt = p.alt;
    img.width = p.w;
    img.height = p.h;
    count.textContent = `${pad(index + 1)} / ${pad(total)}`;
    alt.textContent = p.alt;
  };

  const open = (i, from) => {
    trigger = from;
    show(i);
    box.showModal();
    lockScroll(true);
    box.querySelector('[data-lightbox-close]').focus();
  };

  box.addEventListener('close', () => {
    lockScroll(false);
    trigger?.focus({ preventScroll: true });
  });

  document.addEventListener('click', (e) => {
    const btn = e.target.closest('[data-gallery-index]');
    if (!btn) return;
    const i = Number(btn.dataset.galleryIndex);
    /* Fokus se vraća na pravu sliku, ne na kopiju iz trake */
    const real = document.querySelector(`.strip__item:not([aria-hidden]) [data-gallery-index="${i}"]`) || btn;
    open(i, real);
  });

  box.querySelector('[data-lightbox-prev]').addEventListener('click', () => show(index - 1));
  box.querySelector('[data-lightbox-next]').addEventListener('click', () => show(index + 1));
  box.querySelector('[data-lightbox-close]').addEventListener('click', () => box.close());

  box.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowLeft') show(index - 1);
    else if (e.key === 'ArrowRight') show(index + 1);
    else trapFocus(box, e);
  });

  /* Klik na tamnu pozadinu zatvara */
  box.addEventListener('click', (e) => {
    if (e.target === box) box.close();
  });

  /* Prevlačenje prstom */
  let startX = null;
  let startY = 0;
  const figure = box.querySelector('.lightbox__figure');
  figure.addEventListener('pointerdown', (e) => {
    startX = e.clientX;
    startY = e.clientY;
  });
  figure.addEventListener('pointerup', (e) => {
    if (startX === null) return;
    const dx = e.clientX - startX;
    const dy = e.clientY - startY;
    startX = null;
    if (Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(dy)) show(index + (dx < 0 ? 1 : -1));
  });
  figure.addEventListener('pointercancel', () => (startX = null));
}

export function initGallery() {
  initStrip();
  initLightbox();
}
