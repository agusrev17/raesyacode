import { useEffect, useState } from 'react';
import { Ban, Clock, Save, Users } from 'lucide-react';
import { Button, Card, Field, Input, Select, Spinner, Textarea, Toggle } from './ui.jsx';
import { api } from '../lib/api.js';
import { toast } from '../lib/toast.js';
import { cx } from './ui.jsx';

const DAYS = ['Min', 'Sen', 'Sel', 'Rab', 'Kam', 'Jum', 'Sab'];

export default function BotSettings({ botId }) {
  const [s, setS] = useState(null);
  const [block, setBlock] = useState('');
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    api.get(`/api/bots/${botId}/settings`).then((d) => { setS(d); setBlock(d.blocklist.join('\n')); }).catch((e) => toast(e.message, 'error'));
  }, [botId]);

  if (!s) return <Spinner />;
  const setHours = (k, v) => setS((x) => ({ ...x, hours: { ...x.hours, [k]: v } }));
  const toggleDay = (d) => setHours('days', s.hours.days.includes(d) ? s.hours.days.filter((x) => x !== d) : [...s.hours.days, d]);

  const save = async () => {
    setSaving(true);
    try {
      const payload = { ...s, blocklist: block.split(/[\n,]+/).map((x) => x.trim()).filter(Boolean) };
      const clean = await api.put(`/api/bots/${botId}/settings`, payload);
      setS(clean);
      setBlock(clean.blocklist.join('\n'));
      toast('Pengaturan disimpan dan langsung aktif', 'success');
    } catch (e) {
      toast(e.message, 'error');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-4">
      <Card className="space-y-4 p-5">
        <h3 className="flex items-center gap-2 font-semibold text-slate-900 dark:text-white"><Clock className="h-5 w-5 text-brand-600" /> Jam operasional</h3>
        <div className="flex items-center gap-3">
          <Toggle checked={s.hours.enabled} onChange={(v) => setHours('enabled', v)} label="Aktifkan jam operasional" />
          <span className="text-sm text-slate-600 dark:text-slate-300">Balas hanya saat jam operasional</span>
        </div>
        {s.hours.enabled && (
          <>
            <div className="flex flex-wrap gap-2">
              {DAYS.map((d, i) => (
                <button key={d} type="button" onClick={() => toggleDay(i)} className={cx('rounded-lg border px-3 py-1.5 text-sm font-medium transition-colors', s.hours.days.includes(i) ? 'border-brand-600 bg-brand-600 text-white' : 'border-slate-200 text-slate-600 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800')}>{d}</button>
              ))}
            </div>
            <div className="grid gap-4 sm:grid-cols-3">
              <Field label="Buka"><Input type="time" value={s.hours.start} onChange={(e) => setHours('start', e.target.value)} /></Field>
              <Field label="Tutup"><Input type="time" value={s.hours.end} onChange={(e) => setHours('end', e.target.value)} /></Field>
              <Field label="Zona waktu" hint="Kosong = zona waktu perangkat"><Input value={s.hours.timezone} onChange={(e) => setHours('timezone', e.target.value)} placeholder="Asia/Jakarta" /></Field>
            </div>
            <Field label="Pesan di luar jam operasional" hint="Dikirim maksimal 1x per jam untuk tiap chat.">
              <Textarea value={s.hours.closedMessage} onChange={(e) => setHours('closedMessage', e.target.value)} maxLength={1000} />
            </Field>
          </>
        )}
      </Card>

      <Card className="space-y-4 p-5">
        <h3 className="flex items-center gap-2 font-semibold text-slate-900 dark:text-white"><Ban className="h-5 w-5 text-brand-600" /> Blocklist</h3>
        <Field label="Nomor yang diabaikan bot" hint="Satu nomor per baris, dengan kode negara. Contoh: 6281234567890">
          <Textarea value={block} onChange={(e) => setBlock(e.target.value)} rows={4} placeholder={'6281234567890\n6285550001111'} />
        </Field>
      </Card>

      <Card className="space-y-4 p-5">
        <h3 className="flex items-center gap-2 font-semibold text-slate-900 dark:text-white"><Users className="h-5 w-5 text-brand-600" /> Grup & perintah</h3>
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Pesan di grup">
            <Select value={s.group.mode} onChange={(e) => setS({ ...s, group: { ...s.group, mode: e.target.value } })}>
              <option value="ignore">Abaikan semua pesan grup</option>
              <option value="command_only">Hanya balas perintah (mis. !menu)</option>
              <option value="mention">Balas perintah atau saat bot di-mention</option>
              <option value="all">Balas semua pesan</option>
            </Select>
          </Field>
          <Field label="Prefix perintah" hint="Maksimal 3 karakter, mis. ! atau /">
            <Input value={s.prefix} onChange={(e) => setS({ ...s, prefix: e.target.value })} maxLength={3} />
          </Field>
          <Field label="Jeda Auto Reply (menit)" hint="Auto Reply hanya dikirim sekali per chat dalam rentang ini.">
            <Input type="number" min={0} max={1440} value={s.autoReplyCooldownMin} onChange={(e) => setS({ ...s, autoReplyCooldownMin: Number(e.target.value) })} />
          </Field>
        </div>
        <div className="flex items-center gap-3">
          <Toggle checked={s.group.welcomeNewMembers} onChange={(v) => setS({ ...s, group: { ...s.group, welcomeNewMembers: v } })} label="Sambut anggota baru grup" />
          <span className="text-sm text-slate-600 dark:text-slate-300">Sambut anggota baru grup memakai aturan Welcome Message</span>
        </div>
      </Card>

      <div className="flex justify-end"><Button onClick={save} loading={saving}><Save className="h-4 w-4" /> Simpan pengaturan</Button></div>
    </div>
  );
}
