/**
 * Pokret je samo dodatak. Bez JS-a, bez biblioteka ili sa
 * prefers-reduced-motion sav sadržaj je vidljiv i sajt radi normalno.
 * Biblioteke (GSAP 3.15.0, ScrollTrigger, SplitText, Lenis 1.3.26) učitava index.html.
 */

const root = document.documentElement;

/* Skrol koji radi isto sa Lenisom i bez njega */
export const scroll = {
  lenis: null,
  offset() {
    return -(document.querySelector('[data-header]')?.offsetHeight || 0);
  },
  to(target) {
    if (this.lenis) {
      this.lenis.scrollTo(target, { offset: target.id === 'top' ? 0 : this.offset(), duration: 1.4 });
    } else {
      const smooth = !window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      const top = target.id === 'top' ? 0 : target.getBoundingClientRect().top + window.scrollY + this.offset();
      window.scrollTo({ top, behavior: smooth ? 'smooth' : 'auto' });
    }
  },
  stop() {
    this.lenis?.stop();
  },
  start() {
    this.lenis?.start();
  },
};

function heroIntro(gsap, SplitText) {
  const hero = document.querySelector('[data-hero]');
  if (!hero) return;
  const title = hero.querySelector('[data-split]');
  const rest = hero.querySelectorAll('.hero__label, .hero__lede, .hero__actions');
  const facts = hero.querySelector('.hero__facts');

  /* Ako su biblioteke stigle prekasno, sadržaj je već prikazan. Nema ponovnog ulaska. */
  if (!root.classList.contains('motion-pending')) return;

  const split = SplitText.create(title, { type: 'lines', mask: 'lines', linesClass: 'split-line' });

  gsap.set(split.lines, { yPercent: 110 });
  gsap.set(rest, { autoAlpha: 0, y: 18 });
  gsap.set(facts, { autoAlpha: 0 });
  root.classList.remove('motion-pending');

  gsap
    .timeline({ defaults: { ease: 'power4.out' }, onComplete: () => split.revert() })
    .to(split.lines, { yPercent: 0, duration: 1.1, stagger: 0.12 }, 0.1)
    .to(rest, { autoAlpha: 1, y: 0, duration: 0.9, stagger: 0.08 }, 0.7)
    .to(facts, { autoAlpha: 1, duration: 1 }, 1.1);
}

/* Fotografije se otkrivaju kao zavesa odozdo nagore */
function photoReveals(gsap) {
  document.querySelectorAll('[data-reveal]:not([data-reveal="hero"])').forEach((el) => {
    const img = el.querySelector('img');
    const parallax = el.hasAttribute('data-parallax');
    gsap.set(el, { clipPath: 'inset(100% 0% 0% 0%)' });
    if (!parallax) gsap.set(img, { scale: 1.08 });
    const tl = gsap.timeline({
      scrollTrigger: { trigger: el, start: 'top 88%', once: true },
    });
    tl.to(el, { clipPath: 'inset(0% 0% 0% 0%)', duration: 1.4, ease: 'power4.inOut' });
    if (!parallax) tl.to(img, { scale: 1, duration: 1.8, ease: 'power3.out' }, 0);
  });
}

/* Blag paralaks, najviše oko 8% */
function parallax(gsap) {
  document.querySelectorAll('[data-parallax]').forEach((el) => {
    const img = el.querySelector('img');
    if (!img) return;
    gsap.fromTo(
      img,
      { yPercent: -7, scale: 1.16 },
      {
        yPercent: 7,
        ease: 'none',
        scrollTrigger: { trigger: el, start: 'top bottom', end: 'bottom top', scrub: true },
      }
    );
  });
}

/* Točak vodenice u logotipu i u sekciji Vodenica okreće se dok se skroluje */
function wheels(gsap) {
  gsap.to('.site-header .logo__mark, .mill__wheel', {
    rotation: 720,
    ease: 'none',
    scrollTrigger: { start: 0, end: 'max', scrub: 1.2 },
  });
}

/* 06 Kolibe: sekcija se zalepi, kartice idu levo dok se skroluje nadole */
function cabinsPin(gsap, ScrollTrigger) {
  const section = document.querySelector('[data-cabins]');
  if (!section) return;
  const pin = section.querySelector('.cabins__pin');
  const track = section.querySelector('[data-cabins-track]');
  const mm = gsap.matchMedia();

  mm.add('(min-width: 960px)', () => {
    section.classList.add('is-pinned');
    const viewport = section.querySelector('[data-cabins-viewport]');
    viewport.removeAttribute('tabindex');
    const distance = () => Math.max(0, track.scrollWidth - window.innerWidth);

    const tween = gsap.to(track, {
      x: () => -distance(),
      ease: 'none',
      scrollTrigger: {
        trigger: pin,
        start: 'top top',
        end: () => `+=${distance() * 1.4}`,
        pin: true,
        scrub: 0.8,
        invalidateOnRefresh: true,
        anticipatePin: 1,
      },
    });

    /* Tastatura: kad fokus uđe u karticu van ekrana, odskroluj do nje */
    const onFocus = (e) => {
      const card = e.target.closest('.cabin');
      if (!card) return;
      const st = tween.scrollTrigger;
      const d = distance();
      if (!st || !d) return;
      const margin = parseFloat(getComputedStyle(track).paddingLeft) || 0;
      const progress = Math.min(1, Math.max(0, (card.offsetLeft - margin) / d));
      const y = st.start + (st.end - st.start) * progress;
      scroll.lenis ? scroll.lenis.scrollTo(y, { immediate: true }) : window.scrollTo(0, y);
    };
    track.addEventListener('focusin', onFocus);

    return () => {
      track.removeEventListener('focusin', onFocus);
      section.classList.remove('is-pinned');
      viewport.setAttribute('tabindex', '0');
    };
  });

  ScrollTrigger.refresh();
}

export async function initMotion() {
  if (!window.__motionLibs || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

  try {
    await window.__motionLibs;
  } catch {
    root.classList.remove('motion-pending');
    return;
  }

  const { gsap, ScrollTrigger, SplitText, Lenis } = window;
  if (!gsap || !ScrollTrigger || !SplitText) {
    root.classList.remove('motion-pending');
    return;
  }
  gsap.registerPlugin(ScrollTrigger, SplitText);
  root.classList.add('has-motion');

  if (Lenis) {
    const lenis = new Lenis({ lerp: 0.1, wheelMultiplier: 1, smoothWheel: true });
    scroll.lenis = lenis;
    lenis.on('scroll', ScrollTrigger.update);
    gsap.ticker.add((time) => lenis.raf(time * 1000));
    gsap.ticker.lagSmoothing(0);
  }

  await document.fonts.ready;
  heroIntro(gsap, SplitText);

  /* Ostatak čeka da glavna nit bude slobodna, da ne usporava prvi prikaz */
  const idle = window.requestIdleCallback || ((fn) => setTimeout(fn, 200));
  await new Promise((resolve) => idle(resolve, { timeout: 1200 }));
  photoReveals(gsap);
  parallax(gsap);
  wheels(gsap);
  cabinsPin(gsap, ScrollTrigger);

  if (document.readyState === 'complete') ScrollTrigger.refresh();
  else window.addEventListener('load', () => ScrollTrigger.refresh());
}
