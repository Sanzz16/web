# SANZ PANEL addon untuk bot vanXone

Panel Next.js sederhana untuk mengontrol satu proses bot milik sendiri melalui PM2.
Fitur: login password, status, start/stop/restart, log terakhir, pengaturan aman terbatas.
Panel ini bukan pengganti penuh Pterodactyl (tidak menyediakan container, file manager, multi-user, atau resource isolation).

## Penempatan
Ekstrak folder `panel` ke direktori utama bot, sejajar dengan `index.js` dan `settings.js`.

## Persyaratan
Node.js 22, npm, PM2, bot sudah dapat dijalankan dari terminal.
Jalankan panel dengan user Linux yang sama dengan PM2 bot.

## Setup
1. Dari root bot:
   `sudo npm install -g pm2`
   `pm2 start index.js --name vanxone`
   `pm2 save`
2. Masuk ke folder panel:
   `cd panel && npm install`
3. Buat `.env.local` dari `.env.example`, lalu ubah password dan secret:
   `cp .env.example .env.local`
   `openssl rand -hex 32` untuk secret.
   Pastikan BOT_DIR menunjuk ke direktori absolut bot dan PM2_BIN sesuai hasil `which pm2`.
4. Build:
   `npm run build`
5. Start:
   `pm2 start npm --name sanz-panel -- start`
   `pm2 save`

Panel mendengarkan port 3000. Buka hostname Boxd yang diarahkan ke port 3000. Jika Boxd meminta port/ingress secara terpisah, atur ingress ke 3000 di dashboard Boxd.

## Keamanan penting
- Jangan commit `.env.local`, `session/`, `node_modules/`, atau `settings.js` berisi kredensial ke GitHub.
- Atur password panel kuat dan jangan bagikan.
- Jangan membuka port API PM2. Panel hanya memanggil PM2 lokal.
- Settings editor hanya mengubah botname, prefix, footer, logChat, uiMode, menuLoading, menuWithAudio.
- Setelah mengubah settings, restart bot dari panel.
- Backup `settings.js` dibuat otomatis sebelum perubahan.
- Akses panel hanya melalui HTTPS Boxd dan password kuat. Untuk penggunaan publik, tambahkan reverse proxy/rate limit dan batasi akses admin.
