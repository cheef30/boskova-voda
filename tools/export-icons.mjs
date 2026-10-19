/**
 * Izvozi og-image.jpg (1200×630) i apple-touch-icon.png (180×180) iz HTML kompozicija.
 * Potreban je Playwright:  npx playwright install chromium
 * Pokretanje (lokalni server mora da radi na portu 5173):  node tools/export-icons.mjs
 */
import { chromium } from 'playwright';
const base = process.env.BASE || 'http://localhost:5173';
const b = await chromium.launch();
const p = await b.newPage({ viewport: { width: 1200, height: 630 } });
await p.goto(`${base}/tools/og-image.html`, { waitUntil: 'networkidle' });
await p.evaluate(() => document.fonts.ready);
await p.screenshot({ path: 'assets/icons/og-image.jpg', type: 'jpeg', quality: 90 });
await p.setViewportSize({ width: 180, height: 180 });
await p.goto(`${base}/tools/touch-icon.html`, { waitUntil: 'networkidle' });
await p.screenshot({ path: 'assets/icons/apple-touch-icon.png' });
await b.close();
console.log('Ikonice su izvezene u assets/icons/');
