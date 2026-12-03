import { useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { PackageOpen, Upload } from 'lucide-react';
import { Badge, Button, Card, Empty, Field, Input, Notice, PageHeader, Spinner, StatusBadge } from '../components/ui.jsx';
import { api } from '../lib/api.js';
import { useFetch, useSocketEvent } from '../lib/hooks.js';
import { fmtDate } from '../lib/format.js';
import { toast } from '../lib/toast.js';

export default function ExternalBots() {
  const nav = useNavigate();
  const { data, loading, reload } = useFetch('/api/external');
  const [name, setName] = useState('');
  const [file, setFile] = useState(null);
  const [uploading, setUploading] = useState(false);
  const input = useRef(null);
  useSocketEvent('ext:state', reload);

  const upload = async (e) => {
    e.preventDefault();
    if (!file) return toast('Pilih file ZIP dulu.', 'error');
    const fd = new FormData();
    fd.append('name', name || file.name.replace(/\.zip$/i, ''));
    fd.append('file', file);
    setUploading(true);
    try {
      const p = await api.upload('/api/external', fd);
      toast('Project berhasil diupload', 'success');
      nav(`/external/${p.id}`);
    } catch (err) {
      toast(err.message, 'error');
      setUploading(false);
    }
  };

  return (
    <>
      <PageHeader title="Upload Bot" subtitle="Sudah punya source code bot WhatsApp? Upload ZIP-nya, lalu jalankan dari sini." />
      <div className="grid gap-6 lg:grid-cols-5">
        <form onSubmit={upload} className="lg:col-span-2">
          <Card className="space-y-4 p-5">
            <Field label="Nama project" hint="Kosongkan untuk memakai nama file."><Input value={name} onChange={(e) => setName(e.target.value)} maxLength={60} placeholder="Bot lama saya" /></Field>
            <button type="button" onClick={() => input.current.click()} className="flex w-full flex-col items-center rounded-xl border-2 border-dashed border-slate-300 px-4 py-8 text-center transition-colors hover:border-brand-500 hover:bg-brand-50/50 dark:border-slate-700 dark:hover:bg-brand-500/5">
              <Upload className="mb-2 h-6 w-6 text-brand-600" />
              <span className="text-sm font-medium text-slate-800 dark:text-slate-100">{file ? file.name : 'Pilih file ZIP project'}</span>
              <span className="mt-1 text-xs text-slate-500">Maksimal 100 MB. package.json harus ada di root.</span>
            </button>
            <input ref={input} type="file" accept=".zip,application/zip" className="hidden" onChange={(e) => setFile(e.target.files[0] || null)} />
            <Notice tone="amber">Kode yang diupload berjalan dengan hak akses yang sama dengan RaesyaCode di perangkat ini. Ini bukan sandbox. Hanya upload kode yang Anda percaya.</Notice>
            <Button type="submit" loading={uploading} className="w-full"><Upload className="h-4 w-4" /> Upload & validasi</Button>
          </Card>
        </form>

        <section className="lg:col-span-3">
          <h2 className="mb-3 font-semibold text-slate-900 dark:text-white">Project Anda</h2>
          {loading ? <Spinner /> : data.length === 0 ? (
            <Card><Empty icon={PackageOpen} title="Belum ada project" text="Project yang Anda upload akan muncul di sini." /></Card>
          ) : (
            <div className="space-y-2.5">
              {data.map((p) => (
                <Link key={p.id} to={`/external/${p.id}`} className="block">
                  <Card className="flex items-center gap-4 p-4 transition-colors hover:border-brand-300 dark:hover:border-brand-500/50">
                    <div className="rounded-xl bg-brand-50 p-2.5 text-brand-600 dark:bg-brand-500/10 dark:text-brand-300"><PackageOpen className="h-5 w-5" /></div>
                    <div className="min-w-0 flex-1">
                      <p className="truncate font-medium text-slate-900 dark:text-white">{p.name}</p>
                      <p className="text-xs text-slate-500">Diupload {fmtDate(p.created_at)}</p>
                    </div>
                    {!p.acknowledged && <Badge tone="amber">Belum pernah dijalankan</Badge>}
                    <StatusBadge status={p.state.status} />
                  </Card>
                </Link>
              ))}
            </div>
          )}
        </section>
      </div>
    </>
  );
}
