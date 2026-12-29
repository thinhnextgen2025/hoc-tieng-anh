#!/bin/bash
# Cài game web Pokiwar (không cần sudo, cần ~5 GB trống). Chạy trong thư mục này.
set -euo pipefail; cd "$(dirname "$0")"; mkdir -p cong-cu goc
[ "$(df --output=avail -BG . | tail -1 | tr -dc 0-9)" -ge 8 ] || { echo "can it nhat 8 GB trong"; exit 1; }
[ -d node_modules/sharp ] || npm i --no-fund --no-audit
# bsdtar: dùng bản có sẵn, hoặc giải gói .deb vào thư mục riêng
TAR=$(command -v bsdtar || true)
if [ -z "$TAR" ]; then [ -x cong-cu/deb/usr/bin/bsdtar ] || (cd cong-cu && apt-get download libarchive-tools && dpkg -x libarchive-tools_*.deb deb); TAR=$PWD/cong-cu/deb/usr/bin/bsdtar; fi
"$TAR" --version
V=4.7.2-stable; U=https://github.com/godotengine/godot/releases/download/$V
[ -x cong-cu/Godot_v${V}_linux.x86_64 ] || { curl -fsSL -o cong-cu/g.zip $U/Godot_v${V}_linux.x86_64.zip; python3 -m zipfile -e cong-cu/g.zip cong-cu; rm cong-cu/g.zip; chmod +x cong-cu/Godot_v${V}_linux.x86_64; }
[ -f cong-cu/web/godot.wasm ] || python3 lay-mau-web.py $U/Godot_v${V}_export_templates.tpz cong-cu/web
if [ ! -f goc/.xong ]; then
  [ -s gofile.cfg ] || node lay-rar.cjs
  curl -fsSL -K gofile.cfg | "$TAR" -xf - -C goc -X bo-qua.txt; touch goc/.xong; rm -f gofile.cfg
fi
[ -d goc/pokiwar/Pokiverse_Server/node_modules ] || (cd goc/pokiwar/Pokiverse_Server && npm ci --ignore-scripts && npm rebuild esbuild)
node build.mjs goc/pokiwar/Pokiverse_Project cong-cu/Godot_v${V}_linux.x86_64 cong-cu/web
[ -s mat-khau.txt ] || (umask 077; node -e 'console.log(require("crypto").randomInt(1e7,1e8))' > mat-khau.txt)
echo "XONG. Chay: ./chay.sh goc/pokiwar"
