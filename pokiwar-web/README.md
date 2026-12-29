# Pokiwar Offline chạy trên web (dùng riêng)
Chỉ chứa script; không chứa game. Game tải từ link của tác giả repo `zujizoka-byte/pokiwar-offline`.
1. `./cai.sh` rút phần cần dùng (~4 GB) và dựng bản web.
2. `./chay.sh goc/pokiwar` chạy máy chủ game (8080) và cổng web khoá mật khẩu (8090), chỉ nghe nội bộ.
3. Đưa cổng 8090 ra HTTPS bằng Caddy hoặc cloudflared. Mật khẩu ở `mat-khau.txt`.
