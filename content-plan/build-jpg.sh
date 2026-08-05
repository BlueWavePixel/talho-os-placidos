#!/usr/bin/env bash
#
# Gera o pack JPG de um plano de conteúdo a partir das WebPs da galeria.
#
#   ./content-plan/build-jpg.sh 2026-08
#
# Porquê: as WebPs em images/ são a fonte (geradas pela skill client-content-images),
# mas o Instagram/Facebook e o cliente preferem JPG. images-jpg/ e o .zip são
# artefactos derivados, ignorados pelo git, e podem ficar atrás das WebPs se
# o plano for regenerado. Este script põe-nos outra vez em sincronia.
#
# Especificação replicada do pack original (11/07/2026):
#   - mesmas dimensões (1080x1080 posts, 1080x1920 stories/reels)
#   - JPEG quality 90, sem chroma subsampling (1x1,1x1,1x1)
#   - profiles EXIF/ICC/XMP preservados (sem -strip), como vinham da WebP
#
set -euo pipefail

MES="${1:-}"
if [[ -z "$MES" ]]; then
  echo "Uso: $0 <ano-mes>   (ex.: $0 2026-08)" >&2
  exit 1
fi

CP_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
PROJ_DIR="$(dirname "$CP_DIR")"
SLUG="$(basename "$PROJ_DIR")"
DIR="$CP_DIR/$MES"

[[ -d "$DIR/images" ]] || { echo "Não existe $DIR/images" >&2; exit 1; }

MESES=(janeiro fevereiro marco abril maio junho julho agosto setembro outubro novembro dezembro)
ANO="${MES%%-*}"
NUM="${MES##*-}"
NOME_MES="${MESES[$((10#$NUM - 1))]}"
ZIP="$DIR/${SLUG}-${NOME_MES}-${ANO}-jpg.zip"

cd "$DIR"
rm -rf images-jpg
n=0
while IFS= read -r -d '' src; do
  rel="${src#images/}"
  dst="images-jpg/${rel%.webp}.jpg"
  mkdir -p "$(dirname "$dst")"
  convert "$src" -quality 90 -sampling-factor 1x1,1x1,1x1 "$dst"
  n=$((n + 1))
done < <(find images -type f -name '*.webp' -print0 | sort -z)

rm -f "$ZIP"
zip -qr "$ZIP" images-jpg

echo "$n JPG gerados em $DIR/images-jpg"
echo "ZIP: $ZIP ($(du -h "$ZIP" | cut -f1))"
echo
echo "Para publicar a galeria com o pack novo:"
echo "  npx wrangler pages deploy \"$DIR\" --project-name=<projeto> --branch main"
