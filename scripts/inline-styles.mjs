// After editing style.css, regenerate style.min.css, then run:
// node scripts/inline-styles.mjs
import { readFile, writeFile } from 'node:fs/promises';

const root = new URL('../', import.meta.url);
const htmlPath = new URL('index.html', root);
const [html, css] = await Promise.all([
  readFile(htmlPath, 'utf8'),
  readFile(new URL('style.min.css', root), 'utf8'),
]);

// Refuse CSS that could end the HTML style element or require another stylesheet.
if (/<\/style\b|@import\b/i.test(css)) {
  throw new Error('CSS must be self-contained and safe to embed in a style element.');
}
const target = /<style id="portfolio-styles">[\s\S]*?<\/style>|<link rel="stylesheet" href="style\.min\.css\?v=[a-f0-9]+">/g;
if ([...html.matchAll(target)].length !== 1) {
  throw new Error('Expected exactly one portfolio stylesheet to replace.');
}
const inline = `<style id="portfolio-styles">${css.trim()}</style>`;
const next = html.replace(target, () => inline);
await writeFile(htmlPath, next);
console.log(`Embedded ${Buffer.byteLength(css)} bytes of CSS without a stylesheet request.`);
