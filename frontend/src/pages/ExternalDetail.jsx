import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { AlertTriangle, CheckCircle2, ChevronLeft, Download, File, Folder, Play, Plus, RotateCw, Save, Square, Trash2 } from 'lucide-react';
import { Badge, Button, Card, ErrorBox, Field, Input, Modal, Notice, PageHeader, Spinner, StatusBadge } from '../components/ui.jsx';
import Terminal from '../components/Terminal.jsx';
import { api } from '../lib/api.js';
import { useFetch, useSocketEvent } from '../lib/hooks.js';
import { fmtBytes } from '../lib/format.js';
import { toast } from '../lib/toast.js';

export default function ExternalDetail() {
  const { id } = useParams();
  const nav = useNavigate();
  const { data: p, error, loading, reload } = useFetch(`/api/external/${id}`, { interval: 8000 });
  const [busy, setBusy] = useState('');
  const [allowScripts, setAllowScripts] = useState(false);
  const [ackOpen, setAckOpen] = useState(false);
  const [ack, setAck] = useState(false);
  const [delOpen, setDelOpen] = useState(false);
  const [vars, setVars] = useState([]);

  useSocketEvent('ext:state', (e) => { if (String(e.id) === String(id)) reload(); });
  useEffect(() => { if (p) setVars(p.env.map((k) => ({ key: k, value: '', saved: true }))); }, [p?.id, p?.env?.join(',')]); // eslint-disable-line

  if (loading) return <Spinner />;
  if (error || !p) return <ErrorBox>{error || 'Project tidak ditemukan'}</ErrorBox>;

  const st = p.state.status;
  const running = st === 'running';
  const installing = st === 'installing';

  const call = async (name, path, body) => {
    setBusy(name);
    try { await api.post(`/api/external/${id}/${path}`, body); await reload(); }
    catch (e) { toast(e.message, 'error'); }
    finally { setBusy(''); }
  };
  const start = () => (p.acknowledged ? call('start', 'start', {}) : setAckOpen(true));
  const confirmStart = async () => { setAckOpen(false); await call('start', 'start', { ack: true }); };

  const saveEnv = async () => {
    setBusy('env');
    try {
      await api.put(`/api/external/${id}/env`, { vars: vars.filter((v) => v.key.trim()).map((v) => ({ key: v.key.trim(), value: v.value })) });
      toast('Environment variable disimpan. Restart project agar berlaku.', 'success');
      await reload();
    } catch (e) { toast(e.message, 'error'); } finally { setBusy(''); }
  };
  const setVar = (i, k, v) => setVars((l) => l.map((x, idx) => (idx === i ? { ...x, [k]: v } : x)));
  const missing = p.suggestedEnv.filter((k) => !vars.some((v) => v.key === k));

  const remove = async () => {
    setBusy('delete');
    try { await api.del(`/api/external/${id}`); toast('Project dihapus', 'success'); nav('/external'); }
    catch (e) { toast(e.message, 'error'); setBusy(''); }
  };

  return (
    <>
      <PageHeader
        back={<Link to="/external" className="mb-2 inline-flex items-center gap-1 text-sm text-slate-500 hover:text-slate-700 dark:hover:text-slate-300"><ChevronLeft className="h-4 w-4" /> Upload Bot</Link>}
        title={<span className="flex flex-wrap items-center gap-3">{p.name} <StatusBadge status={st} /></span>}
        subtitle={p.pkg ? `${p.pkg.name || 'tanpa nama'} ${p.pkg.version ? `v${p.pkg.version}` : ''} · jalan dengan: ${p.startCommand || '—'}` : ''}
        actions={
          <>
            <Button size="sm" onClick={start} disabled={running || installing || !p.startCommand} loading={busy === 'start'}><Play className="h-4 w-4" /> Start</Button>
            <Button size="sm" variant="secondary" onClick={() => call('stop', 'stop', {})} disabled={!running && !installing} loading={busy === 'stop'}><Square className="h-4 w-4" /> Stop</Button>
            <Button size="sm" variant="secondary" onClick={() => call('restart', 'restart', {})} disabled={!p.acknowledged || installing} loading={busy === 'restart'}><RotateCw className="h-4 w-4" /> Restart</Button>
            <Button size="sm" variant="danger" onClick={() => setDelOpen(true)}><Trash2 className="h-4 w-4" /> Delete</Button>
          </>
        }
      />

      {p.warnings.length > 0 && <div className="mb-5 space-y-2">{p.warnings.map((w) => <Notice key={w}><AlertTriangle className="mr-1.5 inline h-4 w-4" />{w}</Notice>)}</div>}

      <div className="grid gap-5 lg:grid-cols-2">
        <Card className="p-5">
          <h2 className="mb-3 font-semibold text-slate-900 dark:text-white">Dependency</h2>
          {p.deps.length === 0 ? <p className="text-sm text-slate-500">Tidak ada dependency di package.json.</p> : (
            <ul className="mb-4 max-h-48 divide-y divide-slate-100 overflow-y-auto text-sm dark:divide-slate-800">
              {p.deps.map((d) => (
                <li key={d.name} className="flex items-center justify-between py-1.5">
                  <span className="font-mono">{d.name} <span className="text-slate-400">{d.version}</span></span>
                  {d.installed ? <CheckCircle2 className="h-4 w-4 text-emerald-500" aria-label="Terpasang" /> : <Badge tone="amber">belum</Badge>}
                </li>
              ))}
            </ul>
          )}
          <label className="mb-3 flex items-start gap-2 text-sm text-slate-600 dark:text-slate-300">
            <input type="checkbox" checked={allowScripts} onChange={(e) => setAllowScripts(e.target.checked)} className="mt-1" />
            <span>Izinkan install scripts (preinstall/postinstall). Default mati demi keamanan; aktifkan hanya jika dependency butuh build (mis. sharp).</span>
          </label>
          <Button variant="secondary" onClick={() => call('install', 'install', { allowScripts })} loading={busy === 'install'} disabled={running || installing}><Download className="h-4 w-4" /> Install Dependencies</Button>
        </Card>

        <Card className="p-5">
          <h2 className="mb-1 font-semibold text-slate-900 dark:text-white">Environment variables</h2>
          <p className="mb-3 text-xs text-slate-500 dark:text-slate-400">Nilai tersimpan tidak pernah ditampilkan lagi. Kosongkan kolom nilai untuk mempertahankan nilai lama.</p>
          <div className="space-y-2">
            {vars.map((v, i) => (
              <div key={i} className="flex gap-2">
                <Input value={v.key} onChange={(e) => setVar(i, 'key', e.target.value)} placeholder="NAMA_VARIABLE" className="font-mono" />
                <Input type="password" autoComplete="off" value={v.value} onChange={(e) => setVar(i, 'value', e.target.value)} placeholder={v.saved ? '•••••• (tersimpan)' : 'nilai'} />
                <button onClick={() => setVars((l) => l.filter((_, x) => x !== i))} aria-label="Hapus variable" className="rounded-lg p-2 text-red-500 hover:bg-red-50 dark:hover:bg-red-500/10"><Trash2 className="h-4 w-4" /></button>
              </div>
            ))}
          </div>
          {missing.length > 0 && (
            <p className="mt-3 text-xs text-slate-500">Terdeteksi di .env.example: {missing.map((k) => (
              <button key={k} onClick={() => setVars((l) => [...l, { key: k, value: '', saved: false }])} className="mr-1.5 rounded bg-slate-100 px-1.5 py-0.5 font-mono text-slate-700 hover:bg-brand-50 dark:bg-slate-800 dark:text-slate-300">+ {k}</button>
            ))}</p>
          )}
          <div className="mt-3 flex gap-2">
            <Button variant="secondary" size="sm" onClick={() => setVars((l) => [...l, { key: '', value: '', saved: false }])}><Plus className="h-4 w-4" /> Tambah</Button>
            <Button size="sm" onClick={saveEnv} loading={busy === 'env'}><Save className="h-4 w-4" /> Simpan</Button>
          </div>
        </Card>
      </div>

      <div className="mt-5"><Terminal scope={`ext:${id}`} title="Terminal project" height="h-80" /></div>

      <Card className="mt-5 p-5">
        <h2 className="mb-3 font-semibold text-slate-900 dark:text-white">Struktur project</h2>
        <div className="max-h-72 overflow-y-auto font-mono text-xs leading-6 text-slate-600 dark:text-slate-300">
          {p.tree.map((n) => (
            <div key={n.path} style={{ paddingLeft: n.depth * 16 }} className="flex items-center gap-1.5">
              {n.type === 'dir' ? <Folder className="h-3.5 w-3.5 text-brand-500" /> : <File className="h-3.5 w-3.5 text-slate-400" />}
              <span>{n.path.split('/').pop()}</span>
              {n.size != null && <span className="text-slate-400">{fmtBytes(n.size)}</span>}
            </div>
          ))}
        </div>
      </Card>

      <Modal open={ackOpen} onClose={() => setAckOpen(false)} title="Sebelum menjalankan kode upload"
        footer={<><Button variant="secondary" onClick={() => setAckOpen(false)}>Batal</Button><Button onClick={confirmStart} disabled={!ack}>Jalankan</Button></>}>
        <div className="space-y-3 text-sm text-slate-600 dark:text-slate-300">
          <p>Kode ini akan berjalan di perangkat Anda dengan hak akses yang sama seperti RaesyaCode. <b>Ini bukan sandbox</b>: kode berbahaya bisa membaca, mengubah, atau menghapus file Anda.</p>
          <p>RaesyaCode hanya memvalidasi ZIP, mengisolasi environment variable, dan menjalankannya sebagai proses terpisah yang bisa dihentikan.</p>
          <label className="flex items-start gap-2"><input type="checkbox" checked={ack} onChange={(e) => setAck(e.target.checked)} className="mt-1" /><span>Saya memahami risikonya dan percaya pada kode ini.</span></label>
        </div>
      </Modal>
      <Modal open={delOpen} onClose={() => setDelOpen(false)} title="Hapus project ini?"
        footer={<><Button variant="secondary" onClick={() => setDelOpen(false)}>Batal</Button><Button variant="danger" onClick={remove} loading={busy === 'delete'}>Hapus</Button></>}>
        <p className="text-sm text-slate-600 dark:text-slate-300">Proses akan dihentikan dan semua file project dihapus permanen.</p>
      </Modal>
    </>
  );
}
