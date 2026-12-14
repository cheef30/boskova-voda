# Etno selo Boškova voda

Sajt za Etno selo Boškova voda iz Gornjeg Ljubiša na Zlatiboru. Jedna strana, čist HTML, CSS i JavaScript, bez build koraka i bez spoljnih biblioteka. Radi na bilo kom statičnom serveru, na Vercel-u i na GitHub Pages.

```
index.html              ceo sadržaj sajta
assets/css/site.css     svi stilovi (boje i fontovi su na vrhu, u :root)
assets/js/site.js       header, meni, otkrivanje pri skrolu, paralaks, galerija, forma
assets/img/             fotografije imanja
assets/fonts/           Fraunces i Manrope (podskup za srpsku latinicu)
assets/icons/           favicon, apple-touch-icon, og-image
tools/                  izvoz OG slike i ikonice, podskup fontova
```

## Pokretanje

```bash
npx serve .
# ili
python -m http.server 5173
```

## Online rezervacija (Phobs)

Sva dugmad „Rezervišite” vode na Phobs booking:

```
https://secure.phobs.net/booking.php?company_id=9a7e08293f72dd264a668e784a74bc5e&hotel=29f684d79c75b9c561bb0ef9c1ebdd7c
```

Ovaj link Phobs sam preusmerava na stranu sa dostupnošću za tekući datum, pa nikad ne zastareva. Link sa ručno upisanim datumima (`book.php?...&checkin=...&crcid=...`) ne treba koristiti: `crcid` je potpis za tačno te datume i link prestaje da radi kad datum prođe. Ako se link menja, u `index.html` potražite `secure.phobs.net` i zamenite ga svuda (svaka pojava ima `data-book`).

## Gde se šta menja

| Šta | Gde |
| --- | --- |
| Tekstovi, jelovnik, kolibe | `index.html` |
| Telefoni, mejl | `index.html` (Ctrl+F `5205777`) |
| WhatsApp broj na koji stiže upit iz forme | `assets/js/site.js`, konstanta `WHATSAPP` |
| Boje (tamna, slonovača, terakota) i fontovi | `assets/css/site.css`, blok `:root` |
| Fotografije | `assets/img/` |

## Fotografije

Fotografije su od vlasnika (sirov materijal je u folderu `slike/`, koji nije u git-u). Obrađene su (ispravljena žuta boja enterijera, kontrast, oštrina) i sačuvane u dve veličine: `assets/img/ime.jpg` (do 2000 px) i `assets/img/thumb/ime.jpg` (900 px, za galeriju i traku „Pogledajte unutra”; pun snimak se otvara u lightbox-u preko `data-full`).

Na naslovnoj ide video (`assets/video/hero-wide.mp4` za široke ekrane, `hero-tall.mp4` za uspravne), obrađen iz 4K originala (`slike/1000028011.mp4`): samo kadrovi snimljeni dronom, isečeni iznad utisnutog logoa, smirene boje, usporeni 3,2 puta i spojeni pretapanjem (`python tools/hero-video.py slike/1000028011.mp4 assets/video`, potreban je ffmpeg). Dok se video učitava, i kad posetilac ima uključeno smanjeno kretanje ili štednju podataka, smenjuju se četiri fotografije (blok `data-slides`). Za zamenu videa dovoljno je da se novi fajlovi sačuvaju pod istim imenima.

## Domen

Canonical, Open Graph i JSON-LD sada pokazuju na `https://cheef30.github.io/boskova-voda/`. Kad sajt dobije svoj domen, zamenite tu adresu u `index.html` (Ctrl+F `cheef30.github.io`).

## OG slika i ikonica

`assets/icons/og-image.jpg` i `apple-touch-icon.png` prave se iz `tools/og-image.html` i `tools/touch-icon.html` (lokalni server na portu 5173):

```bash
npx playwright install chromium
node tools/export-icons.mjs
```

## Pristupačnost

Jedan `h1`, skip link, sve radi tastaturom (meni i galerija su `<dialog>`), a `prefers-reduced-motion` gasi sve animacije i paralaks. Bez JavaScript-a sav sadržaj je vidljiv.
