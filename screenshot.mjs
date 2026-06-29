/**
 * Screenshot tool para el website Valhalla.
 * Uso: node screenshot.mjs <url> [label]
 * Ejemplo: node screenshot.mjs http://localhost:3000
 *          node screenshot.mjs http://localhost:3000 mobile
 */

import { existsSync, readdirSync, mkdirSync } from 'fs';
import { join } from 'path';
import { fileURLToPath } from 'url';

const __dirname = fileURLToPath(new URL('.', import.meta.url));
const url = process.argv[2] || 'http://localhost:3000';
const label = process.argv[3] || '';

const screenshotsDir = join(__dirname, 'temporary screenshots');
if (!existsSync(screenshotsDir)) mkdirSync(screenshotsDir, { recursive: true });

// Auto-incrementar número de screenshot
const existing = existsSync(screenshotsDir)
  ? readdirSync(screenshotsDir).filter(f => f.startsWith('screenshot-')).length
  : 0;
const n = existing + 1;
const filename = label ? `screenshot-${n}-${label}.png` : `screenshot-${n}.png`;
const outputPath = join(screenshotsDir, filename);

async function takeScreenshot() {
  let puppeteer;
  try {
    puppeteer = await import('puppeteer');
  } catch {
    console.error('Puppeteer no instalado. Correr: npm install puppeteer');
    process.exit(1);
  }

  const browser = await puppeteer.default.launch({
    headless: 'new',
    executablePath: 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe',
    args: ['--no-sandbox', '--disable-setuid-sandbox'],
  });

  const page = await browser.newPage();
  await page.setViewport({ width: 1440, height: 900, deviceScaleFactor: 2 });

  await page.goto(url, { waitUntil: 'networkidle0', timeout: 15000 });
  await page.screenshot({ path: outputPath, fullPage: true });

  await browser.close();
  console.log(`Screenshot guardado: temporary screenshots/${filename}`);
}

takeScreenshot().catch(err => {
  console.error('Error:', err.message);
  process.exit(1);
});
