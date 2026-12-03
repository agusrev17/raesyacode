import { useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { Database, Download, HardDrive, Info, Monitor, Moon, Power, Save, Server, Sun, Upload } from 'lucide-react';
import { Button, Card, ErrorBox, Field, Input, Notice, PageHeader, Spinner, cx } from '../components/ui.jsx';
import { api } from '../lib/api.js';
import { useFetch } from '../lib/hooks.js';
import { fmtBytes, fmtDuration, fmtNumber } from '../lib/format.js';
import { getTheme, setTheme } from '../lib/theme.js';
import { toast } from '../lib/toast.js';

const Section = ({ icon: Icon, title, children }) => (
  <Card className="p-5">
    <h2 className="mb-4 flex items-center gap-2 font-semibold text-slate-900 dark:text-white"><Icon className="h-5 w-5 text-brand-600" /> {title}</h2>
    {children}
  </Card>
);
const Row = ({ k, v }) => (
  <div className="flex justify-between gap-4 py-1.5 text-sm"><span className="text-slate-500 dark:text-slate-400">{k}</span><span className="text-right font-medium text-slate-800 dark:text-slate-100">{v}</span></div>
);

export default function Settings() {
  const { data: i, error, loading, reload } = useFetch('/api/system/info');
  const [theme, setT] = useState(getTheme());
  const [port, setPort] = useState('');
  const [needsRestart, setNeedsRestart] = useState(false);
  const [busy, setBusy] = useState('');
  const file = useRef(null);

  if (loading) return <Spinner />;
  if (error) return <ErrorBox>{error}</ErrorBox>;

  const pick = (t) => { setTheme(t); setT(t); };
  const savePort = async () => {
    setBusy('port');
    try { await api.put('/api/system/settings', { port: Number(port || i.configuredPort) }); setNeedsRestart(true); toast('Port disimpan. Restart server untuk menerapkan.', 'success'); reload(); }
    catch (e) { toast(e.message, 'error'); } finally { setBusy(''); }
  };
  const restart = async () => {
    if (!window.confirm('Restart server? Semua bot akan terputus sebentar lalu tersambung otomatis.')) return;
    try {
      await api.post('/api/system/restart');
      toast('Server restart... halaman dimuat ulang otomatis.', 'info');
      const go = () => fetch('/api/health').then((r) => r.ok && (window.location.port === String(port || i.configuredPort) ? window.location.reload() : (window.location.port = String(port || i.configuredPort)))).catch(() => setTimeout(go, 1000));
      setTimeout(go, 2500);
    } catch (e) { toast(e.message, 'error'); }
  };
  const clearLogs = async () => {
    if (!window.confirm('Hapus semua log?')) return;
    try { await api.del('/api/logs'); toast('Log dibersihkan', 'success'); reload(); } catch (e) { toast(e.message, 'error'); }
  };
  const restore = async (f) => {
    if (!f) return;
    if (!window.confirm('Restore akan MENIMPA database dan session saat ini setelah server restart. Lanjutkan?')) return;
    const fd = new FormData();
    fd.append('file', f);
    setBusy('restore');
    try { await api.upload('/api/system/restore', fd); setNeedsRestart(true); toast('Backup siap. Restart server untuk menerapkan.', 'success'); }
    catch (e) { toast(e.message, 'error'); } finally { setBusy(''); if (file.current) file.current.value = ''; }
  };

  return (
    <>
      <PageHeader title="Settings" subtitle="Pengaturan aplikasi RaesyaCode." />
      {needsRestart && (
        <div className="mb-5"><Notice tone="blue">Ada perubahan yang butuh restart server. <button onClick={restart} className="font-semibold underline">Restart sekarang</button></Notice></div>
      )}
      <div className="grid gap-5 lg:grid-cols-2">
        <Section icon={Info} title="Informasi aplikasi">
          <Row k="Versi" v={`RaesyaCode ${i.app.version}`} />
          <Row k="Node.js" v={i.node} />
          <Row k="Platform" v={i.platform} />
          <Row k="Server aktif" v={fmtDuration(i.uptimeSec)} />
          <p className="mt-2 text-sm"><Link to="/about" className="text-brand-600 hover:underline dark:text-brand-400">Tentang RaesyaCode</Link></p>
        </Section>

        <Section icon={Sun} title="Tema">
          <div className="grid grid-cols-3 gap-2">
            {[['light', 'Terang', Sun], ['dark', 'Gelap', Moon], ['system', 'Ikuti sistem', Monitor]].map(([k, label, Ic]) => (
              <button key={k} onClick={() => pick(k)} aria-pressed={theme === k} className={cx('flex flex-col items-center gap-1.5 rounded-xl border px-2 py-3 text-sm transition-colors', theme === k ? 'border-brand-600 bg-brand-50 text-brand-700 dark:border-brand-500 dark:bg-brand-500/10 dark:text-brand-300' : 'border-slate-200 text-slate-600 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800')}>
                <Ic className="h-5 w-5" /> {label}
              </button>
            ))}
          </div>
        </Section>

        <Section icon={HardDrive} title="Penyimpanan session">
          <Row k="Lokasi" v={<span className="font-mono">{i.sessions.dir}</span>} />
          <Row k="Jumlah session" v={i.sessions.count} />
          <Row k="Ukuran" v={fmtBytes(i.sessions.sizeBytes)} />
          <p className="mt-2 text-xs text-slate-500">Satu folder per bot. Folder ini sudah masuk .gitignore dan tidak boleh dibagikan.</p>
        </Section>

        <Section icon={Database} title="Database">
          <Row k="File" v={<span className="font-mono">{i.database.file}</span>} />
          <Row k="Ukuran" v={fmtBytes(i.database.sizeBytes)} />
          <Row k="Bot / aturan" v={`${fmtNumber(i.database.bots)} / ${fmtNumber(i.database.rules)}`} />
          <Row k="Baris log" v={fmtNumber(i.database.logs)} />
          <Button variant="secondary" size="sm" className="mt-3" onClick={clearLogs}>Bersihkan log</Button>
        </Section>

        <Section icon={Server} title="Port server">
          <Row k="Port berjalan" v={i.runningPort} />
          <Field label="Port berikutnya" hint={i.portFromEnv ? 'PORT di file .env punya prioritas dan akan menimpa pengaturan ini.' : 'Angka 1024–65535. Berlaku setelah restart.'}>
            <div className="flex gap-2"><Input type="number" min={1024} max={65535} value={port} placeholder={String(i.configuredPort)} onChange={(e) => setPort(e.target.value)} /><Button onClick={savePort} loading={busy === 'port'}><Save className="h-4 w-4" /> Simpan</Button></div>
          </Field>
          <div className="mt-3">
            <Button variant="secondary" size="sm" onClick={restart} disabled={!i.supervised}><Power className="h-4 w-4" /> Restart server</Button>
            {!i.supervised && <p className="mt-2 text-xs text-slate-500">Tombol restart aktif jika dijalankan dengan <code>npm start</code>.</p>}
          </div>
        </Section>

        <Section icon={Download} title="Backup & restore">
          <p className="mb-3 text-sm text-slate-600 dark:text-slate-300">Backup berisi database (aturan, bot, environment variable project upload) dan semua session WhatsApp. File project upload tidak ikut.</p>
          <Notice>File backup berisi kredensial WhatsApp Anda. Simpan di tempat aman dan jangan dibagikan.</Notice>
          <div className="mt-3 flex flex-wrap gap-2">
            <a href="/api/system/backup" download><Button variant="secondary"><Download className="h-4 w-4" /> Download backup</Button></a>
            <Button variant="secondary" onClick={() => file.current.click()} loading={busy === 'restore'}><Upload className="h-4 w-4" /> Restore dari file</Button>
            <input ref={file} type="file" accept=".zip" className="hidden" onChange={(e) => restore(e.target.files[0])} />
          </div>
        </Section>
      </div>
    </>
  );
}
