// Converte docs/aviso-natal-2026.html em PDF A4 (ver build-aviso-natal-2026.py).
import { createRequire } from "node:module";
import { fileURLToPath } from "node:url";
import path from "node:path";
import os from "node:os";
const dir = path.dirname(fileURLToPath(import.meta.url));
const pw = process.env.PLAYWRIGHT || path.join(os.homedir(), "Pessoal-Projects/BlueWavePixel/node_modules/playwright-core");
const { chromium } = createRequire(import.meta.url)(pw);
const b = await chromium.launch(process.env.CHROME_SHELL ? { executablePath: process.env.CHROME_SHELL } : {});
const p = await b.newPage();
await p.goto(`file://${dir}/aviso-natal-2026.html`);
await p.evaluate(() => document.fonts.ready);
await p.emulateMedia({ media: "print" });
const folga = await p.evaluate(() => document.querySelector("footer").getBoundingClientRect().top - document.querySelector(".outro").getBoundingClientRect().bottom);
const transborda = await p.evaluate(() => { const e = document.querySelector(".page"); return e.scrollHeight - e.clientHeight; });
console.log("folga antes do rodapé (px):", folga.toFixed(1), "· transborda (px):", transborda);
await p.pdf({ path: `${dir}/aviso-natal-2026.pdf`, preferCSSPageSize: true, printBackground: true });
await b.close();
