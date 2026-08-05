/**
 * Gera a versão DOCX editável do aviso de férias.
 *
 * O PDF sai do aviso-ferias-agosto-2026.html via Chrome headless (comando no
 * header desse ficheiro). O DOCX é um fallback textual: o Word não reproduz o
 * design custom, por isso aqui a estrutura é semântica (headings + tabela).
 *
 * Correr:
 *   npm i --no-save --prefix /tmp/docx-gen html-to-docx
 *   HTML_TO_DOCX_DIR=/tmp/docx-gen node docs/build-aviso-docx.mjs
 *
 * (sem HTML_TO_DOCX_DIR resolve html-to-docx a partir do próprio projeto)
 */
import { createRequire } from 'node:module';
import { readFile, writeFile } from 'node:fs/promises';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const DOCS = dirname(fileURLToPath(import.meta.url));

const base = process.env.HTML_TO_DOCX_DIR
  ? `file://${process.env.HTML_TO_DOCX_DIR.replace(/\/?$/, '/')}`
  : import.meta.url;
const HTMLtoDOCX = createRequire(base)('html-to-docx');

const dataUri = async (file, mime) =>
  `data:${mime};base64,${(await readFile(join(DOCS, file))).toString('base64')}`;

const logoSrc = await dataUri('logo.png', 'image/png');
const qrSrc = await dataUri('qr-bwp.png', 'image/png');

const body = `
<p style="text-align:center"><img src="${logoSrc}" width="260" /></p>
<p style="text-align:center"><strong>COMUNICADO AOS NOSSOS CLIENTES</strong></p>
<h1 style="text-align:center">Férias de Verão</h1>
<p style="text-align:center"><strong>Agosto de 2026</strong></p>
<hr />
<p>O <strong>Talho Os Plácidos</strong> vai fazer uma pausa de Verão. Para que ninguém fique sem a sua carne, ficam aqui as datas a ter em conta:</p>
<table>
  <tr>
    <th>Data</th>
    <th>O que acontece</th>
  </tr>
  <tr>
    <td><strong>Sábado, 8 de agosto</strong></td>
    <td><strong>Último dia de trabalho.</strong> Aberto no horário normal, das 07:00 às 13:00. Último dia para levantar encomendas.</td>
  </tr>
  <tr>
    <td><strong>9 a 24 de agosto</strong><br />(domingo a segunda)</td>
    <td><strong>Encerrado para férias.</strong> Loja fechada durante todo o período, incluindo o feriado de 15 de agosto.</td>
  </tr>
  <tr>
    <td><strong>Terça-feira, 25 de agosto</strong></td>
    <td><strong>Reabertura.</strong> De volta ao balcão no horário normal, das 07:00 às 13:00, com tudo.</td>
  </tr>
</table>
<h2>Vais precisar de carne nesses dias?</h2>
<p>Faz a tua encomenda até <strong>sábado, 8 de agosto</strong>, e levantas tudo antes da pausa.</p>
<p><strong>Telefone e WhatsApp: 939 372 440</strong><br />(chamada para rede móvel nacional)</p>
<p>Obrigado pela tua compreensão e pela preferência de sempre. Boas férias para todos, vemo-nos no regresso!</p>
<p><strong>Vítor Plácido</strong><br />Os Plácidos · Talho e Charcutaria, Lda.<br /><em>Um Talho do futuro… Com a tradição do passado!</em></p>
<hr />
<p><strong>Onde estamos:</strong> Mercado de Brejos de Azeitão, R. Mário Viegas 1, Brejos de Azeitão, 2925-656 São Lourenço</p>
<p><strong>Horário normal:</strong> terça a sábado, 07:00 às 13:00. Domingo e segunda: encerrado.</p>
<p><strong>Online:</strong> talhoosplacidos.pt · Instagram e Facebook: @talhoosplacidos</p>
<p>Documento informativo · datas confirmadas a 11 de julho de 2026</p>
<p><img src="${qrSrc}" width="90" /><br />Website e comunicação por <strong>BlueWavePixel</strong> · bluewavepixel.pt</p>
`;

// Gotcha da lib: style="" / width="" em <th>/<td> geram "Invalid XML name: @w".
// Sanitizar só as células, preservando o width dos <img>.
const sanitized = body.replace(/<(th|td)[^>]*>/g, (_, tag) => `<${tag}>`);

const html = `<!DOCTYPE html><html lang="pt-PT"><head><meta charset="UTF-8">
<style>
  body{ font-family:Calibri,sans-serif; }
  h1{ font-size:26pt; color:#1A1A1A; }
  h2{ font-size:14pt; color:#A30000; }
  table{ border-collapse:collapse; }
  th{ background:#1A1A1A; color:#ffffff; text-align:left; }
  th,td{ border:1px solid #cccccc; padding:6pt; vertical-align:top; }
</style>
</head><body>${sanitized}</body></html>`;

const buffer = await HTMLtoDOCX(html, null, {
  font: 'Calibri',
  fontSize: 22,
  margins: { top: 1000, right: 1000, bottom: 1000, left: 1000 },
  title: 'Aviso de Férias · Agosto 2026 — Talho Os Plácidos',
  creator: 'BlueWavePixel',
  lang: 'pt-PT',
  table: { row: { cantSplit: true } },
});

const out = join(DOCS, 'aviso-ferias-agosto-2026.docx');
await writeFile(out, buffer);
console.log('DOCX escrito:', out, buffer.length, 'bytes');
