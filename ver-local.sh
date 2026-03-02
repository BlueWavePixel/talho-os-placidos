#!/bin/bash
BASE_DIR="$(dirname "$0")"

echo ""
echo "  BlueWavePixel — Servidor Local"
echo "  Talho Os Plácidos"
echo ""
echo "  O que deseja ver?"
echo "  1) Website do cliente  (site/)"
echo "  2) Proposta BlueWavePixel (proposta/)"
echo ""
read -p "  Escolha [1/2]: " choice

case "$choice" in
  2) SITE_DIR="$BASE_DIR/proposta"; PORT=3001 ;;
  *) SITE_DIR="$BASE_DIR/site"; PORT=3000 ;;
esac

echo ""
echo "  A servir: $SITE_DIR"
echo "  http://localhost:$PORT"
echo "  Ctrl+C para parar"
echo ""
if command -v wslview &> /dev/null; then wslview "http://localhost:$PORT" 2>/dev/null & fi
if command -v python3 &> /dev/null; then cd "$SITE_DIR" && python3 -m http.server $PORT
elif command -v npx &> /dev/null; then npx serve "$SITE_DIR" -l $PORT
else echo "Abre diretamente: $SITE_DIR/index.html"; fi
