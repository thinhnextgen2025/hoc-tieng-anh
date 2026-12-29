#!/bin/bash
# Chạy game + cổng web. Dùng: chay.sh <thư mục pokiwar đã giải nén>. Mật khẩu nằm trong file mat-khau.txt
cd "$(dirname "$0")"; G="$(realpath "$1")"; H="$PWD"
exec 9>"$H/chay.lock"; flock -n 9 || exit 0
export WEB_PASSWORD="$(cat mat-khau.txt)" PROJECT="$G/Pokiverse_Project" WEB_PORT=8090 API_PORT=8080
(cd "$G/Pokiverse_Server"; while :; do env -u WEB_PASSWORD HOST=127.0.0.1 PORT=8080 CLIENT_PROJECT_PATH="$PROJECT" npx tsx src/index.ts >> "$H/game.log" 2>&1; sleep 3; done) &
while :; do node serve.mjs >> web.log 2>&1; sleep 3; done
