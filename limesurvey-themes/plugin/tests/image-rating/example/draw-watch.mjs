// Rysuje przykładowy obraz wtyczki: assets/sample-watch.jpg. Użycie: PLAYWRIGHT=/ścieżka/do/playwright/index.mjs node draw-watch.mjs
import { writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
const { chromium } = await import(process.env.PLAYWRIGHT || 'playwright');
const browser = await chromium.launch({ executablePath: process.env.CHROME || undefined });
const page = await browser.newPage();
await page.goto(new URL('./draw-watch.html', import.meta.url).href);
await page.waitForFunction('window.ready');
const data = await page.evaluate(() => document.getElementById('c').toDataURL('image/jpeg', 0.86));
const out = fileURLToPath(new URL('../../../LimeControlImageRating/assets/sample-watch.jpg', import.meta.url));
writeFileSync(out, Buffer.from(data.split(',')[1], 'base64'));
console.log(out);
await browser.close();
