#!/usr/bin/env bash
# Gera imagens de encerramento Abril/Maio 2026 para Talho Os Plácidos
set -euo pipefail

cd "$(dirname "$0")"
MM=".."

FONT_BOLD="/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf"
FONT_REG="/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf"
FONT_IT="/usr/share/fonts/truetype/liberation/LiberationSans-Italic.ttf"

GOLD="#FFC857"
WHITE="#ffffff"
OFFWHITE="#e8e8e8"
GRAY="#c8d0d8"
TAGLINE="Um Talho do Futuro... Com a tradição do passado!"

echo "[1/3] Backgrounds..."
convert "$MM/Base_wide.jpg" -resize 1080x -gravity north -crop 1080x1080+0+0 +repage _bg_feed.jpg
convert "$MM/Base_wide.jpg" -resize x1920 -gravity center -crop 1080x1920+0+0 +repage _bg_story.jpg

# A4 landscape @ 300dpi = 3508x2480
# Abordagem: cortar apenas a faixa de carne superior e inferior da "Imagem com Logo.png",
# compor num fundo de ardósia escura. Assim eliminamos o logo central por completo.

# Extrair faixa superior (y=0..1400 do original 8080x6203) e redimensionar para 3508 wide
convert "$MM/Imagem com Logo.png" -crop 8080x1400+0+0 +repage -resize 3508x _bg_a4_top.jpg
# Extrair faixa inferior (y=4803..6203 do original) e redimensionar
convert "$MM/Imagem com Logo.png" -crop 8080x1400+0+4803 +repage -resize 3508x _bg_a4_bot.jpg

# Fundo slate com textura subtil
convert -size 3508x2480 xc:"#1a1a1a" -attenuate 0.25 +noise Gaussian -blur 0x0.8 _bg_a4_slate.jpg

# Compor: slate em baixo, faixa superior no topo (com feather bottom), faixa inferior em baixo (com feather top)
# Adicionar gradiente de fade nas faixas para blend suave com o slate
convert _bg_a4_top.jpg \
  \( +clone -alpha set -background none -channel A \
     -sparse-color Barycentric "0,0 white 0,%[fx:h-1] black" +channel \
  \) -compose CopyOpacity -composite _bg_a4_top_fade.png

convert _bg_a4_bot.jpg \
  \( +clone -alpha set -background none -channel A \
     -sparse-color Barycentric "0,0 black 0,%[fx:h-1] white" +channel \
  \) -compose CopyOpacity -composite _bg_a4_bot_fade.png

# Compor no slate
convert _bg_a4_slate.jpg \
  _bg_a4_top_fade.png -gravity north -composite \
  _bg_a4_bot_fade.png -gravity south -composite \
  _bg_a4_framed.jpg

# Logo (versão Black.png = tinta branca sobre preto). Tornar fundo preto transparente.
convert "$MM/Talho-OsPlácidos-Black.png" -fuzz 10% -transparent "#000000" \
  -resize 550x _logo_white_transp.png
convert _bg_a4_framed.jpg \
  _logo_white_transp.png -gravity northwest -geometry +160+680 -composite \
  _bg_a4.jpg

echo "[2/3] IG Feed (1080x1080)..."

# --- FEED v1 (3 datas) ---
convert _bg_feed.jpg \
  -font "$FONT_IT"   -fill "$OFFWHITE" -pointsize 18 -gravity north -annotate +0+285 "$TAGLINE" \
  -font "$FONT_BOLD" -fill "$GOLD" -pointsize 34 -annotate +0+320 "INFORMAÇÃO AOS CLIENTES" \
  -font "$FONT_REG"  -fill "$WHITE" -pointsize 20 -annotate +0+395 "Estaremos encerrados nos seguintes dias:" \
  -font "$FONT_BOLD" -fill "$GOLD" -pointsize 30 -annotate +0+470 "Sábado, 25 de abril" \
  -font "$FONT_REG"  -fill "$OFFWHITE" -pointsize 16 -annotate +0+515 "Encerramento do Mercado Municipal (Dia da Liberdade)" \
  -font "$FONT_BOLD" -fill "$GOLD" -pointsize 30 -annotate +0+580 "Sexta, 1 de maio" \
  -font "$FONT_REG"  -fill "$OFFWHITE" -pointsize 16 -annotate +0+625 "Encerramento do Mercado Municipal (Dia do Trabalhador)" \
  -font "$FONT_BOLD" -fill "$GOLD" -pointsize 30 -annotate +0+690 "Sábado, 2 de maio" \
  -font "$FONT_REG"  -fill "$OFFWHITE" -pointsize 16 -annotate +0+735 "Encerramento do Talho Os Plácidos (Dia de descanso)" \
  -font "$FONT_IT"   -fill "$GRAY"  -pointsize 21 -gravity south \
    -annotate +0+95 "Obrigado pela compreensão." \
    -annotate +0+65 "Contamos consigo no regresso!" \
  ig-feed_v1_3datas.jpg

# --- FEED v2 (2 datas) ---
convert _bg_feed.jpg \
  -font "$FONT_IT"   -fill "$OFFWHITE" -pointsize 18 -gravity north -annotate +0+325 "$TAGLINE" \
  -font "$FONT_BOLD" -fill "$GOLD" -pointsize 34 -annotate +0+360 "INFORMAÇÃO AOS CLIENTES" \
  -font "$FONT_REG"  -fill "$WHITE" -pointsize 20 -annotate +0+435 "Estaremos encerrados nos seguintes dias:" \
  -font "$FONT_BOLD" -fill "$GOLD" -pointsize 30 -annotate +0+520 "Sexta, 1 de maio" \
  -font "$FONT_REG"  -fill "$OFFWHITE" -pointsize 16 -annotate +0+565 "Encerramento do Mercado Municipal (Dia do Trabalhador)" \
  -font "$FONT_BOLD" -fill "$GOLD" -pointsize 30 -annotate +0+635 "Sábado, 2 de maio" \
  -font "$FONT_REG"  -fill "$OFFWHITE" -pointsize 16 -annotate +0+680 "Encerramento do Talho Os Plácidos (Dia de descanso)" \
  -font "$FONT_IT"   -fill "$GRAY"  -pointsize 21 -gravity south \
    -annotate +0+95 "Obrigado pela compreensão." \
    -annotate +0+65 "Contamos consigo no regresso!" \
  ig-feed_v2_2datas.jpg

echo "[3/3] IG Story (1080x1920) + A4 PDF..."

# --- STORY v1 (3 datas) ---
convert _bg_story.jpg \
  -font "$FONT_IT"   -fill "$OFFWHITE" -pointsize 26 -gravity north -annotate +0+430 "$TAGLINE" \
  -font "$FONT_BOLD" -fill "$GOLD" -pointsize 46 -annotate +0+480 "INFORMAÇÃO AOS CLIENTES" \
  -font "$FONT_REG"  -fill "$WHITE" -pointsize 28 -annotate +0+580 "Estaremos encerrados nos seguintes dias:" \
  -font "$FONT_BOLD" -fill "$GOLD" -pointsize 40 -annotate +0+720 "Sábado, 25 de abril" \
  -font "$FONT_REG"  -fill "$OFFWHITE" -pointsize 22 -annotate +0+785 "Encerramento do Mercado Municipal (Dia da Liberdade)" \
  -font "$FONT_BOLD" -fill "$GOLD" -pointsize 40 -annotate +0+900 "Sexta, 1 de maio" \
  -font "$FONT_REG"  -fill "$OFFWHITE" -pointsize 22 -annotate +0+965 "Encerramento do Mercado Municipal (Dia do Trabalhador)" \
  -font "$FONT_BOLD" -fill "$GOLD" -pointsize 40 -annotate +0+1080 "Sábado, 2 de maio" \
  -font "$FONT_REG"  -fill "$OFFWHITE" -pointsize 22 -annotate +0+1145 "Encerramento do Talho Os Plácidos (Dia de descanso)" \
  -font "$FONT_IT"   -fill "$GRAY"  -pointsize 28 -gravity south \
    -annotate +0+240 "Obrigado pela compreensão." \
    -annotate +0+195 "Contamos consigo no regresso!" \
  ig-story_v1_3datas.jpg

# --- STORY v2 (2 datas) ---
convert _bg_story.jpg \
  -font "$FONT_IT"   -fill "$OFFWHITE" -pointsize 26 -gravity north -annotate +0+490 "$TAGLINE" \
  -font "$FONT_BOLD" -fill "$GOLD" -pointsize 46 -annotate +0+540 "INFORMAÇÃO AOS CLIENTES" \
  -font "$FONT_REG"  -fill "$WHITE" -pointsize 28 -annotate +0+640 "Estaremos encerrados nos seguintes dias:" \
  -font "$FONT_BOLD" -fill "$GOLD" -pointsize 40 -annotate +0+800 "Sexta, 1 de maio" \
  -font "$FONT_REG"  -fill "$OFFWHITE" -pointsize 22 -annotate +0+865 "Encerramento do Mercado Municipal (Dia do Trabalhador)" \
  -font "$FONT_BOLD" -fill "$GOLD" -pointsize 40 -annotate +0+970 "Sábado, 2 de maio" \
  -font "$FONT_REG"  -fill "$OFFWHITE" -pointsize 22 -annotate +0+1035 "Encerramento do Talho Os Plácidos (Dia de descanso)" \
  -font "$FONT_IT"   -fill "$GRAY"  -pointsize 28 -gravity south \
    -annotate +0+240 "Obrigado pela compreensão." \
    -annotate +0+195 "Contamos consigo no regresso!" \
  ig-story_v2_2datas.jpg

# --- A4 landscape v1 ---
# Logo ocupa left até ~x=700. Texto à direita do logo.
# Área de texto: x=800..3400, y=700..1850
convert _bg_a4.jpg \
  -font "$FONT_IT" -fill "$OFFWHITE" -pointsize 30 -gravity northwest -annotate +80+1060 "$TAGLINE" \
  -font "$FONT_BOLD" -fill "$GOLD" -pointsize 110 -gravity north -annotate +540+730 "INFORMAÇÃO AOS CLIENTES" \
  -font "$FONT_REG"  -fill "$WHITE" -pointsize 54 -annotate +540+890 "Estaremos encerrados nos seguintes dias:" \
  -font "$FONT_BOLD" -fill "$GOLD" -pointsize 72 -annotate +540+1050 "Sábado, 25 de abril" \
  -font "$FONT_REG"  -fill "$OFFWHITE" -pointsize 40 -annotate +540+1160 "Encerramento do Mercado Municipal (Dia da Liberdade)" \
  -font "$FONT_BOLD" -fill "$GOLD" -pointsize 72 -annotate +540+1280 "Sexta, 1 de maio" \
  -font "$FONT_REG"  -fill "$OFFWHITE" -pointsize 40 -annotate +540+1390 "Encerramento do Mercado Municipal (Dia do Trabalhador)" \
  -font "$FONT_BOLD" -fill "$GOLD" -pointsize 72 -annotate +540+1510 "Sábado, 2 de maio" \
  -font "$FONT_REG"  -fill "$OFFWHITE" -pointsize 40 -annotate +540+1620 "Encerramento do Talho Os Plácidos (Dia de descanso)" \
  -font "$FONT_REG"  -fill "$GRAY"  -pointsize 42 -gravity north \
    -annotate +540+1750 "Obrigado pela compreensão. Contamos consigo no regresso!" \
  _a4_v1.jpg
convert _a4_v1.jpg -density 300 -units PixelsPerInch a4_v1_3datas.pdf

# --- A4 landscape v2 ---
convert _bg_a4.jpg \
  -font "$FONT_IT" -fill "$OFFWHITE" -pointsize 30 -gravity northwest -annotate +80+1060 "$TAGLINE" \
  -font "$FONT_BOLD" -fill "$GOLD" -pointsize 110 -gravity north -annotate +540+800 "INFORMAÇÃO AOS CLIENTES" \
  -font "$FONT_REG"  -fill "$WHITE" -pointsize 54 -annotate +540+960 "Estaremos encerrados nos seguintes dias:" \
  -font "$FONT_BOLD" -fill "$GOLD" -pointsize 72 -annotate +540+1140 "Sexta, 1 de maio" \
  -font "$FONT_REG"  -fill "$OFFWHITE" -pointsize 40 -annotate +540+1250 "Encerramento do Mercado Municipal (Dia do Trabalhador)" \
  -font "$FONT_BOLD" -fill "$GOLD" -pointsize 72 -annotate +540+1390 "Sábado, 2 de maio" \
  -font "$FONT_REG"  -fill "$OFFWHITE" -pointsize 40 -annotate +540+1500 "Encerramento do Talho Os Plácidos (Dia de descanso)" \
  -font "$FONT_REG"  -fill "$GRAY"  -pointsize 42 -gravity north \
    -annotate +540+1680 "Obrigado pela compreensão. Contamos consigo no regresso!" \
  _a4_v2.jpg
convert _a4_v2.jpg -density 300 -units PixelsPerInch a4_v2_2datas.pdf

echo ""
echo "--- Ficheiros finais ---"
ls -lh ig-*.jpg a4_*.pdf 2>/dev/null
