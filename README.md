# Etno selo Boškova voda

Sajt za Etno selo Boškova voda iz Gornjeg Ljubiša na Zlatiboru. Ima jednu stranu, napisan je u čistom HTML-u, CSS-u i JavaScript-u i nema build korak.
Radi na bilo kom statičnom serveru, na Vercel-u i na GitHub Pages.

Spoljne biblioteke se učitavaju sa jsDelivr-a, sa zakucanim verzijama:

| Biblioteka | Verzija | Za šta |
| --- | --- | --- |
| GSAP (core, ScrollTrigger, SplitText) | 3.15.0 | animacije pri skrolu, hero naslov |
| Lenis | 1.3.26 | glatko skrolovanje |

Fontovi (Fraunces, Manrope, IBM Plex Mono) su u `assets/fonts/`. To su podskupovi samo sa znakovima koje sajt koristi: srpska latinica (č, ć, ž, š, đ), navodnici i strelice. Zato su mali i ne zavise od Google Fonts servera. Ako se na sajt doda neki novi znak (npr. ćirilica), fontove treba ponovo napraviti skriptom `tools/subset-fonts.py`.

---

## Pokretanje na svom računaru

Iz foldera projekta pokrenite jednu od ove dve komande:

```bash
npx serve .
# ili
python -m http.server 5173
```

Zatim otvorite adresu koju komanda ispiše, npr. `http://localhost:5173`.

Fajl `index.html` ne treba otvarati duplim klikom (`file://`). JavaScript moduli rade samo preko servera.

---

## Objavljivanje na Vercel

1. Napravite repo na GitHub-u i pushujte kod.
2. Na [vercel.com](https://vercel.com) kliknite **Add New → Project** i izaberite repo.
3. Framework Preset ostavite na **Other**. Ne upisujte build komandu ni output folder.
4. Kliknite **Deploy**.

`vercel.json` već uključuje kratke adrese (`cleanUrls`), dugo keširanje za `/assets/` i osnovna sigurnosna zaglavlja.

## Objavljivanje na GitHub Pages

1. U repou otvorite **Settings**, pa **Pages**.
2. Za **Source** izaberite **Deploy from a branch**.
3. Izaberite branch **main** i folder **/ (root)**, pa sačuvajte.

---

## Gde se šta menja

Sav sadržaj koji se ponavlja je u jednom fajlu: **`assets/js/content.js`**.

| Šta | Gde u `content.js` |
| --- | --- |
| Telefoni, mejl, WhatsApp broj | `site.phones`, `site.email`, `site.whatsapp` |
| Instagram i Facebook | `site.social` |
| Koordinate i Google mape | `site.geo`, `site.maps` |
| Rečenica o sač-u („pozovite dan ranije”) | `config.sacNote` |
| Jelovnik (grupe, jela, opisi, fotografije) | `menu` |
| Kolibe (naziv, broj osoba, kvadratura, tekst) | `cabins`, `cabinAmenities` |
| Galerija | `gallery` |
| Uputstvo za dolazak, mesta u blizini | `directions` |
| Izbor u formi (sto, koliba, proslava, vaučer) | `inquiry` |

Kad se `content.js` promeni, sajt se u pregledaču sam osveži. Isti sadržaj je upisan i direktno u `index.html`, da bi ga videli pretraživači i ljudi bez JavaScript-a. Posle izmena pokrenite ovo:

```bash
node tools/prerender.mjs
```

Komanda prepisuje sadržaj iz `content.js` u `index.html`, između oznaka `<!-- render:... -->`. Nije obavezna za rad sajta, ali je preporučena.

Telefon u zaglavlju, dugmad „Rezervišite sto”, JSON-LD i meta opis su upisani u `index.html`. Ako se promeni broj telefona, potražite ga i tamo (Ctrl+F `5205777`).

Slanje forme je izdvojeno u funkciju `submitInquiry()` u `assets/js/form.js`. Sada otvara WhatsApp sa sastavljenom porukom. Kad bude pravi endpoint (Formspree, Vercel funkcija), menja se samo ta funkcija.

---

## Fotografije koje treba zameniti

Sada se koriste Unsplash fotografije, sa istim toplim filterom u CSS-u. Prave fotografije stavite u `assets/img/`, pod tačno ovim imenima, pa u `content.js` promenite `USE_LOCAL_IMAGES` na `true`. Svakoj fotografiji promenite i `alt` tekst u `content.js`, tako da opisuje ono što se na pravoj fotografiji vidi.

| Fajl | Šta je na njoj | Preporučena veličina |
| --- | --- | --- |
| `hero-sac.jpg` | sač koji se otvara, sa parom | 1600 × 2000 (uspravna, 4:5) |
| `stolovi.jpg` | stolovi napolju, u hladu, kod restorana | 1200 × 1500 |
| `kuhinja.jpg` | jagnjetina ili teletina ispod sača | 1200 × 1500 |
| `kuhinja-pastrmka.jpg` | pastrmka na tanjiru | 1200 × 1500 |
| `kuhinja-lonac.jpg` | kupus u zemljanom loncu | 1200 × 1500 |
| `kuhinja-sir.jpg` | pita, sir, kajmak, proja | 1200 × 1500 |
| `kuhinja-rakija.jpg` | domaća rakija ili vino na stolu | 1200 × 1500 |
| `ribnjak.jpg` | ribnjak ili Ljubišnica, široko | 2400 × 1400 |
| `vodenica.jpg` | vodenica potočara | 1200 × 1500 |
| `koliba-2.jpg` | koliba za dvoje | 900 × 1200 (uspravna, 3:4) |
| `koliba-4.jpg` | koliba za četvoro | 900 × 1200 |
| `koliba-kuhinja.jpg` | koliba sa mini kuhinjom | 900 × 1200 |
| `bazen.jpg` | bazen sa ležaljkama | 1600 × 1066 (3:2) |
| `igraliste.jpg` | dečije igralište | 1000 × 1250 (4:5) |
| `odbojka.jpg` | odbojka na travi | 1000 × 1000 |
| `galerija-01.jpg` … `galerija-12.jpg` | trpeza, imanje, pejzaž | duža strana 1600, položena ili uspravna |

Ako je na fotografiji važan deo pri dnu ili na ivici (npr. bazen), u `content.js` joj dodajte `fp: [x, y]`, tačku fokusa od 0 do 1, pa je isečak drži u kadru. Fotografije za galeriju mogu biti položene ili uspravne. Ako se proporcija promeni, ispravite `w` i `h` za tu fotografiju u `content.js`, da strana ne bi skakala pri učitavanju. Preporuka: JPG kvalitet oko 75, ispod 400 KB po fotografiji.

`assets/icons/og-image.jpg` (slika za deljenje na mrežama) i `apple-touch-icon.png` napravljeni su iz `tools/og-image.html` i `tools/touch-icon.html`. Ponovo se izvoze ovako (dok lokalni server radi na portu 5173):

```bash
npx playwright install chromium
node tools/export-icons.mjs
```

---

## Proveriti sa vlasnikom

Ovi tekstovi i podaci su napisani po opisu, ali ih pre objavljivanja treba potvrditi:

- [ ] `config.sacNote`: „Za sač je najbolje da nas pozovete dan ranije.” Da li tako zaista rade?
- [ ] Hero: „spava se u drvenim kolibama pored reke”. Da li su kolibe zaista uz reku?
- [ ] Uvod (citat domaćina): jutro kod vodenice, pastrmka „kad je vreme za ručak”, gosti sede napolju do kasno.
- [ ] Opisi jela, npr. „Pitajte šta je danas izašlo iz rerne” (pite) i „Iz vode ide pravo u kuhinju” (pastrmka).
- [ ] Tačna kvadratura svake vrste kolibe. Upisuje se u `cabins[].area`, npr. `'17 m²'`. Dok je prazno, prikazuje se samo broj osoba.
- [ ] „Parking ispred” na listi opreme koliba.
- [ ] Da li se brašno iz vodenice prodaje svaki dan ili samo po dogovoru.
- [ ] **Domen.** U `index.html` je sada upisana GitHub Pages adresa `https://cheef30.github.io/boskova-voda/` (canonical, Open Graph, JSON-LD). Kad sajt dobije svoj domen, zamenite je na svih 11 mesta (Ctrl+F `cheef30.github.io`).
- [ ] Na mesto `<!-- ovde idu prave Google recenzije -->` u sekciji Kuhinja mogu da idu prave recenzije sa Google-a, uz dozvolu. Ocena se nigde ne prikazuje.

---

## Prelazak na Next.js

Sajt je složen tako da svaka sekcija lako postane komponenta. Funkcije iz `assets/js/render.js` već odgovaraju komponentama.

| Sekcija u `index.html` | Next.js komponenta | Napomena |
| --- | --- | --- |
| 00 Header, meni za telefon | `SiteHeader.tsx`, `MobileMenu.tsx` | logika iz `nav.js` |
| 01 Hero | `Hero.tsx` | hero slika kroz `next/image` sa `priority` |
| 02 Uvod | `Intro.tsx` | |
| 03 Kuhinja | `Kitchen.tsx`, `Menu.tsx`, `MenuFrame.tsx` | `renderMenu()`, `renderMenuFrame()` |
| 04 Ribnjak | `River.tsx` | |
| 05 Vodenica | `Mill.tsx` | |
| 06 Kolibe | `Cabins.tsx`, `CabinCard.tsx` | `renderCabins()` |
| 07 Leto na imanju | `Summer.tsx` | |
| 08 Galerija | `GalleryStrip.tsx`, `Lightbox.tsx` | `gallery.js` |
| 09 Poklon i proslave | `Gifts.tsx` | |
| 10 Kako do nas | `Directions.tsx` | |
| 11 Upit | `InquiryForm.tsx` | `submitInquiry()` postaje Server Action ili `app/api/upit/route.ts` |
| 12 Footer, plutajuća traka | `SiteFooter.tsx`, `CallBar.tsx` | |

- `content.js` postaje `content.json` ili se seli u CMS (Sanity, Contentful, Payload). Struktura podataka ostaje ista.
- CSS fajlovi (`tokens.css` i ostali) mogu da ostanu kao globalni stilovi ili da se podele u CSS module po komponentama. BEM imena se ne menjaju.
- `motion.js` se prebacuje u klijentsku komponentu sa `useGSAP` hookom (`@gsap/react`). Lenis ide u `ReactLenis` provider.

---

## Struktura

```
/
├── index.html
├── vercel.json
├── README.md
├── assets/
│   ├── css/    tokens, base, layout, components, sections
│   ├── js/     main, content, render, motion, nav, gallery, form
│   ├── fonts/  Fraunces, Manrope, IBM Plex Mono (woff2, podskup za srpsku latinicu)
│   ├── img/    prave fotografije (za sada prazno)
│   └── icons/  favicon.svg, apple-touch-icon.png, og-image.jpg
└── tools/      prerender.mjs, export-icons.mjs, subset-fonts.py, og-image.html, touch-icon.html
```

Pristupačnost: jedan `h1`, skip link „Preskoči na sadržaj”, sav sadržaj radi tastaturom, meni i lightbox zadržavaju fokus, a `prefers-reduced-motion` isključuje Lenis, paralaks i sve animacije. Bez JavaScript-a sav sadržaj je i dalje vidljiv.
