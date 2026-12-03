// Mode pengembangan: backend (port 3000) + Vite dev server (port 5173, proxy ke backend).
const { spawn } = require('child_process');
const path = require('path');
const root = path.join(__dirname, '..');
const npm = process.platform === 'win32' ? 'npm.cmd' : 'npm';
const opts = { stdio: 'inherit', shell: process.platform === 'win32' };

const be = spawn(process.execPath, ['--no-warnings', '--watch', path.join(root, 'backend', 'server.js')], { ...opts, shell: false, cwd: root });
const fe = spawn(npm, ['run', 'dev'], { ...opts, cwd: path.join(root, 'frontend') });
const stop = () => { be.kill(); fe.kill(); process.exit(0); };
process.on('SIGINT', stop);
process.on('SIGTERM', stop);
