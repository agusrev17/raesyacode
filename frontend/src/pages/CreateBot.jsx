import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { KeyRound, QrCode } from 'lucide-react';
import { Button, Card, Field, Input, Notice, PageHeader, Textarea, cx } from '../components/ui.jsx';
import { api } from '../lib/api.js';
import { toast } from '../lib/toast.js';

const METHODS = [
  { id: 'qr', icon: QrCode, title: 'QR Code', text: 'Scan QR dari menu Perangkat tertaut. Paling umum dipakai.' },
  { id: 'pairing', icon: KeyRound, title: 'Pairing Code', text: 'Masukkan kode 8 karakter. Cocok jika bot dan HP ada di perangkat yang sama.' },
];

export default function CreateBot() {
  const nav = useNavigate();
  const [f, setF] = useState({ name: '', phone: '', description: '', method: 'qr' });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const set = (k, v) => setF((x) => ({ ...x, [k]: v }));

  const submit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const bot = await api.post('/api/bots', f);
      toast('Bot dibuat. Menyiapkan koneksi...', 'success');
      nav(`/bots/${bot.id}`);
    } catch (err) {
      setError(err.message);
      setLoading(false);
    }
  };

  return (
    <div className="mx-auto max-w-2xl">
      <PageHeader title="Create New Bot" subtitle="Satu bot = satu nomor WhatsApp dengan session sendiri." />
      <form onSubmit={submit}>
        <Card className="space-y-5 p-5 sm:p-6">
          <Field label="Nama bot"><Input value={f.name} onChange={(e) => set('name', e.target.value)} placeholder="Bot Toko Saya" maxLength={60} required /></Field>
          <Field label="Nomor WhatsApp" hint="Pakai kode negara tanpa + atau 0 di depan. Contoh Indonesia: 6281234567890">
            <Input value={f.phone} onChange={(e) => set('phone', e.target.value)} placeholder="6281234567890" inputMode="tel" required />
          </Field>
          <Field label="Deskripsi (opsional)"><Textarea value={f.description} onChange={(e) => set('description', e.target.value)} placeholder="Untuk apa bot ini dipakai?" maxLength={300} rows={2} /></Field>

          <div>
            <p className="mb-2 text-sm font-medium text-slate-700 dark:text-slate-200">Metode koneksi</p>
            <div className="grid gap-3 sm:grid-cols-2">
              {METHODS.map((m) => (
                <button
                  type="button"
                  key={m.id}
                  onClick={() => set('method', m.id)}
                  aria-pressed={f.method === m.id}
                  className={cx('rounded-xl border p-4 text-left transition-colors', f.method === m.id ? 'border-brand-600 bg-brand-50 dark:border-brand-500 dark:bg-brand-500/10' : 'border-slate-200 hover:bg-slate-50 dark:border-slate-700 dark:hover:bg-slate-800')}
                >
                  <m.icon className="mb-2 h-5 w-5 text-brand-600 dark:text-brand-300" />
                  <p className="font-medium text-slate-900 dark:text-white">{m.title}</p>
                  <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">{m.text}</p>
                </button>
              ))}
            </div>
          </div>

          <Notice tone="amber">Bot ini memakai Baileys (library tidak resmi). WhatsApp bisa membatasi atau memblokir nomor yang dipakai otomatisasi, terutama untuk spam. Gunakan nomor yang tidak Anda andalkan untuk hal penting.</Notice>
          {error && <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700 dark:border-red-500/30 dark:bg-red-500/10 dark:text-red-300">{error}</div>}
          <Button type="submit" loading={loading} className="w-full sm:w-auto">Create Bot</Button>
        </Card>
      </form>
    </div>
  );
}
