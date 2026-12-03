import { useEffect, useRef, useState } from 'react';
import { FileCode2, Play, Save, Upload } from 'lucide-react';
import { Button, Card, Field, Input, Notice, Select, Spinner, Toggle } from './ui.jsx';
import { api } from '../lib/api.js';
import { toast } from '../lib/toast.js';

const MODES = [
  ['first', 'Kode dulu; jika tidak membalas, lanjut ke aturan Bot Builder'],
  ['fallback', 'Aturan Bot Builder dulu; kode untuk pesan yang tidak cocok'],
  ['only', 'Hanya kode (aturan Bot Builder diabaikan)'],
];
const MAX_BYTES = 200 * 1024;

export default function CustomCode({ botId }) {
  const [state, setState] = useState(null);
  const [code, setCode] = useState('');
  const [enabled, setEnabled] = useState(false);
  const [mode, setMode] = useState('first');
  const [testText, setTestText] = useState('ping');
  const [result, setResult] = useState(null);
  const [busy, setBusy] = useState('');
  const file = useRef(null);

  useEffect(() => {
    api.get(`/api/bots/${botId}/code`).then((d) => {
      setState(d);
      setCode(d.code || d.template);
      setEnabled(d.enabled);
      setMode(d.mode);
    }).catch((e) => toast(e.message, 'error'));
  }, [botId]);

  if (!state) return <Spinner />;

  const dirty = code !== (state.code || state.template) || enabled !== state.enabled || mode !== state.mode;

  const save = async (quiet = false) => {
    const d = await api.put(`/api/bots/${botId}/code`, { code, enabled, mode });
    setState(d);
    if (!quiet) toast('Kode disimpan dan langsung aktif', 'success');
    return d;
  };
  const onSave = async () => {
    setBusy('save');
    try { await save(); } catch (e) { toast(e.message, 'error'); } finally { setBusy(''); }
  };
  const onTest = async () => {
    setBusy('test');
    setResult(null);
    try {
      await save(true);
      setResult(await api.post(`/api/bots/${botId}/code/test`, { text: testText }));
    } catch (e) {
      setResult({ ok: false, error: e.message });
    } finally {
      setBusy('');
    }
  };

  const onFile = async (f) => {
    if (!f) return;
    if (!/\.(js|cjs|mjs|txt)$/i.test(f.name)) return toast('Pilih file .js', 'error');
    if (f.size > MAX_BYTES) return toast('File terlalu besar (maksimal 200 KB).', 'error');
    setCode(await f.text());
    toast(`"${f.name}" dimuat ke editor. Klik Simpan untuk menerapkan.`, 'info');
    file.current.value = '';
  };

  const onKey = (e) => {
    if (e.key !== 'Tab') return;
    e.preventDefault();
    const t = e.target;
    const { selectionStart: s, selectionEnd: en } = t;
    setCode(code.slice(0, s) + '  ' + code.slice(en));
    requestAnimationFrame(() => { t.selectionStart = t.selectionEnd = s + 2; });
  };

  return (
    <div className="space-y-4">
      <Notice tone="amber">
        Kode berjalan di proses terpisah dengan akses file dibatasi ke foldernya sendiri dan batas waktu 5 detik per pesan. Ini <b>bukan</b> sandbox penuh: akses internet tidak dibatasi. Hanya jalankan kode yang Anda percaya.
      </Notice>

      <Card className="space-y-4 p-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h3 className="flex items-center gap-2 font-semibold text-slate-900 dark:text-white"><FileCode2 className="h-5 w-5 text-brand-600" /> Fungsi bot kustom</h3>
          <div className="flex items-center gap-3">
            <Toggle checked={enabled} onChange={setEnabled} label="Aktifkan kode kustom" />
            <span className="text-sm text-slate-600 dark:text-slate-300">{enabled ? 'Aktif' : 'Nonaktif'}</span>
          </div>
        </div>

        <Field label="Urutan dengan aturan Bot Builder">
          <Select value={mode} onChange={(e) => setMode(e.target.value)}>
            {MODES.map(([k, label]) => <option key={k} value={k}>{label}</option>)}
          </Select>
        </Field>

        <div className="flex flex-wrap gap-2">
          <Button variant="secondary" size="sm" onClick={() => file.current.click()}><Upload className="h-4 w-4" /> Upload file .js</Button>
          <Button variant="secondary" size="sm" onClick={() => setCode(state.template)}>Muat template</Button>
          <input ref={file} type="file" accept=".js,.cjs,.mjs,.txt,text/javascript" className="hidden" onChange={(e) => onFile(e.target.files[0])} />
        </div>

        <textarea
          value={code}
          onChange={(e) => setCode(e.target.value)}
          onKeyDown={onKey}
          spellCheck={false}
          autoCapitalize="off"
          autoCorrect="off"
          aria-label="Editor kode"
          rows={18}
          className="w-full resize-y whitespace-pre rounded-xl border border-slate-800 bg-slate-950 p-4 font-mono text-[12.5px] leading-relaxed text-slate-200 focus:border-brand-500 focus:outline-none focus:ring-2 focus:ring-brand-500/30"
        />
        <p className="text-xs text-slate-500 dark:text-slate-400">
          Tulis <code>module.exports = async function (msg, bot) {'{ ... }'}</code> lalu <code>return</code> teks balasan (atau array teks). Tersedia <code>fetch</code>, <code>console.log</code> (muncul di log bot), dan modul bawaan Node.
          Panduan: <code>docs/CUSTOM-CODE.md</code>.
        </p>

        <div className="flex flex-wrap items-center justify-between gap-3">
          <span className="text-xs text-slate-500">{dirty ? 'Ada perubahan yang belum disimpan' : state.updated_at ? 'Tersimpan' : 'Belum pernah disimpan'}</span>
          <Button onClick={onSave} loading={busy === 'save'} disabled={!dirty}><Save className="h-4 w-4" /> Simpan</Button>
        </div>
      </Card>

      <Card className="space-y-3 p-5">
        <h3 className="font-semibold text-slate-900 dark:text-white">Coba kode</h3>
        <p className="text-xs text-slate-500 dark:text-slate-400">Mengirim pesan contoh ke fungsi Anda. Tidak ada yang dikirim ke WhatsApp. Perubahan di editor ikut disimpan.</p>
        <div className="flex gap-2">
          <Input value={testText} onChange={(e) => setTestText(e.target.value)} placeholder="Ketik pesan contoh" onKeyDown={(e) => e.key === 'Enter' && onTest()} />
          <Button onClick={onTest} loading={busy === 'test'}><Play className="h-4 w-4" /> Simpan & tes</Button>
        </div>
        {result && (
          result.ok ? (
            <div className="rounded-xl border border-emerald-200 bg-emerald-50 p-3 text-sm dark:border-emerald-500/30 dark:bg-emerald-500/10">
              <p className="mb-1 text-xs text-emerald-700 dark:text-emerald-300">{result.replies.length ? `${result.replies.length} balasan` : 'Tidak ada balasan (fungsi mengembalikan kosong)'} · {result.ms} ms</p>
              {result.replies.map((r, i) => <p key={i} className="whitespace-pre-wrap rounded-lg bg-white px-3 py-2 text-slate-800 dark:bg-slate-900 dark:text-slate-100 [&:not(:first-of-type)]:mt-1.5">{r}</p>)}
            </div>
          ) : (
            <pre className="whitespace-pre-wrap rounded-xl border border-red-200 bg-red-50 p-3 font-mono text-xs text-red-700 dark:border-red-500/30 dark:bg-red-500/10 dark:text-red-300">{result.error}</pre>
          )
        )}
      </Card>
    </div>
  );
}
