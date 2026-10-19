/**
 * Čiste funkcije koje od podataka iz content.js prave HTML.
 * Ne diraju DOM, pa rade i u pregledaču i u Node-u (tools/prerender.mjs).
 * Svaka funkcija odgovara jednoj budućoj Next.js komponenti.
 */
import { site, config, images, menu, cabins, cabinAmenities, gallery, directions, inquiry, reframe } from './content.js';

const esc = (s) =>
  String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);

export function img(p, { sizes = '100vw', cls = '', eager = false, extra = '' } = {}) {
  const loading = eager ? 'fetchpriority="high"' : 'loading="lazy"';
  const srcset = p.srcset ? ` srcset="${esc(p.srcset)}" sizes="${esc(sizes)}"` : '';
  return `<img class="${cls}" src="${esc(p.src)}"${srcset} alt="${esc(p.alt)}" width="${p.w}" height="${p.h}" ${loading} decoding="async" style="object-position:${p.focus}"${extra}>`;
}

/* 03 Kuhinja */
export function renderMenu() {
  const groups = menu.groups
    .map(
      (g, gi) => `
      <div class="menu__group" data-menu-group="${gi}" id="jelovnik-${g.id}">
        <figure class="menu__inline-photo photo photo--frame">
          ${img(reframe(g.photo, 1200, 900), { sizes: '(min-width: 960px) 1px, 92vw', cls: 'photo__img' })}
        </figure>
        <h3 class="menu__group-title">${esc(g.title)}</h3>
        <ul class="menu__list${g.items.some((it) => it.note) ? '' : ' menu__list--plain'}" role="list">
          ${g.items
            .map(
              (it) => `
          <li class="menu__item">
            <p class="menu__dish">${esc(it.name)}</p>
            ${it.note ? `<p class="menu__note">${esc(it.note)}</p>` : ''}
          </li>`
            )
            .join('')}
        </ul>
      </div>`
    )
    .join('');
  return `${groups}
      <p class="menu__more">${esc(menu.more)}</p>`;
}

export function renderMenuFrame() {
  const imgs = menu.groups
    .map(
      (g, gi) =>
        `<div class="menu-frame__slide${gi === 0 ? ' is-active' : ''}" data-menu-slide="${gi}">${img(g.photo, {
          sizes: '(min-width: 960px) 46vw, 1px',
          cls: 'photo__img',
        })}</div>`
    )
    .join('');
  const caps = menu.groups
    .map((g, gi) => `<span class="menu-frame__cap${gi === 0 ? ' is-active' : ''}" data-menu-cap="${gi}">${esc(g.title)}</span>`)
    .join('');
  return `${imgs}<figcaption class="menu-frame__caption mono" aria-hidden="true">${caps}</figcaption>`;
}

/* 06 Kolibe */
export function renderCabins() {
  const cards = cabins
    .map(
      (c, i) => `
      <li class="cabin" data-cabin="${c.id}">
        <figure class="cabin__photo photo photo--frame">
          ${img(c.photo, { sizes: '(min-width: 900px) 30vw, 78vw', cls: 'photo__img' })}
        </figure>
        <div class="cabin__body">
          <p class="cabin__meta mono">${String(i + 1).padStart(2, '0')}<span>${esc(c.count)}</span><span>${esc(c.guests)}</span>${
            c.area ? `<span>${esc(c.area)}</span>` : ''
          }</p>
          <h3 class="cabin__title">${esc(c.title)}</h3>
          <p class="cabin__text">${esc(c.text)}</p>
          <a class="link-arrow" href="#upit" data-inquiry="koliba" data-inquiry-detail="${esc(c.inquiry)}">
            Pitajte za termine<span class="visually-hidden">: ${esc(c.title.toLowerCase())}</span><span class="link-arrow__icon" aria-hidden="true">→</span>
          </a>
        </div>
      </li>`
    )
    .join('');
  const amenities = `
      <li class="cabin cabin--list">
        <div class="cabin__body">
          <p class="cabin__meta mono">${String(cabins.length + 1).padStart(2, '0')}<span>U svakoj kolibi</span></p>
          <h3 class="cabin__title">Šta vas čeka unutra</h3>
          <ul class="amenities" role="list">
            ${cabinAmenities.map((a) => `<li>${esc(a)}</li>`).join('')}
          </ul>
          <p class="cabin__price">Pozovite za cenu i slobodne termine.</p>
          <a class="link-arrow" href="tel:${site.phones[0].tel}">
            ${esc(site.phones[0].display)}<span class="link-arrow__icon" aria-hidden="true">→</span>
          </a>
        </div>
      </li>`;
  return cards + amenities;
}

/* 08 Galerija: dva niza, drugi je samo vizuelni nastavak trake */
export function renderGallery() {
  const total = String(gallery.length).padStart(2, '0');
  const item = (p, i, clone) => `
        <li class="strip__item${p.h > p.w ? ' strip__item--tall' : ''}"${clone ? ' aria-hidden="true"' : ''}>
          <button class="strip__btn" type="button" data-gallery-index="${i}"${clone ? ' tabindex="-1"' : ''}>
            <span class="visually-hidden">Uvećaj fotografiju ${i + 1} od ${total}: </span>
            ${img(p, { sizes: '(min-width: 900px) 30vw, 70vw', cls: 'photo__img' })}
          </button>
        </li>`;
  const list = (clone) => gallery.map((p, i) => item(p, i, clone)).join('');
  return `<ul class="strip__track" role="list">${list(false)}${list(true)}</ul>`;
}

/* 10 Kako do nas */
export function renderDirections() {
  return `<ol class="steps" role="list">
          ${directions.steps.map((s) => `<li class="steps__item">${esc(s)}</li>`).join('')}
        </ol>`;
}

export function renderNearby() {
  return directions.nearby.map((n) => `<li>${esc(n)}</li>`).join('');
}

/* 11 Upit: segmentirani izbor */
export function renderInterests() {
  return inquiry.interests
    .map(
      (it, i) => `
            <label class="segment__option">
              <input type="radio" name="interest" value="${it.value}"${i === 0 ? ' checked' : ''}>
              <span>${esc(it.label)}</span>
            </label>`
    )
    .join('');
}

/* Pojedinačne fotografije po sekcijama */
const imageSlots = {
  hero: { sizes: '(min-width: 960px) 58vw, 100vw', eager: true },
  sto: { sizes: '(min-width: 960px) 34vw, 100vw' },
  ribnjak: { sizes: '100vw' },
  vodenica: { sizes: '(min-width: 900px) 50vw, 92vw' },
  bazen: { sizes: '(min-width: 900px) 58vw, 100vw' },
  igraliste: { sizes: '(min-width: 900px) 25vw, 60vw' },
  odbojka: { sizes: '(min-width: 900px) 25vw, 46vw' },
};

const imageBlocks = Object.fromEntries(
  Object.entries(imageSlots).map(([key, opts]) => [`img:${key}`, () => img(images[key], { ...opts, cls: 'photo__img' })])
);

/* Hero na telefonu dobija svoj kvadratni isečak, da se ne preuzima veća slika nego što treba */
imageBlocks['img:hero'] = () => {
  const mobile = reframe(images.hero, 1000, 1000, 55);
  const source = mobile.srcset
    ? `<source media="(max-width: 959px)" srcset="${esc(mobile.srcset)}" sizes="100vw">`
    : '';
  return `<picture>${source}${img(images.hero, { ...imageSlots.hero, cls: 'photo__img' })}</picture>`;
};

/* Kratak otisak sadržaja, da se ne poredi ceo HTML */
export function hash(str) {
  let h = 5381;
  for (let i = 0; i < str.length; i++) h = ((h << 5) + h + str.charCodeAt(i)) | 0;
  return (h >>> 0).toString(36);
}

export const marker = (key, html) => `<!-- render:${key} h:${hash(html)} -->${html}<!-- /render:${key} -->`;

export const blocks = {
  ...imageBlocks,
  menu: renderMenu,
  'menu-frame': renderMenuFrame,
  cabins: renderCabins,
  gallery: renderGallery,
  directions: renderDirections,
  nearby: renderNearby,
  interests: renderInterests,
};

export { site, config };
