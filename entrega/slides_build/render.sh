#!/usr/bin/env bash
# Renderiza o deck em PNG (QA visual). Uso: bash render.sh [pasta_saida]
set -e
# só para a prévia: se existir, usa um substituto arredondado no lugar da Arial Rounded MT Bold
QA=/tmp/claude-0/-home-user-IAE/b1b0f0eb-d4b7-510e-b127-3ef2b244eb23/scratchpad/qafonts/fonts.conf
[ -f "$QA" ] && export FONTCONFIG_FILE="$QA"
SK=/root/.claude/skills/synced/06a766d9-7de5-41c6-950d-04a879319d85_69ff10c5-dd51-49e5-a080-89b932179f12/pptx
OUTD=${1:-/tmp/claude-0/-home-user-IAE/b1b0f0eb-d4b7-510e-b127-3ef2b244eb23/scratchpad/render}
mkdir -p "$OUTD"; rm -f "$OUTD"/*.jpg "$OUTD"/*.pdf
cp /home/user/IAE/entrega/AgentLab-Apresentacao-AP1.pptx "$OUTD/deck.pptx"
(cd "$OUTD" && timeout 300 python3 $SK/scripts/office/soffice.py --headless --convert-to pdf deck.pptx >/dev/null 2>&1)
pdftoppm -jpeg -r 80 "$OUTD/deck.pdf" "$OUTD/s"
ls "$OUTD"/s-*.jpg | wc -l
