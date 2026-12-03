import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { ChevronLeft, Play, RefreshCw, RotateCw, Square, Trash2 } from 'lucide-react';
import { Button, Card, ErrorBox, Modal, PageHeader, Spinner, StatusBadge, cx } from '../components/ui.jsx';
import ConnectionPanel from '../components/ConnectionPanel.jsx';
import RulesManager from '../components/RulesManager.jsx';
import BotSettings from '../components/BotSettings.jsx';
import CustomCode from '../components/CustomCode.jsx';
import Terminal from '../components/Terminal.jsx';
import { api } from '../lib/api.js';
import { useFetch, useSocketEvent, useTick } from '../lib/hooks.js';
import { fmtDate, fmtDuration, fmtNumber } from '../lib/format.js';
import { toast } from '../lib/toast.js';

const TABS = [['overview', 'Ringkasan'], ['builder', 'Bot Builder'], ['code', 'Kode Kustom'], ['settings', 'Pengaturan']];

function Info({ label, children }) {
  return (
    <div>
      <p className="text-xs text-slate-500 dark:text-slate-400">{label}</p>
      <p className="mt-0.5 text-sm font-medium text-slate-900 dark:text-white">{children}</p>
    </div>
  );
}

export default function BotDetail() {
  const { id } = useParams();
  const nav = useNavigate();
  const { data: bot, error, loading, reload } = useFetch(`/api/bots/${id}`, { interval: 6000 });
  const [tab, setTab] = useState('overview');
  const [busy, setBusy] = useState('');
  const [confirmDel, setConfirmDel] = useState(false);
  useTick(1000);

  useSocketEvent('bot:state', (p) => { if (String(p.id) === String(id)) reload(); });
  useEffect(() => setTab('overview'), [id]);

  if (loading) return <Spinner />;
  if (error || !bot) return <ErrorBox>{error || 'Bot tidak ditemukan'}</ErrorBox>;

  const act = async (action) => {
    setBusy(action);
    try {
      await api.post(`/api/bots/${id}/${action}`);
      await reload();
    } catch (e) {
      toast(e.message, 'error');
    } finally {
      setBusy('');
    }
  };

  const remove = async () => {
    setBusy('delete');
    try {
      await api.del(`/api/bots/${id}`);
      toast('Bot dihapus', 'success');
      nav('/');
    } catch (e) {
      toast(e.message, 'error');
      setBusy('');
    }
  };

  const s = bot.state;
  const live = s.status === 'connected' || s.status === 'connecting';
  const uptime = s.connectedAt ? Math.floor((Date.now() - s.connectedAt) / 1000) : 0;

  return (
    <>
      <PageHeader
        back={<Link to="/" className="mb-2 inline-flex items-center gap-1 text-sm text-slate-500 hover:text-slate-700 dark:hover:text-slate-300"><ChevronLeft className="h-4 w-4" /> Dashboard</Link>}
        title={<span className="flex flex-wrap items-center gap-3">{bot.name} <StatusBadge status={s.status} /></span>}
        subtitle={<span className="font-mono">{bot.phone}</span>}
        actions={
          <>
            {!live && <Button size="sm" onClick={() => act('start')} loading={busy === 'start'}><Play className="h-4 w-4" /> Start</Button>}
            {live && <Button size="sm" variant="secondary" onClick={() => act('stop')} loading={busy === 'stop'}><Square className="h-4 w-4" /> Stop</Button>}
            <Button size="sm" variant="secondary" onClick={() => act('restart')} loading={busy === 'restart'}><RotateCw className="h-4 w-4" /> Restart</Button>
            <Button size="sm" variant="secondary" onClick={() => act('reconnect')} loading={busy === 'reconnect'}><RefreshCw className="h-4 w-4" /> Reconnect</Button>
            <Button size="sm" variant="danger" onClick={() => setConfirmDel(true)}><Trash2 className="h-4 w-4" /> Delete</Button>
          </>
        }
      />

      <div className="mb-5 flex gap-1 overflow-x-auto border-b border-slate-200 dark:border-slate-800">
        {TABS.map(([k, label]) => (
          <button key={k} onClick={() => setTab(k)} className={cx('whitespace-nowrap border-b-2 px-4 py-2.5 text-sm font-medium transition-colors', tab === k ? 'border-brand-600 text-brand-700 dark:text-brand-300' : 'border-transparent text-slate-500 hover:text-slate-700 dark:hover:text-slate-300')}>{label}</button>
        ))}
      </div>

      {tab === 'overview' && (
        <div className="space-y-5">
          <ConnectionPanel bot={bot} busy={busy} onAction={act} />
          <Card className="grid grid-cols-2 gap-4 p-5 sm:grid-cols-3 lg:grid-cols-6">
            <Info label="Status">{s.status}</Info>
            <Info label="Waktu aktif">{s.status === 'connected' ? fmtDuration(uptime) : '—'}</Info>
            <Info label="Pesan masuk">{fmtNumber(bot.msg_in)}</Info>
            <Info label="Pesan keluar">{fmtNumber(bot.msg_out)}</Info>
            <Info label="Session">{s.sessionSaved ? 'Tersimpan' : 'Belum ada'}</Info>
            <Info label="Dibuat">{fmtDate(bot.created_at)}</Info>
          </Card>
          {bot.description && <p className="text-sm text-slate-500 dark:text-slate-400">{bot.description}</p>}
          <Terminal scope={`bot:${id}`} title="Aktivitas bot" />
        </div>
      )}
      {tab === 'builder' && <RulesManager botId={id} />}
      {tab === 'code' && <CustomCode botId={id} />}
      {tab === 'settings' && <BotSettings botId={id} />}

      <Modal
        open={confirmDel}
        onClose={() => setConfirmDel(false)}
        title="Hapus bot ini?"
        footer={<><Button variant="secondary" onClick={() => setConfirmDel(false)}>Batal</Button><Button variant="danger" onClick={remove} loading={busy === 'delete'}>Hapus bot</Button></>}
      >
        <p className="text-sm text-slate-600 dark:text-slate-300">Bot, semua aturannya, dan session WhatsApp akan dihapus permanen. Jika sedang tersambung, perangkat juga akan dikeluarkan dari daftar Perangkat tertaut. Tindakan ini tidak bisa dibatalkan.</p>
      </Modal>
    </>
  );
}
