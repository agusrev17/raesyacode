# RaesyaCode

**Your WhatsApp Bot, Without Coding.**

RaesyaCode adalah platform open-source untuk membuat, mengelola, dan menjalankan WhatsApp Bot dari browser — tanpa menulis kode. Berjalan lokal di **Android (Termux)**, Windows, dan Linux. Tanpa APK, tanpa hosting, tanpa layanan berbayar.

> Dikembangkan oleh RaesyaStudio · Lisensi MIT

## Fitur

- **Dashboard**: total bot, aktif/offline, total pesan, aktivitas terbaru, status koneksi tiap bot.
- **Create Bot**: nama, nomor, metode **QR Code** atau **Pairing Code**. Setiap bot punya instance dan folder session sendiri; session tersimpan sehingga tidak perlu pairing ulang setelah restart.
- **Bot Builder (no-code)**: Auto Reply, Keyword Reply, Welcome Message, Menu Interaktif (balas angka), Custom Command (`!perintah {args}`), jam operasional + pesan di luar jam, blocklist, pengaturan grup. Perubahan langsung aktif tanpa restart.
- **Kode Kustom per bot**: tulis atau upload file `.js` sebagai fungsi bot, dijalankan di proses terpisah dengan batas waktu dan akses file terbatas. Lihat [docs/CUSTOM-CODE.md](docs/CUSTOM-CODE.md).
- **Upload Bot**: upload ZIP source bot sendiri → validasi & ekstraksi aman → deteksi package.json → cek dependency → atur environment variable → Install / Start / Stop / Restart dengan terminal realtime.
- **Manajemen bot**: Start, Stop, Restart, Reconnect, Delete, uptime, pesan masuk/keluar.
- **Monitor**: log realtime (Socket.IO) untuk semua bot dan project.
- **Settings**: tema (terang/gelap/sistem), info session & database, port, backup & restore.

## Instalasi cepat

Butuh **Node.js 22.13+** dan **git**.

```bash
git clone https://github.com/agusrev17/raesyacode.git
cd raesyacode
npm install
npm run setup
npm start
```

Buka **http://localhost:3000**. Panduan lengkap: [Termux](docs/INSTALL-TERMUX.md) · [Windows](docs/INSTALL-WINDOWS.md) · [Linux](docs/INSTALL-LINUX.md).

## Struktur project

```
raesyacode/
├── frontend/          React + Vite + Tailwind (dibuild ke frontend/dist)
├── backend/
│   ├── routes/        endpoint REST (bots, external, system)
│   ├── services/      aturan, upload bot, backup
│   ├── whatsapp/      koneksi Baileys per bot + mesin aturan
│   ├── bot-manager/   siklus hidup banyak bot + pengaturan bot
│   ├── middleware/    keamanan akses lokal, upload
│   ├── database/      SQLite (node:sqlite bawaan Node)
│   └── utils/
├── templates/         contoh project untuk Upload Bot
├── storage/           sessions/ uploads/ logs/ + database (tidak masuk Git)
├── scripts/           setup, run (supervisor), dev
└── test/              unit test (npm test)
```

Catatan arsitektur: SQLite memakai modul bawaan `node:sqlite` (bukan better-sqlite3) supaya instalasi di Termux tidak perlu compile native. Itu sebabnya butuh Node 22.13+.

## Keamanan

- Server hanya menerima koneksi **loopback** (localhost) dan memeriksa header Host/Origin. Akses dari perangkat lain sengaja tidak didukung.
- Setiap bot = satu session terpisah (`storage/sessions/bot-<id>/`); nomor yang sama tidak bisa dibuat dua kali.
- `storage/`, `.env`, dan session ada di `.gitignore`. Jangan pernah commit kredensial WhatsApp.
- Semua input divalidasi di server. ZIP: tolak path berbahaya (zip-slip), lewati symlink, batasi ukuran/jumlah file, file diekstrak tanpa izin eksekusi.
- Environment variable project upload tidak pernah dikirim balik ke browser dan tidak diwariskan dari proses utama.
- Backup berisi kredensial WhatsApp: simpan aman.

### Batasan yang jujur

- **Upload Bot bukan sandbox.** Kode yang diupload berjalan dengan hak akses user OS yang sama dengan RaesyaCode. Perlindungan yang ada hanya mengurangi risiko (validasi, env bersih, `--ignore-scripts` default, proses terpisah, konfirmasi risiko). Jangan jalankan kode yang tidak Anda percaya.
- **Baileys tidak resmi.** WhatsApp bisa membatasi/memblokir nomor yang dipakai otomatisasi. Jangan dipakai untuk spam; pakai nomor yang risikonya bisa Anda terima.
- WhatsApp sering mengubah protokol. Jika koneksi gagal dengan kode 405 atau sejenisnya, jalankan `npm update @whiskeysockets/baileys`.
- Koneksi WhatsApp sungguhan (QR/pairing, kirim-terima pesan) membutuhkan HP dan jaringan nyata, jadi tidak tercakup unit test. Yang dites otomatis: mesin aturan, validasi, database. Lihat bagian Testing.
- Menu bernomor memakai teks biasa (bukan tombol native WhatsApp, yang sudah tidak andal untuk akun non-bisnis).

## Pengembangan & testing

```bash
npm run dev    # backend :3000 (auto-reload) + Vite :5173
npm test       # unit test: mesin aturan, jam operasional, validasi, SQLite
```

Uji manual yang disarankan: buat bot → pairing → kirim "harga" dari nomor lain → cek log; restart server → pastikan bot tersambung tanpa pairing ulang; upload `templates/example-bot` (lihat templates/README.md).

## Troubleshooting

| Masalah | Solusi |
|---|---|
| `node:sqlite` / "Node terlalu lama" | Upgrade ke Node.js 22.13+ |
| `npm install` gagal: `EALLOWGIT` | Sudah ditangani lewat file `.npmrc`. Jika masih muncul: `npm install --allow-git=all` |
| `npm install` gagal di `libsignal` / git | Pasang git (`pkg install git` di Termux) |
| Build frontend gagal di Termux (esbuild) | `pkg install esbuild` lalu `ESBUILD_BINARY_PATH=$(which esbuild) npm run setup` |
| Port dipakai | Ubah `PORT` di `.env` atau di Settings |
| Bot "Disconnected" kode 401 | Perangkat dikeluarkan dari WhatsApp; session dihapus, pairing ulang |
| Kode 440 | Nomor dipakai instance lain; tutup yang lain |
| Kode 405 | `npm update @whiskeysockets/baileys` |

## Dukung developer

RaesyaCode gratis. Jika bermanfaat, dukungan sukarela lewat QRIS tersedia di menu **Dukung Developer** di dalam aplikasi (gambar: `frontend/public/qris.jpg`). Bintang di GitHub dan laporan bug juga sangat membantu.

## Lisensi

MIT © RaesyaStudio
