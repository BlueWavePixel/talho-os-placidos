// Constrói os derivados da galeria a partir de images/manifest.json:
//   - data.js     (STRATEGY + CONTENT para a galeria HTML)
//   - CAPTIONS.md  (textos prontos a copiar)
//   - images-png/  (PNG para download, convertidos das WebP via imagemagick)
//
// O gen.mjs (skill client-content-images) gera as WebP + manifest a partir
// de ../2026-09.md. Este script fecha o pipeline para o Talho, que antes era
// montado à mão. Correr depois do gen.mjs:
//   node build-gallery.mjs
import fs from "node:fs";
import path from "node:path";
import { execFileSync } from "node:child_process";

const here = path.dirname(new URL(import.meta.url).pathname);
const manifest = JSON.parse(fs.readFileSync(path.join(here, "images/manifest.json"), "utf8"));
const md = fs.readFileSync(path.join(here, "..", "2026-09.md"), "utf8");

// ─── STRATEGY (resumo mostrado no topo da galeria) ──────────────────────────
const STRATEGY = {
  cliente: "Os Plácidos · Talho e Charcutaria",
  mes_label: "Setembro 2026",
  periodo: "1 a 30 de Setembro de 2026",
  tema: "Regresso à rotina: grelha ao fim de semana, tacho a partir do Outono (22/09)",
  objetivo:
    "Recuperar as encomendas de fim de semana depois das férias, avisar bem os dois fechos (sábado 5/09 só até às 12h, terça 15/09 feriado municipal com o mercado fechado) e começar a vender os cortes de Outono.",
  kpi: "Encomendas de fim de semana + zero surpresas nos fechos · 939 372 440",
  tom: "Próximo, popular, orgulhoso da tradição",
  redes: "Instagram @talhoosplacidos · Facebook",
  horario: "Ter a Sáb · 07h-13h (5/09 só até às 12h · 15/09 fechado, feriado)",
  volume: { posts: 13, stories: 10, reels: 2 },
  marcos: [
    { data: "05/09", label: "Fecha ao meio-dia", nota: "Sábado · aberto 07h-12h" },
    { data: "15/09", label: "Feriado municipal", nota: "Terça · talho e mercado fechados" },
    { data: "22/09", label: "Começa o Outono", nota: "Terça · volta o tacho" },
  ],
};

// ─── Copy adaptada dos posts de Facebook (vem do .md, não do manifest) ──────
// O parser do gen.mjs só leva o CTA dos posts FB ao manifest; a copy adaptada
// fica no .md. Extraímo-la aqui para o CAPTIONS, mapeada por data.
function parseFacebookCopy() {
  const map = {};
  const start = md.indexOf("## Calendário Facebook");
  if (start === -1) return map;
  const end = md.indexOf("### Stories Facebook", start);
  const block = md.slice(start, end === -1 ? undefined : end);
  for (const line of block.split("\n")) {
    if (!/^\|\s*\d{4}-\d{2}-\d{2}/.test(line)) continue;
    const cells = line.split("|").map((c) => c.trim());
    // cells: ["", data, dia, formato, tema, copy, cta, tipo, ""]
    const data = cells[1];
    let copy = cells[5] || "";
    copy = copy.replace(/^"|"$/g, "").trim();
    if (data) map[data] = copy;
  }
  return map;
}
const fbCopy = parseFacebookCopy();

// ─── CONTENT (galeria) ──────────────────────────────────────────────────────
const CONTENT = manifest.files.map((f) => ({
  relpath: f.relpath,
  png: f.relpath.replace(/\.webp$/, ".png"),
  size: f.size,
  rede: f.rede,
  data: f.data,
  dia: f.dia,
  formato: f.formato,
  tema: f.tema,
  hook: f.hook,
  copy: f.copy || (f.rede === "facebook" ? fbCopy[f.data] || "" : ""),
  hashtags: f.hashtags || [],
  cta: f.cta,
  tipo: (f.tipo || "educativo").toLowerCase(),
}));

fs.writeFileSync(
  path.join(here, "data.js"),
  "// Gerado a partir de manifest.json (build-gallery.mjs)\n" +
    "window.STRATEGY = " + JSON.stringify(STRATEGY, null, 2) + ";\n\n" +
    "window.CONTENT = " + JSON.stringify(CONTENT, null, 2) + ";\n"
);
console.log(`✓ data.js escrito com ${CONTENT.length} itens`);

// ─── CAPTIONS.md ─────────────────────────────────────────────────────────────
const DIAS = { Seg: "Segunda", Ter: "Terça", Qua: "Quarta", Qui: "Quinta", Sex: "Sexta", Sáb: "Sábado", Dom: "Domingo" };
const ddmm = (iso) => { const [, m, d] = iso.split("-"); return `${d}/${m}`; };
const head = (f) => `### ${ddmm(f.data)} (${DIAS[f.dia] || f.dia}) · ${f.tema}`;
const fname = (f) => f.relpath.split("/").pop();

function blockCaption(f) {
  const parts = [];
  if (f.hook) parts.push(f.hook);
  if (f.copy) parts.push(f.copy);
  if (f.cta) parts.push(f.cta);
  if (f.hashtags && f.hashtags.length) parts.push(f.hashtags.join(" "));
  return "```\n" + parts.join("\n\n") + "\n```";
}

const posts = CONTENT.filter((f) => f.formato === "post" && f.rede === "instagram");
const reels = CONTENT.filter((f) => f.formato === "reel");
const stories = CONTENT.filter((f) => f.formato === "story");
const fbPosts = CONTENT.filter((f) => f.formato === "post" && f.rede === "facebook");

let cap = `# Textos prontos a publicar · Setembro 2026 — Os Plácidos

Copia a legenda de cada publicação. Stories são visuais (adiciona os stickers na app); o texto serve de guião.

Imagens em \`images-png/\` (PNG) ou \`images/\` (WebP).


---

## Instagram · Posts feed

`;
for (const f of posts) cap += `\n${head(f)}\n\`${fname(f)}\` · tipo: ${f.tipo}\n\n${blockCaption(f)}\n`;

cap += `\n---\n\n## Instagram · Reels (capa + legenda)\n`;
for (const f of reels) cap += `\n${head(f)}\n\`${fname(f)}\` · tipo: ${f.tipo}\n\n${blockCaption(f)}\n`;

cap += `\n---\n\n## Instagram · Stories (guião)\n`;
for (const f of stories) cap += `\n${head(f)}\n\`${fname(f)}\` · tipo: ${f.tipo}\n\n> ${f.hook}\n`;

cap += `\n---\n\n## Facebook · Posts\n\nCross-post adaptado: copy mais longa, 1-3 hashtags. Publicar manualmente.\n`;
for (const f of fbPosts) {
  const parts = [];
  if (f.copy) parts.push(f.copy);
  if (f.cta) parts.push(f.cta);
  cap += `\n${head(f)}\n\`${fname(f)}\` · tipo: ${f.tipo}\n\n\`\`\`\n${parts.join("\n\n")}\n\`\`\`\n`;
}

fs.writeFileSync(path.join(here, "CAPTIONS.md"), cap);
console.log(`✓ CAPTIONS.md escrito (${posts.length} posts IG · ${reels.length} reels · ${stories.length} stories · ${fbPosts.length} posts FB)`);

// ─── images-png/ (converter WebP → PNG) ─────────────────────────────────────
const MAGICK = (() => {
  for (const c of ["magick", "convert"]) {
    try { execFileSync(c, ["-version"], { stdio: "pipe" }); return c; } catch {}
  }
  throw new Error("imagemagick não encontrado");
})();

const pngRoot = path.join(here, "images-png");
fs.rmSync(pngRoot, { recursive: true, force: true });
let n = 0;
for (const f of manifest.files) {
  const webp = path.join(here, "images", f.relpath);
  const png = path.join(pngRoot, f.relpath.replace(/\.webp$/, ".png"));
  fs.mkdirSync(path.dirname(png), { recursive: true });
  execFileSync(MAGICK, [webp, png], { stdio: "pipe" });
  n++;
}
console.log(`✓ ${n} PNG escritos em images-png/ (binary: ${MAGICK})`);
