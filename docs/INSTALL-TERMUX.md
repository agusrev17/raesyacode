# Instalasi di Android (Termux)

Pasang Termux dari **F-Droid** (versi Play Store sudah usang).

```bash
pkg update && pkg upgrade -y
pkg install nodejs-lts git -y
node -v        # harus v22.13 atau lebih baru
```

Jika `node -v` di bawah 22.13, jalankan `pkg install nodejs` (versi terbaru) lalu cek lagi.

```bash
git clone https://github.com/agusrev17/raesyacode.git
cd raesyacode
npm install
npm run setup     # install & build dashboard, bisa 3-10 menit di HP
npm start
```

Buka browser HP ke **http://localhost:3000**.

## Tips

- Agar tidak dimatikan Android saat layar mati: `termux-wake-lock` (atau tombol Acquire wakelock di notifikasi Termux), dan matikan optimasi baterai untuk Termux.
- Jalankan di latar belakang dengan sesi tmux: `pkg install tmux`, lalu `tmux new -s raesya` → `npm start` → `Ctrl+B` lalu `D`.
- RAM kecil dan build gagal/kehabisan memori: build di PC (`npm run setup`), lalu salin folder `frontend/dist` ke HP.
- Error esbuild: `pkg install esbuild` lalu `ESBUILD_BINARY_PATH=$(which esbuild) npm run setup`.
- Update: `git pull && npm install && npm run setup`.
