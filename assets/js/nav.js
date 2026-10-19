import { scroll } from './motion.js';

const FOCUSABLE = 'a[href], button:not([disabled]), input:not([disabled]), textarea, select, [tabindex]:not([tabindex="-1"])';

/* Zadržava fokus unutar otvorenog prozora */
export function trapFocus(container, event) {
  if (event.key !== 'Tab') return;
  const items = [...container.querySelectorAll(FOCUSABLE)].filter((el) => el.offsetParent !== null);
  if (!items.length) return;
  const first = items[0];
  const last = items[items.length - 1];
  if (event.shiftKey && document.activeElement === first) {
    event.preventDefault();
    last.focus();
  } else if (!event.shiftKey && document.activeElement === last) {
    event.preventDefault();
    first.focus();
  }
}

let lockCount = 0;
export function lockScroll(lock) {
  lockCount = Math.max(0, lockCount + (lock ? 1 : -1));
  const locked = lockCount > 0;
  document.documentElement.style.overflow = locked ? 'hidden' : '';
  locked ? scroll.stop() : scroll.start();
}

function initHeader() {
  const header = document.querySelector('[data-header]');
  if (!header) return;
  let lastY = window.scrollY;
  let ticking = false;

  const update = () => {
    ticking = false;
    const y = window.scrollY;
    const delta = y - lastY;
    if (y < 40) {
      header.classList.remove('is-hidden', 'is-solid');
    } else if (delta > 4 && y > header.offsetHeight * 2) {
      if (!header.contains(document.activeElement)) header.classList.add('is-hidden');
    } else if (delta < -4) {
      header.classList.remove('is-hidden');
      header.classList.add('is-solid');
    }
    if (Math.abs(delta) > 4) lastY = y;
  };

  /* Strana može da se otvori već skrolovana (osvežavanje, link na sekciju) */
  if (window.scrollY > 40) header.classList.add('is-solid');

  window.addEventListener(
    'scroll',
    () => {
      if (!ticking) {
        ticking = true;
        requestAnimationFrame(update);
      }
    },
    { passive: true }
  );

  header.addEventListener('focusin', () => {
    header.classList.remove('is-hidden');
    if (window.scrollY > 40) header.classList.add('is-solid');
  });
}

function initMobileMenu() {
  const dialog = document.querySelector('[data-mobile-menu]');
  const openBtn = document.querySelector('[data-menu-open]');
  const closeBtn = dialog?.querySelector('[data-menu-close]');
  if (!dialog || !openBtn || typeof dialog.showModal !== 'function') return;

  const open = () => {
    dialog.showModal();
    openBtn.setAttribute('aria-expanded', 'true');
    lockScroll(true);
    dialog.querySelector('.mobile-menu__list a')?.focus();
  };

  const close = () => {
    if (dialog.open) dialog.close();
  };

  dialog.addEventListener('close', () => {
    openBtn.setAttribute('aria-expanded', 'false');
    lockScroll(false);
    openBtn.focus({ preventScroll: true });
  });

  openBtn.addEventListener('click', open);
  closeBtn.addEventListener('click', close);
  dialog.addEventListener('keydown', (e) => trapFocus(dialog, e));

  /* Klik na link: zatvori meni, pa idi na sekciju */
  dialog.addEventListener('click', (e) => {
    const link = e.target.closest('a[href]');
    if (!link) return;
    const hash = link.getAttribute('href');
    if (hash.startsWith('#')) {
      e.preventDefault();
      close();
      requestAnimationFrame(() => goTo(hash));
    } else {
      close();
    }
  });

  /* Na širem ekranu meni nije potreban */
  window.matchMedia('(min-width: 960px)').addEventListener('change', (mq) => {
    if (mq.matches) close();
  });
}

/* Unutrašnji linkovi: glatko do sekcije i fokus na nju, zbog tastature i čitača ekrana */
export function goTo(hash) {
  const target = hash === '#top' ? document.getElementById('top') : document.querySelector(hash);
  if (!target) return;
  scroll.to(target);
  if (!target.hasAttribute('tabindex')) target.setAttribute('tabindex', '-1');
  target.focus({ preventScroll: true });
  history.replaceState(null, '', hash === '#top' ? location.pathname : hash);
}

function initAnchors() {
  document.addEventListener('click', (e) => {
    const link = e.target.closest('a[href^="#"]');
    if (!link || link.closest('[data-mobile-menu]')) return;
    const hash = link.getAttribute('href');
    if (hash.length < 2) return;
    e.preventDefault();
    goTo(hash);
  });
}

export function initNav() {
  initHeader();
  initMobileMenu();
  initAnchors();
}
