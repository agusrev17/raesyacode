// Supervisor kecil: menjalankan backend dan menyalakannya ulang kalau diminta dari dashboard (exit code 75).
const { spawn } = require('child_process');
const fs = require('fs');
const path = require('path');

const root = path.join(__dirname, '..');
const [major, minor] = process.versions.node.split('.').map(Number);
if (major < 22 || (major === 22 && minor < 13)) {
  console.error(`✖ Node.js ${process.versions.node} terlalu lama. Butuh Node.js 22.13+.`);
  process.exit(1);
}
if (!fs.existsSync(path.join(root, 'node_modules'))) {
  console.error('✖ Dependency belum terpasang. Jalankan: npm install && npm run setup');
  process.exit(1);
}
if (!fs.existsSync(path.join(root, 'frontend', 'dist', 'index.html'))) {
  console.error('✖ Dashboard belum di-build. Jalankan: npm run setup');
  process.exit(1);
}

let child = null;
let quitting = false;

function start() {
  child = spawn(process.execPath, ['--no-warnings', path.join(root, 'backend', 'server.js')], {
    cwd: root,
    stdio: 'inherit',
    env: { ...process.env, RAESYA_SUPERVISED: '1' },
  });
  child.on('exit', (code) => {
    if (!quitting && code === 75) {
      console.log('[RaesyaCode] Menyalakan ulang server...');
      setTimeout(start, 400);
    } else {
      process.exit(code ?? 0);
    }
  });
}

for (const sig of ['SIGINT', 'SIGTERM']) {
  process.on(sig, () => {
    quitting = true;
    if (child) child.kill(sig);
    else process.exit(0);
  });
}
start();
