// Monta a galeria de Natal 2026 em galeria/ (pasta gerada, fora do git) a partir de
// legendas.md, dos JPG e da página de Setembro (../2026-09/index.html).
//   node build-gallery.mjs
//   npx wrangler pages deploy <caminho absoluto de galeria/> --project-name=talho-plano-natal --branch main
import fs from "node:fs";
import path from "node:path";
import { execFileSync } from "node:child_process";

const here = import.meta.dirname;
const out = path.join(here, "galeria");
const md = fs.readFileSync(path.join(here, "legendas.md"), "utf8");

function legenda(seccao, rede) {
  const s = md.split(/^## /m).find((x) => x.startsWith(seccao));
  const t = s?.split(/^### /m).find((x) => x.startsWith(rede));
  if (!t) throw new Error(`Legenda em falta: ${seccao} / ${rede}`);
  const p = t.slice(rede.length).trim().split(/\n\n+/);
  const hashtags = p.at(-1).startsWith("#") ? p.pop().split(" ") : [];
  return { hook: p[0], copy: p.slice(1).join("\n\n"), hashtags };
}

const CAB = "Cabrito e borrego", HOR = "Horário das festas", REC = "Carnes recheadas", FRE = "Carnes frescas", NAT = "Feliz Natal", ANO = "Feliz 2027";
const LINK = "https://talhoosplacidos.pt/encomendas.html";
const post = (data, dia, rede, sec, tema, img) =>
  ({ img, rede, data, dia, formato: "post", tema, tipo: "sazonal", ...legenda(sec, rede === "instagram" ? "Instagram" : "Facebook") });
const story = (data, dia, tema, img, nota, link) =>
  ({ img, rede: "ambas", data, dia, formato: "story", tema, tipo: "sazonal", nota, link });

const CONTENT = [
  post("2026-12-17", "Qui", "instagram", "1. ", CAB, "post-cabrito-borrego.jpg"),
  post("2026-12-17", "Qui", "facebook", "1. ", CAB, "post-cabrito-borrego.jpg"),
  story("2026-12-17", "Qui", CAB, "story-cabrito-borrego.jpg", "Sem texto extra. Juntar o autocolante de link.", LINK),
  post("2026-12-18", "Sex", "instagram", "3. ", REC, "post-carnes-recheadas.jpg"),
  post("2026-12-18", "Sex", "facebook", "3. ", REC, "post-carnes-recheadas.jpg"),
  story("2026-12-18", "Sex", REC, "story-carnes-recheadas.jpg", "Sem texto extra. Juntar o autocolante de link.", LINK),
  post("2026-12-19", "Sáb", "instagram", "4. ", FRE, "post-carnes-frescas.jpg"),
  post("2026-12-19", "Sáb", "facebook", "4. ", FRE, "post-carnes-frescas.jpg"),
  story("2026-12-19", "Sáb", FRE, "story-carnes-frescas.jpg", "Sem texto extra. Juntar o autocolante de link.", LINK),
  post("2026-12-21", "Seg", "instagram", "2. ", HOR, "post-horario-festas.jpg"),
  post("2026-12-21", "Seg", "facebook", "2. ", HOR, "post-horario-festas.jpg"),
  story("2026-12-21", "Seg", HOR, "story-horario-festas.jpg", "Sem texto extra."),
  story("2026-12-22", "Ter", "Último dia de encomendas (repetir)", "story-cabrito-borrego.jpg", "Publicar de manhã. Juntar o autocolante de link.", LINK),
  post("2026-12-24", "Qui", "instagram", "5. ", NAT, "post-feliz-natal.jpg"),
  post("2026-12-24", "Qui", "facebook", "5. ", NAT, "post-feliz-natal.jpg"),
  story("2026-12-24", "Qui", NAT, "story-feliz-natal.jpg", "Publicar depois de fechar (13h). Sem texto extra."),
  story("2026-12-29", "Ter", "Horário do Ano Novo (repetir)", "story-horario-festas.jpg", "Sem texto extra."),
  story("2026-12-29", "Ter", "Último dia de encomendas para o Ano Novo (repetir)", "story-carnes-frescas.jpg", "Juntar o autocolante de link.", LINK),
  post("2026-12-31", "Qui", "instagram", "6. ", ANO, "post-feliz-2027.jpg"),
  post("2026-12-31", "Qui", "facebook", "6. ", ANO, "post-feliz-2027.jpg"),
  story("2026-12-31", "Qui", ANO, "story-feliz-2027.jpg", "Publicar depois de fechar (13h). Sem texto extra."),
];
const STRATEGY = {
  cliente: "Os Plácidos · Talho e Charcutaria",
  periodo: "17 de dezembro de 2026 a 5 de janeiro de 2027",
  tema: "Natal no talho: menu de Natal (cabrito, borrego, recheadas, carnes frescas), horário e boas festas",
  objetivo: "Trazer encomendas do menu de Natal (como em 2025) e avisar que o talho abre a 24 e de 29 a 31 de dezembro.",
  kpi: "Encomendas pelo 939 372 440",
  tom: "Próximo, popular, orgulhoso da tradição",
  redes: "Instagram @talhoosplacidos · Facebook",
  horario: "Ter a Sáb · 07h-13h (encerrado de 25 a 28/12 e de 1 a 4/01)",
  volume: { posts: 12, stories: 10 },
  marcos: [
    { data: "18 e 19/12", label: "Menu de Natal", nota: "Recheadas e frescas" },
    { data: "22/12", label: "Limite para o Natal", nota: "Terça · encomendas" },
    { data: "24/12", label: "Aberto", nota: "Quinta · 07h-13h" },
    { data: "25 a 28/12", label: "Encerrado", nota: "Sexta a segunda" },
    { data: "29/12", label: "Reabre · limite para o Ano Novo", nota: "Terça · encomendas" },
    { data: "29 a 31/12", label: "Aberto", nota: "Terça a quinta · 07h-13h" },
    { data: "1 a 4/01", label: "Encerrado", nota: "Reabre terça, 5/01" },
  ],
};

let html = fs.readFileSync(path.join(here, "../2026-09/index.html"), "utf8");
function troca(a, b, todas = false) {
  if (!html.includes(a)) throw new Error("Não encontrado na página de Setembro: " + a.slice(0, 80));
  html = todas ? html.replaceAll(a, b) : html.replace(a, () => b);
}
troca("Plano de Conteúdo · Setembro 2026 — Os Plácidos", "Natal 2026 · Os Plácidos");
troca("<span>Setembro 2026</span>", "<span>Natal 2026</span>");
troca("Objetivo do mês", "Objetivo");
troca(`  <button class="filter" data-f="reel">Reels</button>\n`, "");
troca(`,['reels','Reels']`, "");
troca("Próximo passo: aprovar o plano, confirmar os pré-requisitos e agendar as publicações.", "Datas e horários confirmados a 17 de dezembro de 2026.");
troca(`<div class="marcos" id="k-marcos"></div>`, `<div class="marcos" id="k-marcos"></div>
    <div class="actions" style="margin-top:22px">
      <a class="btn-act" style="font-size:15px;padding:12px 18px" href="talho-natal-2026.zip" download>⬇ Descarregar tudo (ZIP)</a>
      <a class="btn-act" style="font-size:15px;padding:12px 18px" href="folha-A4-loja.pdf" download>⬇ Folha A4 para a loja (PDF)</a>
    </div>`);
troca("it.rede===filter)", "it.rede===filter || (it.rede==='ambas' && (filter==='instagram'||filter==='facebook')))");
troca("{instagram:'Instagram', facebook:'Facebook'}", "{instagram:'Instagram', facebook:'Facebook', ambas:'IG + FB'}");
troca("counts[it.rede]++;", "if(it.rede==='ambas'){counts.instagram++;counts.facebook++;}else counts[it.rede]++;");
troca("'images/${it.relpath}'", "'images/${it.img}'");
troca(`src="images/\${it.relpath}"`, `src="images/\${it.img}"`);
troca("const cta  =", "const nota = it.nota ? `<div class=\"hook\">${esc(it.nota)}</div>` : '';\n      const cta  =");
troca("${hook}${copy}", "${nota}${hook}${copy}");
troca(`<button class="btn-act" onclick="copyCap('\${it.relpath}', this)">📋 Copiar legenda</button>`,
  `\${CAP[C.indexOf(it)] ? \`<button class="btn-act" onclick="copyCap(\${C.indexOf(it)}, this)">📋 \${it.link ? 'Copiar link' : 'Copiar legenda'}</button>\` : ''}`);
troca(`href="images-jpg/\${it.jpg}"`, `href="images/\${it.img}"`);
// As legendas passam a ser indexadas por posição: IG e FB partilham a mesma imagem.
troca("C.forEach(it=>{\n    const p=[];", "C.forEach((it,i)=>{\n    const p=[];\n    if(it.link) p.push(it.link);");
troca("CAP[it.relpath] =", "CAP[i] =");
// No telemóvel a legenda fica à vista e há uma coluna só (são poucas peças).
troca(".gallery{grid-template-columns:1fr 1fr;", ".gallery{grid-template-columns:1fr;");
troca("    .meta .copy{display:none}\n", "");

fs.rmSync(out, { recursive: true, force: true });
fs.mkdirSync(path.join(out, "images"), { recursive: true });
fs.writeFileSync(path.join(out, "index.html"), html);
fs.writeFileSync(path.join(out, "data.js"), `window.STRATEGY = ${JSON.stringify(STRATEGY, null, 2)};\n\nwindow.CONTENT = ${JSON.stringify(CONTENT, null, 2)};\n`);
fs.copyFileSync(path.join(here, "../2026-09/robots.txt"), path.join(out, "robots.txt"));
fs.copyFileSync(path.join(here, "logo.png"), path.join(out, "logo.png"));
fs.copyFileSync(path.join(here, "../../docs/aviso-natal-2026.pdf"), path.join(out, "folha-A4-loja.pdf"));
fs.writeFileSync(path.join(out, "404.html"), '<!doctype html><html lang="pt-PT"><meta charset="utf-8"><meta name="robots" content="noindex"><title>Não encontrado</title><p>Página não encontrada. <a href="/">Voltar à galeria</a></p></html>');
const imgs = [...new Set(CONTENT.map((c) => c.img))];
for (const i of imgs) fs.copyFileSync(path.join(here, i), path.join(out, "images", i));
fs.copyFileSync(path.join(here, "legendas.md"), path.join(out, "legendas.txt"));
execFileSync("zip", ["-qjX", "talho-natal-2026.zip", "folha-A4-loja.pdf", "legendas.txt", ...imgs.map((i) => `images/${i}`)], { cwd: out });
fs.rmSync(path.join(out, "legendas.txt"));
console.log(`galeria/: ${CONTENT.length} publicações, ${imgs.length} imagens`);
