import { useState } from 'react';
import { Bell, Bot, Clock, List, MessageSquare, Pencil, Plus, Terminal as TermIcon, Trash2 } from 'lucide-react';
import { Badge, Button, Card, Empty, Field, Input, Modal, Select, Spinner, Textarea, Toggle } from './ui.jsx';
import { api } from '../lib/api.js';
import { useFetch } from '../lib/hooks.js';
import { toast } from '../lib/toast.js';

const TYPES = {
  keyword: { label: 'Keyword Reply', icon: MessageSquare, desc: 'Balas ketika pesan mengandung kata tertentu, misalnya "harga".' },
  menu: { label: 'Menu Interaktif', icon: List, desc: 'Kirim menu bernomor; pelanggan membalas angka untuk memilih.' },
  command: { label: 'Custom Command', icon: TermIcon, desc: 'Perintah dengan prefix, misalnya !info. Mendukung {args}.' },
  welcome: { label: 'Welcome Message', icon: Bell, desc: 'Dikirim saat orang baru pertama kali mengirim pesan.' },
  auto_reply: { label: 'Auto Reply', icon: Bot, desc: 'Balasan umum untuk pesan yang tidak cocok aturan lain (ada jeda per chat).' },
};
const ORDER = ['welcome', 'menu', 'command', 'keyword', 'auto_reply'];
const MATCH = { contains: 'mengandung', exact: 'persis sama', starts: 'diawali' };
const EMPTY = { type: 'keyword', name: '', keyword: '', match_type: 'contains', reply: '', items: [{ label: '', reply: '' }], enabled: true };

export default function RulesManager({ botId }) {
  const { data: rules, loading, reload } = useFetch(`/api/bots/${botId}/rules`);
  const [form, setForm] = useState(null); // null = tertutup
  const [editingId, setEditingId] = useState(null);
  const [saving, setSaving] = useState(false);

  const openNew = () => { setEditingId(null); setForm({ ...EMPTY, items: [{ label: '', reply: '' }] }); };
  const openEdit = (r) => {
    setEditingId(r.id);
    setForm({ ...EMPTY, ...r, items: r.items.length ? r.items : [{ label: '', reply: '' }] });
  };
  const set = (k, v) => setForm((f) => ({ ...f, [k]: v }));
  const setItem = (i, k, v) => setForm((f) => ({ ...f, items: f.items.map((it, idx) => (idx === i ? { ...it, [k]: v } : it)) }));

  const save = async () => {
    setSaving(true);
    try {
      const payload = { ...form, items: form.type === 'menu' ? form.items : [] };
      if (editingId) await api.put(`/api/bots/${botId}/rules/${editingId}`, payload);
      else await api.post(`/api/bots/${botId}/rules`, payload);
      toast('Aturan disimpan dan langsung aktif', 'success');
      setForm(null);
      reload();
    } catch (e) {
      toast(e.message, 'error');
    } finally {
      setSaving(false);
    }
  };

  const toggle = async (r) => {
    try { await api.post(`/api/bots/${botId}/rules/${r.id}/toggle`); reload(); } catch (e) { toast(e.message, 'error'); }
  };
  const remove = async (r) => {
    if (!window.confirm('Hapus aturan ini?')) return;
    try { await api.del(`/api/bots/${botId}/rules/${r.id}`); toast('Aturan dihapus', 'success'); reload(); } catch (e) { toast(e.message, 'error'); }
  };

  if (loading) return <Spinner />;
  const t = form?.type;
  const needsKeyword = t === 'keyword' || t === 'menu' || t === 'command';

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="text-sm text-slate-500 dark:text-slate-400">Aturan tersimpan di database dan langsung dipakai bot tanpa restart. Variabel: <code>{'{name}'}</code> <code>{'{number}'}</code> <code>{'{bot}'}</code></p>
        <Button onClick={openNew}><Plus className="h-4 w-4" /> Tambah aturan</Button>
      </div>

      {rules.length === 0 ? (
        <Card><Empty icon={MessageSquare} title="Belum ada aturan" text="Mulai dengan Welcome Message atau Keyword Reply pertama Anda." action={<Button onClick={openNew}><Plus className="h-4 w-4" /> Tambah aturan</Button>} /></Card>
      ) : (
        <div className="space-y-2.5">
          {[...rules].sort((a, b) => ORDER.indexOf(a.type) - ORDER.indexOf(b.type)).map((r) => {
            const T = TYPES[r.type];
            return (
              <Card key={r.id} className="flex items-start gap-3 p-4">
                <div className="mt-0.5 rounded-xl bg-brand-50 p-2 text-brand-600 dark:bg-brand-500/10 dark:text-brand-300"><T.icon className="h-4 w-4" /></div>
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-medium text-slate-900 dark:text-white">{r.name || (r.type === 'command' ? `!${r.keyword}` : r.keyword) || T.label}</span>
                    <Badge tone="blue">{T.label}</Badge>
                    {(r.type === 'keyword' || r.type === 'menu') && <Badge>{MATCH[r.match_type]} “{r.keyword}”</Badge>}
                    {r.type === 'command' && <Badge>!{r.keyword}</Badge>}
                  </div>
                  <p className="mt-1 line-clamp-2 whitespace-pre-wrap text-sm text-slate-500 dark:text-slate-400">
                    {r.type === 'menu' ? `${r.items.length} pilihan: ${r.items.map((i) => i.label).join(', ')}` : r.reply}
                  </p>
                </div>
                <div className="flex shrink-0 items-center gap-1">
                  <Toggle checked={r.enabled} onChange={() => toggle(r)} label={r.enabled ? 'Nonaktifkan' : 'Aktifkan'} />
                  <button onClick={() => openEdit(r)} aria-label="Edit" className="rounded-lg p-2 text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800"><Pencil className="h-4 w-4" /></button>
                  <button onClick={() => remove(r)} aria-label="Hapus" className="rounded-lg p-2 text-red-500 hover:bg-red-50 dark:hover:bg-red-500/10"><Trash2 className="h-4 w-4" /></button>
                </div>
              </Card>
            );
          })}
        </div>
      )}

      <Modal
        open={!!form}
        onClose={() => setForm(null)}
        title={editingId ? 'Edit aturan' : 'Tambah aturan'}
        wide
        footer={<><Button variant="secondary" onClick={() => setForm(null)}>Batal</Button><Button onClick={save} loading={saving}>Simpan aturan</Button></>}
      >
        {form && (
          <div className="space-y-4">
            <Field label="Jenis aturan" hint={TYPES[t].desc}>
              <Select value={t} onChange={(e) => set('type', e.target.value)} disabled={!!editingId}>
                {ORDER.map((k) => <option key={k} value={k}>{TYPES[k].label}</option>)}
              </Select>
            </Field>
            <Field label="Nama aturan (opsional)"><Input value={form.name} onChange={(e) => set('name', e.target.value)} maxLength={80} placeholder="Contoh: Info harga" /></Field>

            {needsKeyword && (
              <div className="grid gap-4 sm:grid-cols-2">
                <Field label={t === 'command' ? 'Nama perintah (tanpa prefix)' : 'Keyword'} hint={t === 'command' ? 'Contoh: info → pengguna mengetik !info' : undefined}>
                  <Input value={form.keyword} onChange={(e) => set('keyword', e.target.value)} maxLength={100} placeholder={t === 'command' ? 'info' : 'harga'} />
                </Field>
                {t !== 'command' && (
                  <Field label="Cara mencocokkan">
                    <Select value={form.match_type} onChange={(e) => set('match_type', e.target.value)}>
                      <option value="contains">Mengandung kata</option>
                      <option value="exact">Persis sama</option>
                      <option value="starts">Diawali kata</option>
                    </Select>
                  </Field>
                )}
              </div>
            )}

            <Field label={t === 'menu' ? 'Teks pembuka menu' : 'Balasan'} hint={t === 'command' ? 'Gunakan {args} untuk teks setelah perintah.' : undefined}>
              <Textarea value={form.reply} onChange={(e) => set('reply', e.target.value)} maxLength={2000} rows={4} placeholder={t === 'menu' ? 'Silakan pilih menu:' : 'Untuk informasi harga produk, silakan hubungi admin kami.'} />
            </Field>

            {t === 'menu' && (
              <div className="space-y-3">
                <p className="text-sm font-medium text-slate-700 dark:text-slate-200">Pilihan menu</p>
                {form.items.map((it, i) => (
                  <div key={i} className="space-y-2 rounded-xl border border-slate-200 p-3 dark:border-slate-700">
                    <div className="flex items-center gap-2">
                      <span className="w-5 text-sm text-slate-400">{i + 1}.</span>
                      <Input value={it.label} onChange={(e) => setItem(i, 'label', e.target.value)} placeholder="Judul pilihan, mis. Informasi Produk" maxLength={80} />
                      <button onClick={() => set('items', form.items.filter((_, x) => x !== i))} disabled={form.items.length === 1} aria-label="Hapus pilihan" className="rounded-lg p-2 text-red-500 hover:bg-red-50 disabled:opacity-30 dark:hover:bg-red-500/10"><Trash2 className="h-4 w-4" /></button>
                    </div>
                    <Textarea value={it.reply} onChange={(e) => setItem(i, 'reply', e.target.value)} rows={2} placeholder="Balasan saat pilihan ini dipilih" maxLength={2000} />
                  </div>
                ))}
                {form.items.length < 20 && <Button variant="secondary" size="sm" onClick={() => set('items', [...form.items, { label: '', reply: '' }])}><Plus className="h-4 w-4" /> Tambah pilihan</Button>}
              </div>
            )}

            <div className="flex items-center gap-3">
              <Toggle checked={form.enabled} onChange={(v) => set('enabled', v)} label="Aktif" />
              <span className="text-sm text-slate-600 dark:text-slate-300">Aturan aktif</span>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}
