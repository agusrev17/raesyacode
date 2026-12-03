import { CheckCircle2, Copy, Loader2, Play, RefreshCw, Smartphone } from 'lucide-react';
import { Button, Card, Notice } from './ui.jsx';
import { toast } from '../lib/toast.js';

export default function ConnectionPanel({ bot, busy, onAction }) {
  const s = bot.state;

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(s.pairingCode.replace(/-/g, ''));
      toast('Kode disalin', 'success');
    } catch {
      toast('Tidak bisa menyalin otomatis, salin manual.', 'error');
    }
  };

  let body;
  if (s.status === 'connected') {
    body = (
      <div className="flex items-start gap-3">
        <CheckCircle2 className="mt-0.5 h-6 w-6 shrink-0 text-emerald-500" />
        <div>
          <p className="font-medium text-slate-900 dark:text-white">WhatsApp tersambung</p>
          <p className="mt-0.5 text-sm text-slate-500 dark:text-slate-400">
            Nomor tertaut: <span className="font-mono">{s.linkedNumber || bot.phone}</span>. Bot sudah bisa menerima dan membalas pesan sesuai aturan di tab Bot Builder.
          </p>
        </div>
      </div>
    );
  } else if (s.status === 'connecting' && s.qr) {
    body = (
      <div className="flex flex-col items-center gap-4 sm:flex-row sm:items-start">
        <img src={s.qr} alt="QR Code WhatsApp" className="h-56 w-56 rounded-xl border border-slate-200 bg-white p-2" />
        <ol className="list-decimal space-y-1.5 pl-5 text-sm text-slate-600 dark:text-slate-300">
          <li>Buka WhatsApp di HP <span className="font-mono">{bot.phone}</span>.</li>
          <li>Ketuk <b>Perangkat tertaut</b> → <b>Tautkan perangkat</b>.</li>
          <li>Scan QR ini dari HP lain, atau screenshot lalu scan lewat galeri jika layar yang sama.</li>
          <li>QR otomatis diperbarui tiap beberapa detik.</li>
        </ol>
      </div>
    );
  } else if (s.status === 'connecting' && s.pairingCode) {
    body = (
      <div className="space-y-3">
        <div className="flex flex-wrap items-center gap-3">
          <span className="rounded-xl bg-brand-50 px-5 py-3 font-mono text-3xl font-semibold tracking-widest text-brand-700 dark:bg-brand-500/10 dark:text-brand-300">{s.pairingCode}</span>
          <Button variant="secondary" size="sm" onClick={copy}><Copy className="h-4 w-4" /> Salin</Button>
        </div>
        <ol className="list-decimal space-y-1.5 pl-5 text-sm text-slate-600 dark:text-slate-300">
          <li>Buka WhatsApp di HP <span className="font-mono">{bot.phone}</span>.</li>
          <li>Ketuk <b>Perangkat tertaut</b> → <b>Tautkan perangkat</b> → <b>Tautkan dengan nomor telepon</b>.</li>
          <li>Masukkan kode di atas. Kode berlaku sebentar; jika kedaluwarsa klik Reconnect.</li>
        </ol>
      </div>
    );
  } else if (s.status === 'connecting') {
    body = (
      <div className="flex items-center gap-3 text-slate-600 dark:text-slate-300">
        <Loader2 className="h-5 w-5 animate-spin text-brand-600" />
        <span className="text-sm">Menyiapkan koneksi ke WhatsApp...</span>
      </div>
    );
  } else if (s.status === 'disconnected') {
    body = (
      <div className="space-y-3">
        <Notice tone="amber">{s.lastError || 'Koneksi terputus.'}</Notice>
        <Button onClick={() => onAction('reconnect')} loading={busy === 'reconnect'}><RefreshCw className="h-4 w-4" /> Reconnect</Button>
      </div>
    );
  } else {
    body = (
      <div className="space-y-3">
        <p className="text-sm text-slate-600 dark:text-slate-300">Bot sedang berhenti. Jalankan untuk menampilkan {bot.method === 'pairing' ? 'pairing code' : 'QR code'} atau menyambung kembali memakai session tersimpan.</p>
        <Button onClick={() => onAction('start')} loading={busy === 'start'}><Play className="h-4 w-4" /> Start</Button>
      </div>
    );
  }

  return (
    <Card className="p-5">
      <h2 className="mb-4 flex items-center gap-2 font-semibold text-slate-900 dark:text-white">
        <Smartphone className="h-5 w-5 text-brand-600" /> Koneksi WhatsApp
        <span className="ml-1 text-xs font-normal text-slate-500">({bot.method === 'pairing' ? 'Pairing Code' : 'QR Code'})</span>
      </h2>
      {body}
    </Card>
  );
}
