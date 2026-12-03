/**
 * Pembatasan akses API lokal.
 * - Hanya koneksi dari loopback (127.0.0.1 / ::1) yang diterima.
 * - Header Host harus localhost/127.0.0.1 (menahan DNS-rebinding).
 * - Header Origin (jika ada) harus sama dengan Host (menahan CSRF dari website lain).
 */
const LOOPBACK = new Set(['127.0.0.1', '::1', '::ffff:127.0.0.1']);
const LOCAL_HOSTS = new Set(['localhost', '127.0.0.1', '::1']);

function hostName(hostHeader) {
  return String(hostHeader || '').replace(/:\d+$/, '').replace(/^\[|\]$/g, '').toLowerCase();
}

function isAllowed(req) {
  if (!LOOPBACK.has(req.socket.remoteAddress)) return false;
  if (!LOCAL_HOSTS.has(hostName(req.headers.host))) return false;
  const origin = req.headers.origin;
  if (origin) {
    try { if (new URL(origin).host !== req.headers.host) return false; } catch { return false; }
  }
  return true;
}

function localOnly(req, res, next) {
  if (isAllowed(req)) return next();
  res.status(403).json({ error: 'Akses ditolak. RaesyaCode hanya bisa diakses dari perangkat ini (localhost).' });
}

function securityHeaders(req, res, next) {
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('X-Frame-Options', 'DENY');
  res.setHeader('Referrer-Policy', 'no-referrer');
  res.setHeader(
    'Content-Security-Policy',
    "default-src 'self'; img-src 'self' data:; style-src 'self' 'unsafe-inline'; connect-src 'self' ws: wss:; frame-ancestors 'none'",
  );
  next();
}

module.exports = { localOnly, securityHeaders, isAllowed };
