# Dibaca skrip render lain.
cd "$(dirname "${BASH_SOURCE[0]}")/.."
[ -f .render.env ] && set -a && . ./.render.env && set +a
REMOTION_GL="${REMOTION_GL:-swangle}"
ARG_CHROME=(); [ -n "${CHROME:-}" ] && ARG_CHROME=(--browser-executable="$CHROME")
MAKS_PEKERJA=4   # aturan 15: lebih dari 4 memori habis dan gambar gelap
ada_render_lain() { pgrep -f "remotion (render|still)" >/dev/null 2>&1; }
