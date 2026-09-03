#!/usr/bin/env python3
"""
Gera os dois avisos A4 de Setembro de 2026 a partir do aviso de férias de Agosto,
que já traz fontes (subset PT), logótipo e QR embebidos e as margens de impressão
certas (ver reference_print_pdf_entregaveis). Reaproveita-se o <head> e o rodapé
tal como estão; só o corpo muda.

  python3 docs/build-avisos-setembro-2026.py
  # depois, PDF por ficheiro (o --virtual-time-budget é obrigatório):
  chrome --headless=new --disable-gpu --no-sandbox --no-pdf-header-footer \
    --hide-scrollbars --virtual-time-budget=6000 \
    --print-to-pdf=docs/aviso-X.pdf file://$PWD/docs/aviso-X.html
"""
import re
from pathlib import Path

DOCS = Path(__file__).resolve().parent
TEMPLATE = DOCS / "aviso-ferias-agosto-2026.html"
src = TEMPLATE.read_text(encoding="utf-8")

head = src[: src.index("<body>")]
logo_tag = re.search(r'<img src="data:image/[^"]+" alt="Talho Os Plácidos">', src).group(0)
footer = src[src.index("<footer>") : src.index("</footer>") + len("</footer>")]


def row(cls, day, weekday, label, note):
    cls = f' class="date-row {cls}"' if cls else ' class="date-row"'
    return f"""      <div{cls}>
        <div class="date-when">
          <div class="day">{day}</div>
          <div class="weekday">{weekday}</div>
        </div>
        <div class="date-what">
          <div class="label">{label}</div>
          <div class="note">{note}</div>
        </div>
      </div>"""


def build(*, title, kicker, h1, h1_sub, intro, rows, cta_title, cta_text, outro, credit, out):
    body = f"""<body>
<div class="page">
  <div class="topbar"></div>
  <div class="topbar-thin"></div>
  <div class="head">
    {logo_tag}
    <div class="kicker">{kicker}</div>
    <h1>{h1}</h1>
    <div class="h1-sub">{h1_sub}</div>
    <div class="rule"></div>
  </div>
  <div class="body">
    <p class="intro">
      {intro}
    </p>
    <div class="dates">
{chr(10).join(rows)}
    </div>
    <div class="cta">
      <div class="cta-title">{cta_title}</div>
      <p>
        {cta_text}
      </p>
      <div class="phone">939 372 440</div>
      <div class="phone-note">Telefone e WhatsApp · chamada para rede móvel nacional</div>
    </div>
    <p class="outro">
      {outro}
    </p>
    <div class="sign">
      <div class="name">Vítor Plácido</div>
      <div class="role">Os Plácidos · Talho e Charcutaria, Lda.</div>
      <div class="tagline">Um Talho do futuro… Com a tradição do passado!</div>
    </div>
  </div>
{footer}
</div>
</body>
</html>
"""
    html = head.replace(
        re.search(r"<title>.*?</title>", head).group(0), f"<title>{title}</title>"
    ) + body
    html = html.replace(
        "Documento informativo · datas confirmadas a 11 de julho de 2026", credit
    )
    (DOCS / out).write_text(html, encoding="utf-8")
    print("✓", out)


# ── Aviso 1 · sábado 5 de setembro fecha ao meio-dia ─────────────────────────
build(
    title="Aviso · Sábado 5 de setembro fechamos ao meio-dia — Talho Os Plácidos",
    kicker="Aviso aos nossos clientes",
    h1="Sábado fechamos ao meio-dia",
    h1_sub="Sábado, 5 de setembro de 2026",
    intro=(
        "No próximo <strong>sábado, dia 5 de setembro</strong>, o <strong>Talho Os Plácidos</strong> "
        "encerra às <strong>12h00</strong>, uma hora antes do habitual. Para que ninguém fique "
        "sem a sua carne para o fim de semana, ficam aqui as datas a ter em conta:"
    ),
    rows=[
        row("open", "5 de setembro", "Sábado",
            "Aberto das 07:00 às 12:00",
            "Encerramos ao meio-dia, uma hora mais cedo do que o habitual. Vem de manhã cedo."),
        row("closed", "6 e 7 de setembro", "Domingo e segunda",
            "Encerrado",
            "Descanso semanal, como habitualmente."),
        row("open", "8 de setembro", "Terça-feira",
            "Horário normal",
            "De volta ao balcão das 07:00 às 13:00, de terça a sábado."),
    ],
    cta_title="Precisas de carne para o fim de semana?",
    cta_text=(
        "Faz a tua encomenda até <strong>sexta-feira, 4 de setembro</strong>, e levanta no "
        "sábado de manhã, sem pressa e sem fila."
    ),
    outro="Obrigado pela compreensão e pela preferência de sempre.",
    credit="Documento informativo · aviso de 3 de setembro de 2026",
    out="aviso-sabado-5-setembro-2026.html",
)

# ── Aviso 2 · feriado municipal de 15 de setembro ────────────────────────────
build(
    title="Aviso · Encerrados no feriado de 15 de setembro — Talho Os Plácidos",
    kicker="Aviso aos nossos clientes",
    h1="Encerrados no feriado",
    h1_sub="Terça-feira, 15 de setembro de 2026",
    intro=(
        "Informamos que na <strong>terça-feira, dia 15 de setembro</strong>, feriado municipal de "
        "Setúbal, o <strong>Talho Os Plácidos</strong> está encerrado. Nesse dia o próprio "
        "<strong>Mercado de Brejos de Azeitão está fechado</strong>. Ficam aqui as datas a ter em conta:"
    ),
    rows=[
        row("open", "12 de setembro", "Sábado",
            "Último dia antes do feriado",
            "Aberto no horário normal, das 07:00 às 13:00. Aproveita para levar a carne para a semana."),
        row("closed", "13 a 15 de setembro", "Domingo a terça",
            "Encerrado",
            "Domingo e segunda, descanso semanal. Terça, feriado municipal: o mercado está fechado."),
        row("open", "16 de setembro", "Quarta-feira",
            "Reabertura",
            "De volta ao balcão no horário normal, das 07:00 às 13:00."),
    ],
    cta_title="Vais precisar de carne nesses dias?",
    cta_text=(
        "Faz a tua encomenda até <strong>sábado, 12 de setembro</strong>, ou deixa-a já marcada "
        "para <strong>quarta-feira, dia 16</strong>."
    ),
    outro="Obrigado pela compreensão e pela preferência de sempre.<br>Bom feriado para todos!",
    credit="Documento informativo · aviso de 3 de setembro de 2026",
    out="aviso-feriado-15-setembro-2026.html",
)
