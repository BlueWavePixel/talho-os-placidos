// Gera os JPG das peças de Natal 2026 a partir de pecas.html.
// Uso: PLAYWRIGHT=<pasta playwright-core> node build.mjs
import { createRequire } from "node:module";
import { fileURLToPath } from "node:url";
import path from "node:path";
import os from "node:os";

const dir = path.dirname(fileURLToPath(import.meta.url));
const pw = process.env.PLAYWRIGHT
  || path.join(os.homedir(), "Pessoal-Projects/BlueWavePixel/node_modules/playwright-core");
const { chromium } = createRequire(import.meta.url)(pw);

const pecas = [
  ["cabrito", 1350, "post-cabrito-borrego"],
  ["cabrito-story", 1920, "story-cabrito-borrego"],
  ["horario", 1350, "post-horario-festas"],
  ["horario-story", 1920, "story-horario-festas"],
  ["recheadas", 1350, "post-carnes-recheadas"],
  ["recheadas-story", 1920, "story-carnes-recheadas"],
  ["frescas", 1350, "post-carnes-frescas"],
  ["frescas-story", 1920, "story-carnes-frescas"],
  ["natal", 1350, "post-feliz-natal"],
  ["natal-story", 1920, "story-feliz-natal"],
  ["anonovo", 1350, "post-feliz-2027"],
  ["anonovo-story", 1920, "story-feliz-2027"],
];
const so = process.argv.slice(2);
const browser = await chromium.launch(process.env.CHROME_SHELL ? { executablePath: process.env.CHROME_SHELL } : {});
for (const [hash, height, nome] of pecas) {
  if (so.length && !so.some((x) => hash.startsWith(x))) continue;
  const page = await browser.newPage({ viewport: { width: 1080, height } });
  await page.goto(`file://${dir}/pecas.html#${hash}`);
  await page.evaluate(() => document.fonts.ready);
  await page.screenshot({ path: `${dir}/${nome}.jpg`, type: "jpeg", quality: 92 });
  await page.close();
  console.log(nome);
}
await browser.close();
