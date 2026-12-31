#!/usr/bin/env bash
# Tahap 0 (sekali per mesin): pasang semua yang dibutuhkan untuk membuat episode bagus-animation.
#   bash alat/pasang_skill.sh            -> ffmpeg, Mesa, pustaka Chromium, Python (numpy, pillow), Node deps
#   bash alat/pasang_skill.sh --whisper  -> tambah faster-whisper (baca waktu tiap kata)
#   bash alat/pasang_skill.sh --global   -> skill juga ditautkan ke ~/.claude/skills (dipakai di luar repo)
# Lalu jalankan: bash remotion3d/alat_render/siap.sh
# Tidak ada yang memakai kredit. Kunci ElevenLabs diisi sendiri di .env (lihat .env.contoh).
set -euo pipefail
cd "$(dirname "$0")/.."
REPO="$(pwd)"
WHISPER=0; GLOBAL=0
for a in "$@"; do case "$a" in --whisper) WHISPER=1;; --global) GLOBAL=1;; esac; done

langkah() { printf '\n== %s ==\n' "$1"; }
SUDO=""; [ "$(id -u)" -ne 0 ] && command -v sudo >/dev/null && SUDO="sudo"

langkah "Paket sistem (ffmpeg, Mesa, pustaka Chromium, font)"
if command -v apt-get >/dev/null; then
  $SUDO apt-get update -qq || true
  PAKET="ffmpeg unzip curl python3 python3-venv python3-pip fonts-dejavu-core libgl1-mesa-dri libegl1 libgles2 mesa-vulkan-drivers libgbm1 libnss3 libatk1.0-0 libatk-bridge2.0-0 libcups2 libdrm2 libxkbcommon0 libxcomposite1 libxdamage1 libxfixes3 libxrandr2 libpango-1.0-0 libcairo2"
  # nama paket suara berbeda antar versi Debian/Ubuntu
  if apt-cache show libasound2t64 >/dev/null 2>&1; then PAKET="$PAKET libasound2t64"; else PAKET="$PAKET libasound2"; fi
  $SUDO apt-get install -y -qq --no-install-recommends $PAKET || echo "PERHATIAN: sebagian paket gagal dipasang, cek pesan di atas"
elif command -v brew >/dev/null; then
  brew install ffmpeg python node || true
else
  echo "Tidak ada apt-get atau brew. Pasang sendiri: ffmpeg, python3, node >= 18, Mesa."
fi
command -v ffmpeg >/dev/null && ffmpeg -version | head -1

langkah "Node.js dan paket Remotion + three.js"
if ! command -v node >/dev/null; then echo "Node.js belum ada. Pasang Node 20+ dulu (https://nodejs.org)."; exit 1; fi
node -v
( cd remotion3d && if [ -f package-lock.json ]; then npm ci --no-audit --no-fund; else npm install --no-audit --no-fund; fi )

langkah "Python untuk alat periksa (.venv)"
python3 -m venv .venv
. .venv/bin/activate
python -m pip install -q --upgrade pip
python -m pip install -q numpy pillow opencv-python-headless
if [ "$WHISPER" = 1 ]; then
  python -m pip install -q faster-whisper
  echo "faster-whisper terpasang. Model diunduh otomatis saat pertama dipakai (butuh internet ke huggingface.co)."
fi
deactivate

langkah "Perintah singkat di alat/bin (eyes, earshot, lihat_dengar, whisper_kata, sinkron, gerak)"
mkdir -p alat/bin
for n in mata_telinga eyes earshot lihat_dengar whisper_kata sinkron gerak takar sudut boleh_kirim; do
  cat > "alat/bin/$n" <<SKRIP
#!/usr/bin/env bash
exec "$REPO/.venv/bin/python" "$REPO/alat/$n.py" "\$@"
SKRIP
  chmod +x "alat/bin/$n"
done
echo "Tambahkan ke PATH kalau mau:  export PATH=\"$REPO/alat/bin:\$PATH\""

if [ "$GLOBAL" = 1 ]; then
  langkah "Tautkan skill ke ~/.claude/skills"
  mkdir -p ~/.claude/skills
  for d in .claude/skills/*/; do ln -sfn "$REPO/$d" ~/.claude/skills/"$(basename "$d")"; done
fi

langkah "Selesai"
echo "Lanjut: bash remotion3d/alat_render/siap.sh"
