#!/usr/bin/env python3
"""
Folha A4 das festas (Natal 2026) para afixar na loja. Reaproveita o <head> (fontes
embebidas e margens de impressão) e o rodapé do aviso de férias de Agosto.

  python3 docs/build-aviso-natal-2026.py && node docs/pdf-aviso-natal-2026.mjs
"""
import base64
import math
import random
import re
from pathlib import Path

DOCS = Path(__file__).resolve().parent
PECAS = DOCS.parent / "content-plan" / "2026-12-natal"
src = (DOCS / "aviso-ferias-agosto-2026.html").read_text(encoding="utf-8")

head = src[: src.index("<body>")]
head = re.sub(r"<title>.*?</title>", "<title>Horário das festas 2026 · Talho Os Plácidos</title>", head)
head = re.sub(r"<!--\s*Ficheiro AUTÓNOMO.*?-->", "<!-- Gerado por docs/build-aviso-natal-2026.py -->", head, flags=re.S)
logo = ('<img src="data:image/png;base64,' + base64.b64encode((DOCS / "logo-preto-recortado.png").read_bytes()).decode()
        + '" alt="Talho Os Plácidos">')
footer = src[src.index("<footer>") : src.index("</footer>") + len("</footer>")]
footer = footer.replace("Documento informativo · datas confirmadas a 11 de julho de 2026",
                        "Documento informativo · datas confirmadas a 17 de dezembro de 2026")


def foto(nome):
    return "data:image/jpeg;base64," + base64.b64encode((PECAS / nome).read_bytes()).decode()


def grinalda():
    """Ramo de pinheiro com luzes e bolas, em vector (semente fixa)."""
    rnd = random.Random(7)
    W = 1920
    y = lambda x: 44 + 36 * math.sin(x / W * math.pi * 2) ** 2  # sobe ao centro, onde fica o logótipo
    verdes = ["#1d4d2b", "#2a6b3a", "#17401f", "#3a8049"]
    o = []
    for i in range(1900):
        x = rnd.uniform(14, W - 14)
        a = math.radians(rnd.uniform(15, 165)) * (-1 if rnd.random() < 0.35 else 1)
        l, yy = rnd.uniform(22, 46), y(x) + rnd.uniform(-9, 9)
        x2 = min(max(x + math.cos(a) * l, 4), W - 4)
        o.append(f'<path d="M{x:.0f} {yy:.0f}L{x2:.0f} {max(yy + math.sin(a) * l, 3):.0f}" stroke="{verdes[i % 4]}"/>')
    s = f'<g stroke-width="3.2" stroke-linecap="round">{"".join(o)}</g>'
    for i in range(30):
        x = 40 + i * 63.4
        s += f'<circle cx="{x:.0f}" cy="{y(x) + (12 if i % 2 else -9):.0f}" r="6" fill="#ffd978" stroke="#E0A93B" stroke-width="2"/>'
    for x, c, r in [(150, "v", 28), (310, "d", 25), (480, "v", 30), (650, "d", 24), (1270, "d", 24), (1440, "v", 30), (1610, "d", 25), (1770, "v", 28)]:
        cy = y(x) + 62
        s += (f'<path d="M{x} {y(x):.0f}V{cy - r:.0f}" stroke="#B8860B" stroke-width="2"/>'
              f'<rect x="{x - 6}" y="{cy - r - 7:.0f}" width="12" height="10" rx="2" fill="#B8860B"/>'
              f'<circle cx="{x}" cy="{cy:.0f}" r="{r}" fill="url(#{c})"/>')
    return f'''<svg class="grinalda" viewBox="0 0 {W} 176" aria-hidden="true"><defs>
<radialGradient id="v" cx=".35" cy=".3"><stop offset="0" stop-color="#ff8a7a"/><stop offset=".35" stop-color="#c62828"/><stop offset="1" stop-color="#6d0f0f"/></radialGradient>
<radialGradient id="d" cx=".35" cy=".3"><stop offset="0" stop-color="#fff2c4"/><stop offset=".4" stop-color="#e9b440"/><stop offset="1" stop-color="#8f6413"/></radialGradient></defs>{s}</svg>'''


def linha(dia, semana, aberto, destaque=False):
    classe = "open" if aberto else "closed"
    texto = "Aberto · 07:00 às 13:00" if aberto else "Encerrado"
    return (f'<div class="date-row {classe}{" forte" if destaque else ""}"><div class="date-when"><div class="day">{dia}</div>'
            f'<div class="weekday">{semana}</div></div><div class="date-what"><div class="label">{texto}</div></div></div>')


css = """<style>
  .grinalda{ display:block; width:100%; height:17.5mm; flex:none; }
  .head{ padding-top:0; margin-top:-7.5mm; position:relative; }
  .head img{ height:16mm; }
  .kicker{ margin-top:1mm; }
  h1{ font-size:45pt; margin:1mm 0 0; }
  .rule{ margin-top:2mm; }
  .body{ padding-top:3mm; }
  .dates{ gap:1.5mm; }
  .date-when{ flex-basis:68mm; padding:1.2mm 5mm; }
  .date-when .day{ font-size:21pt; }
  .date-when .weekday{ margin-top:.2mm; }
  .date-what{ padding:1.2mm 6mm; }
  .date-what .label{ font-size:17pt; margin:0; }
  .date-row.forte{ background:var(--green); border-color:var(--green); }
  .date-row.forte .day, .date-row.forte .weekday, .date-row.forte .date-what .label{ color:#fff; }
  .date-row.ano{ margin-top:2mm; }
  .resto{ text-align:center; font-size:11.5pt; margin-top:2.5mm; color:#333; }
  .cta{ margin-top:3mm; padding:3.5mm 4mm; display:flex; align-items:center; gap:3mm; }
  .cta figure{ flex:0 0 38mm; }
  .cta figure div{ height:28mm; border:.6mm solid var(--gold-soft); border-radius:2mm; background-repeat:no-repeat; }
  .cta figcaption{ white-space:nowrap; font-size:8pt; line-height:1.3; margin-top:1.2mm; color:#ececec; }
  .cta figcaption b{ display:block; font-size:10.5pt; color:var(--gold-soft); }
  .cta .meio{ flex:1; min-width:0; }
  .cta .cta-title{ font-size:24pt; line-height:1; margin-bottom:.5mm; }
  .cta p{ font-size:10pt; white-space:nowrap; }
  .cta .phone{ font-size:25pt; margin-top:1.5mm; }
  .cta .phone-note{ font-size:7pt; white-space:nowrap; }
  .outro{ margin:3mm 0; font-family:'Bebas Neue',sans-serif; font-size:19pt; letter-spacing:.8px; color:var(--red); line-height:1; }
  .foot-grid{ padding-top:3.5mm; padding-bottom:3.5mm; }
</style>
</head>"""

linhas = "".join([
    linha("24 de dezembro", "Quinta-feira", True, True),
    linha("25 de dezembro", "Sexta-feira", False),
    linha("26 de dezembro", "Sábado", True),
    linha("31 de dezembro", "Quinta-feira", True, True).replace("forte", "forte ano"),
    linha("1 de janeiro", "Sexta-feira", False),
    linha("2 de janeiro", "Sábado", True),
])

html = head.replace("</head>", css) + f"""<body>
<div class="page">
  {grinalda()}
  <div class="head">
    {logo}
    <div class="kicker">Horário das festas</div>
    <h1>Abertos a 24 e 31 de dezembro</h1>
    <div class="rule"></div>
  </div>
  <div class="body">
    <div class="dates">{linhas}</div>
    <p class="resto">Nos restantes dias, horário normal: <strong>terça a sábado, das 07:00 às 13:00</strong>.</p>
    <div class="cta">
      <figure><div style="background-image:url({foto('foto-cabrito.jpg')});background-size:auto 140%;background-position:38% 40%"></div>
        <figcaption><b>Cabrito</b>Inteiro ou metades</figcaption></figure>
      <div class="meio">
        <div class="cta-title">Cabrito e borrego</div>
        <p>Por encomenda, para o Natal e o Ano Novo<br>Natal: até <strong>terça, 22 de dezembro</strong><br>Ano Novo: até <strong>terça, 29 de dezembro</strong></p>
        <div class="phone">939 372 440</div>
        <div class="phone-note">Telefone e WhatsApp · chamada para rede móvel nacional</div>
      </div>
      <figure><div style="background-image:url({foto('foto-borrego.jpg')});background-size:118%;background-position:50% 50%"></div>
        <figcaption><b>Borrego</b>Inteiro, metades ou quartos</figcaption></figure>
    </div>
    <p class="outro">Boas Festas a todos os nossos clientes!</p>
  </div>
{footer}
</div>
</body>
</html>
"""
(DOCS / "aviso-natal-2026.html").write_text(html, encoding="utf-8")
print("aviso-natal-2026.html")
