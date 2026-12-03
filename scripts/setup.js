// npm run setup — menyiapkan folder, .env, lalu install & build frontend.
const fs = require('fs');
const path = require('path');
const { execSync } = require('child_process');

const root = path.join(__dirname, '..');
const [major, minor] = process.versions.node.split('.').map(Number);
if (major < 22 || (major === 22 && minor < 13)) {
  console.error(`\n✖ Node.js ${process.versions.node} terlalu lama. RaesyaCode butuh Node.js 22.13 atau lebih baru.`);
  console.error('  Termux: pkg install nodejs-lts   |   PC: https://nodejs.org\n');
  process.exit(1);
}

for (const d of ['storage/sessions', 'storage/uploads', 'storage/logs']) {
  fs.mkdirSync(path.join(root, d), { recursive: true });
}
const env = path.join(root, '.env');
if (!fs.existsSync(env)) {
  fs.copyFileSync(path.join(root, '.env.example'), env);
  console.log('✔ File .env dibuat dari .env.example');
}

const run = (cmd, cwd) => execSync(cmd, { cwd, stdio: 'inherit' });
try {
  console.log('\n▶ Install dependency frontend (bisa beberapa menit di HP)...');
  run('npm install --no-audit --no-fund', path.join(root, 'frontend'));
  console.log('\n▶ Build tampilan dashboard...');
  run('npm run build', path.join(root, 'frontend'));
} catch (e) {
  console.error('\n✖ Setup gagal. Lihat panduan troubleshooting di README.md / docs/.');
  process.exit(1);
}
console.log('\n✔ Setup selesai. Jalankan: npm start  →  buka http://localhost:3000\n');
