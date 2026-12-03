# Instalasi di Linux

Pasang Node.js 22.13+ (misalnya lewat https://nodejs.org atau nvm) dan git.

```bash
node -v      # harus v22.13+
git clone https://github.com/agusrev17/raesyacode.git
cd raesyacode
npm install
npm run setup
npm start
```

Buka **http://localhost:3000**. Mendukung x64 dan ARM64 (Raspberry Pi, dll).

Jalan permanen (opsional, systemd user service): buat `~/.config/systemd/user/raesyacode.service` dengan `ExecStart=/usr/bin/npm start` dan `WorkingDirectory=` ke folder project, lalu `systemctl --user enable --now raesyacode`.
