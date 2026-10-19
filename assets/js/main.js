import { blocks, site, config, hash, marker } from './render.js';
import { initNav } from './nav.js';
import { initGallery } from './gallery.js';
import { initForm } from './form.js';
import { initMotion } from './motion.js';

/* Sadržaj iz content.js. HTML već sadrži isti sadržaj (tools/prerender.mjs),
 * pa se blok menja samo ako je content.js izmenjen posle poslednjeg prerendera. */
function renderBlocks() {
  document.querySelectorAll('[data-render]').forEach((el) => {
    const key = el.dataset.render;
    const render = blocks[key];
    if (!render) return;
    const html = render();
    const first = el.firstChild;
    const stamp = first && first.nodeType === Node.COMMENT_NODE ? first.data.match(/h:([0-9a-z]+)/)?.[1] : null;
    if (stamp !== hash(html)) el.innerHTML = marker(key, html);
  });
}

/* Kontakt podaci i tekstovi iz konfiguracije */
function bindContent() {
  const primary = site.phones[0];
  document.querySelectorAll('[data-bind]').forEach((el) => {
    const key = el.dataset.bind;
    if (key === 'phone') {
      el.textContent = primary.display;
      if (el.tagName === 'A') el.href = `tel:${primary.tel}`;
    } else if (key === 'email') {
      el.textContent = site.email;
      el.href = `mailto:${site.email}`;
    } else if (key in config) {
      el.textContent = config[key];
    }
  });
  document.querySelectorAll('[data-bind-href="tel"]').forEach((el) => {
    el.href = `tel:${primary.tel}`;
  });
  document.querySelectorAll('[data-year]').forEach((el) => {
    el.textContent = String(new Date().getFullYear());
  });
}

/* 03 Kuhinja: zalepljena fotografija prati grupu jela koja je na sredini ekrana */
function initKitchenFrame() {
  const slides = [...document.querySelectorAll('[data-menu-slide]')];
  const caps = [...document.querySelectorAll('[data-menu-cap]')];
  const groups = [...document.querySelectorAll('[data-menu-group]')];
  if (!slides.length || !('IntersectionObserver' in window)) return;

  const show = (i) => {
    slides.forEach((s, n) => s.classList.toggle('is-active', n === i));
    caps.forEach((c, n) => c.classList.toggle('is-active', n === i));
  };

  const io = new IntersectionObserver(
    (entries) => {
      entries.forEach((e) => {
        if (e.isIntersecting) show(Number(e.target.dataset.menuGroup));
      });
    },
    { rootMargin: '-45% 0px -45% 0px' }
  );
  groups.forEach((g) => io.observe(g));
}

/* Plutajuća traka: posle hero sekcije, a sakrivena kod forme i u podnožju */
function initCallbar() {
  const bar = document.querySelector('[data-callbar]');
  const hero = document.querySelector('[data-hero]');
  const blockers = [...document.querySelectorAll('[data-inquiry-section], [data-footer]')];
  if (!bar || !hero || !('IntersectionObserver' in window)) return;

  let pastHero = false;
  const blocked = new Set();
  const update = () => {
    const visible = pastHero && blocked.size === 0;
    bar.classList.toggle('is-visible', visible);
    bar.toggleAttribute('inert', !visible);
  };

  new IntersectionObserver(([e]) => {
    pastHero = !e.isIntersecting && e.boundingClientRect.top < 0;
    update();
  }).observe(hero);

  const io = new IntersectionObserver((entries) => {
    entries.forEach((e) => (e.isIntersecting ? blocked.add(e.target) : blocked.delete(e.target)));
    update();
  });
  blockers.forEach((b) => io.observe(b));
  update();
}

/* Potpis u podnožju ide tačno od margine do margine */
function fitSignature() {
  const el = document.querySelector('.site-footer__sign');
  if (!el) return;
  const fit = () => {
    el.style.fontSize = '';
    const style = getComputedStyle(el);
    const available = el.clientWidth - parseFloat(style.paddingLeft) - parseFloat(style.paddingRight);
    const range = document.createRange();
    range.selectNodeContents(el);
    const width = range.getBoundingClientRect().width;
    if (width > 0) el.style.fontSize = `${(parseFloat(style.fontSize) * available) / width}px`;
  };
  document.fonts.ready.then(fit);
  let t;
  window.addEventListener('resize', () => {
    clearTimeout(t);
    t = setTimeout(fit, 150);
  });
}

/* Kopiranje koordinata */
function initCoords() {
  const btn = document.querySelector('[data-copy-coords]');
  const status = document.querySelector('[data-copy-status]');
  if (!btn) return;
  const value = `${site.geo.lat}, ${site.geo.lng}`;
  btn.addEventListener('click', async () => {
    try {
      await navigator.clipboard.writeText(value);
      status.textContent = 'Koordinate su kopirane.';
    } catch {
      const range = document.createRange();
      range.selectNodeContents(document.querySelector('[data-coords]'));
      const sel = window.getSelection();
      sel.removeAllRanges();
      sel.addRange(range);
      status.textContent = 'Koordinate su označene. Kopirajte ih ručno.';
    }
    clearTimeout(btn._t);
    btn._t = setTimeout(() => (status.textContent = ''), 4000);
  });
}

renderBlocks();
bindContent();
initNav();
initKitchenFrame();
initCallbar();
initCoords();
fitSignature();
initGallery();
initForm();
initMotion();
