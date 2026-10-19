/**
 * Sav sadržaj sajta na jednom mestu.
 * Telefoni, mejl, linkovi, jelovnik, kolibe, galerija i fotografije.
 * Kad se ovde nešto promeni, sajt se sam ažurira (vidi README).
 */

/* Fotografije
 * Dok prave fotografije nisu u assets/img/, koriste se Unsplash fotografije.
 * Kad ubacite prave fajlove, promenite USE_LOCAL_IMAGES na true. To je sve.
 */
export const USE_LOCAL_IMAGES = false;

const UNSPLASH_WIDTHS = [480, 640, 800, 1200, 1600, 2200];

function photo({ file, unsplash, alt, w, h, focus = '50% 50%', fp = null, q = 65 }) {
  if (USE_LOCAL_IMAGES) {
    return { src: `assets/img/${file}`, srcset: '', alt, w, h, focus, file, unsplash, fp };
  }
  const base = `https://images.unsplash.com/photo-${unsplash}`;
  const ratio = h / w;
  /* fp: tačka fokusa za isecanje [x, y], od 0 do 1 */
  const focal = fp ? `&fp-x=${fp[0]}&fp-y=${fp[1]}` : '';
  const url = (width) =>
    `${base}?w=${width}&h=${Math.round(width * ratio)}&fit=crop&crop=focalpoint${focal}&q=${q}&auto=format`;
  return {
    src: url(1200),
    srcset: UNSPLASH_WIDTHS.map((width) => `${url(width)} ${width}w`).join(', '),
    alt,
    w,
    h,
    focus,
    file,
    unsplash,
    fp,
  };
}

/* Ista fotografija u drugom isečku, npr. 4:3 umesto 4:5. q je kvalitet (do 100). */
export function reframe(p, w, h, q = 65) {
  return photo({ ...p, w, h, q });
}

export const site = {
  name: 'Etno selo Boškova voda',
  shortName: 'Boškova voda',
  host: 'Domaćinstvo Ace Dacovića',
  place: 'Gornji Ljubiš, Zlatibor',
  distance: 'oko 20 km od centra Zlatibora i skijališta Tornik',
  geo: { lat: 43.62632, lng: 19.79596, label: '43.6263° N · 19.7960° E' },
  phones: [
    { display: '069 520 5777', tel: '+381695205777', whatsapp: true },
    { display: '064 156 5161', tel: '+381641565161', whatsapp: false },
  ],
  email: 'boskova.voda@gmail.com',
  whatsapp: '381695205777',
  social: {
    instagram: { label: 'Instagram', handle: '@etno_selo_boskova_voda', url: 'https://www.instagram.com/etno_selo_boskova_voda/' },
    facebook: { label: 'Facebook', handle: 'boskova.voda.5', url: 'https://www.facebook.com/boskova.voda.5' },
  },
  maps: {
    embed: 'https://www.google.com/maps?q=43.62632,19.79596&z=13&output=embed',
    open: 'https://www.google.com/maps/search/?api=1&query=43.62632%2C19.79596',
  },
};

/* Tekstovi koje treba potvrditi sa vlasnikom (vidi README) */
export const config = {
  sacNote: 'Za sač je najbolje da nas pozovete dan ranije.',
};

export const images = {
  hero: photo({
    file: 'hero-sac.jpg',
    unsplash: '1632154693951-b21bd8a12fbc',
    alt: 'Gvozdeni sud sa poklopcem stoji u vatri, napolju na travi',
    w: 1200,
    h: 1500,
    focus: '50% 55%',
  }),
  sto: photo({
    file: 'stolovi.jpg',
    unsplash: '1728454978607-3244e9c011dd',
    alt: 'Stolovi u hladu velikog drveta, pored kamene kuće',
    w: 1200,
    h: 1500,
  }),
  ribnjak: photo({
    file: 'ribnjak.jpg',
    unsplash: '1556828139-f201a948e668',
    alt: 'Planinska reka teče preko kamenja kroz zelenu šumu',
    w: 2200,
    h: 1300,
  }),
  vodenica: photo({
    file: 'vodenica.jpg',
    unsplash: '1653415126483-4f51f26bca3b',
    alt: 'Voda pada na drveni točak stare vodenice',
    w: 1200,
    h: 1500,
    focus: '60% 50%',
  }),
  bazen: photo({
    file: 'bazen.jpg',
    unsplash: '1652878856832-887df545cb0c',
    alt: 'Bazen u travi, okružen visokim drvećem',
    w: 1600,
    h: 1066,
    fp: [0.4, 0.95],
  }),
  igraliste: photo({
    file: 'igraliste.jpg',
    unsplash: '1763745806076-dbb99c886c9b',
    alt: 'Drveno dečije igralište na travi u predvečerje',
    w: 1000,
    h: 1250,
  }),
  odbojka: photo({
    file: 'odbojka.jpg',
    unsplash: '1597486349836-ceea69aafe24',
    alt: 'Čvor na mreži, iza je travnati teren',
    w: 1000,
    h: 1000,
  }),
};

/* 03 Kuhinja: jelovnik složen kao štampani meni, bez cena */
export const menu = {
  groups: [
    {
      id: 'sac',
      title: 'Ispod sača',
      photo: photo({
        file: 'kuhinja.jpg',
        unsplash: '1529692236671-f1f6cf9683ba',
        alt: 'Pečeno meso se seče na drvenoj dasci',
        w: 1200,
        h: 1500,
      }),
      items: [
        { name: 'Jagnjetina ispod sača', note: 'Peče se polako, pod žarom, dok ne pusti sok.' },
        { name: 'Teletina ispod sača', note: 'Isti žar, isti poklopac. Samo malo više strpljenja.' },
      ],
    },
    {
      id: 'ribnjak',
      title: 'Iz ribnjaka',
      photo: photo({
        file: 'kuhinja-pastrmka.jpg',
        unsplash: '1510130387422-82bed34b37e9',
        alt: 'Dve pastrmke na tanjiru, na staroj drvenoj ploči',
        w: 1200,
        h: 1500,
      }),
      items: [
        { name: 'Kalifornijska pastrmka', note: 'Iz naših ribnjaka na Ljubišnici. Do stola stiže sveža.' },
      ],
    },
    {
      id: 'lonac',
      title: 'Iz zemljanog lonca',
      photo: photo({
        file: 'kuhinja-lonac.jpg',
        unsplash: '1773209927898-a0a7e0a13125',
        alt: 'Zemljani lonci puni kuvanog jela, sa ljutim papričicama',
        w: 1200,
        h: 1500,
      }),
      items: [
        { name: 'Kupus iz zemljanog lonca', note: 'Kuva se dugo. Tako je najbolji.' },
      ],
    },
    {
      id: 'pocetak',
      title: 'Za početak',
      photo: photo({
        file: 'kuhinja-sir.jpg',
        unsplash: '1767124664944-2df3dcb7a83d',
        alt: 'Presek pite sa sirom, kore su zlatne i hrskave',
        w: 1200,
        h: 1500,
      }),
      items: [
        { name: 'Zlatiborski sir i kajmak', note: 'Prvo na stolu, dok se ostalo još peče.' },
        { name: 'Proja od našeg brašna', note: 'Kukuruzno brašno je samleveno u našoj vodenici.' },
        { name: 'Domaće pite', note: 'Pitajte šta je danas izašlo iz rerne.' },
      ],
    },
    {
      id: 'pice',
      title: 'Za piće',
      photo: photo({
        file: 'kuhinja-rakija.jpg',
        unsplash: '1774627779551-689ff6596753',
        alt: 'Dve čaše rakije na drvenom stolu, napolju',
        w: 1200,
        h: 1500,
      }),
      items: [{ name: 'Domaća rakija' }, { name: 'Domaća vina' }, { name: 'Pivo i sokovi' }],
    },
  ],
  more: 'Na jelovniku su još predjela, čorbe, jela sa roštilja i salate.',
};

/* 06 Kolibe
 * area: upišite tačnu kvadraturu kad je potvrdi vlasnik, npr. '17 m²'.
 * Dok je null, prikazuje se samo broj osoba.
 */
export const cabins = [
  {
    id: 'koliba-2',
    title: 'Kolibe za dvoje',
    inquiry: 'Koliba za dvoje',
    count: 'Dve kolibe',
    guests: 'za 2 osobe',
    area: null,
    text: 'Bračni krevet, kupatilo sa tušem i grejanje na drva. Za dvoje je taman.',
    photo: photo({
      file: 'koliba-2.jpg',
      unsplash: '1769859228347-739f86098a49',
      alt: 'Drvena koliba u šumi, uveče, prozori su osvetljeni',
      w: 900,
      h: 1200,
    }),
  },
  {
    id: 'koliba-4',
    title: 'Kolibe za četvoro',
    inquiry: 'Koliba za četvoro',
    count: 'Četiri kolibe',
    guests: 'za 4 osobe',
    area: null,
    text: 'Bračni krevet i pomoćni ležajevi. Ima mesta za celu porodicu.',
    photo: photo({
      file: 'koliba-4.jpg',
      unsplash: '1610486870542-70d0062d150f',
      alt: 'Drvena koliba na livadi, u daljini planine',
      w: 900,
      h: 1200,
      focus: '62% 50%',
    }),
  },
  {
    id: 'koliba-kuhinja',
    title: 'Koliba sa kuhinjom',
    inquiry: 'Koliba sa kuhinjom',
    count: 'Jedna koliba',
    guests: 'za 4 osobe',
    area: null,
    text: 'Jedna od koliba za četvoro ima i mini kuhinju. Za kafu ujutru, na svoj način.',
    photo: photo({
      file: 'koliba-kuhinja.jpg',
      unsplash: '1631941392209-70cad44ecfb7',
      alt: 'Unutrašnjost drvene kolibe sa pećom na drva i foteljom',
      w: 900,
      h: 1200,
    }),
  },
];

export const cabinAmenities = [
  'Bračni krevet',
  'Pomoćni ležajevi',
  'Moderno kupatilo sa tušem',
  'Kablovska televizija',
  'Grejanje na struju i na drva',
  'Parking ispred',
];

/* 08 Galerija */
export const gallery = [
  { unsplash: '1785603103953-471d9149f30e', alt: 'Sto napolju, pogled na zelena brda i stene', w: 1000, h: 1250 },
  { unsplash: '1629314387502-9bc947be577d', alt: 'Meso sa roštilja i povrće na drvenoj dasci', w: 1200, h: 900 },
  { unsplash: '1594577008658-5c3d1b24e4f5', alt: 'Zeleni brežuljci u jutarnjoj magli', w: 1200, h: 800 },
  { unsplash: '1630062822223-a64f88e49c0d', alt: 'Drveni sto sa cvećem u hladu, iza je klupa na travi', w: 1000, h: 1250 },
  { unsplash: '1659543343287-337a28a731ff', alt: 'Stari drveni točak vodenice pored kuće', w: 1000, h: 1250 },
  { unsplash: '1782676574335-bf2933962dc0', alt: 'Magla u dolinama između brda, u svitanje', w: 1200, h: 800 },
  { unsplash: '1650826857019-8be2191d64f7', alt: 'Okrugao hleb na kariranoj krpi', w: 1000, h: 1250 },
  { unsplash: '1788303415736-69936bb6f3f8', alt: 'Dve ribe se peku nad otvorenom vatrom', w: 1200, h: 900 },
  { unsplash: '1645207290529-5f38c583e579', alt: 'Ovce pasu na brdu', w: 1200, h: 800 },
  { unsplash: '1694150314864-714ae37a4d14', alt: 'Drveni stolovi i stolice ispod krošnji', w: 1000, h: 1250 },
  { unsplash: '1736965068880-1ec938f99fd5', alt: 'Drvena kućica u dolini, jesen je i drveće je žuto', w: 1200, h: 900 },
  { unsplash: '1766589152283-560b6d0d0fb6', alt: 'Pečena jagnjeća rebra na drvenom stolu', w: 1000, h: 1250 },
].map((item, i) =>
  photo({ ...item, file: `galerija-${String(i + 1).padStart(2, '0')}.jpg` })
);

/* 10 Kako do nas */
export const directions = {
  steps: [
    'Iz pravca Užica vozite do Bele zemlje.',
    'Kod Bele zemlje skrenite levo, ka Stopića pećini i Sirogojnu.',
    'Lokalnim putem nastavite kroz Ljubiš, do Gornjeg Ljubiša.',
  ],
  nearby: ['Sirogojno', 'Stopića pećina', 'Gostiljski vodopad'],
};

/* 11 Upit */
export const inquiry = {
  interests: [
    { value: 'sto', label: 'Sto' },
    { value: 'koliba', label: 'Koliba' },
    { value: 'proslava', label: 'Proslava' },
    { value: 'vaucer', label: 'Vaučer' },
  ],
  messages: {
    sto: 'Želim da rezervišem sto',
    koliba: 'Zanima me smeštaj u kolibi',
    proslava: 'Zanima me organizacija proslave',
    vaucer: 'Zanima me poklon vaučer',
  },
};
