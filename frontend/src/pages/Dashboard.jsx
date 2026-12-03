import { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowDownLeft, ArrowUpRight, Bot, CheckCircle2, Heart, MessageSquare, Plus, WifiOff } from 'lucide-react';
import { Badge, Button, Card, Empty, ErrorBox, PageHeader, Spinner, StatusBadge } from '../components/ui.jsx';
import { useFetch, useSocketEvent } from '../lib/hooks.js';
import { api } from '../lib/api.js';
import { fmtNumber, fmtTime } from '../lib/format.js';
import { useEffect } from 'react';

const ACTIVITY_LEVELS = ['in', 'out', 'success', 'warn', 'error'];
const LEVEL_UI = {
  in: { icon: ArrowDownLeft, tone: 'text-sky-600 dark:text-sky-400' },
  out: { icon: ArrowUpRight, tone: 'text-violet-600 dark:text-violet-400' },
  success: { icon: CheckCircle2, tone: 'text-emerald-600 dark:text-emerald-400' },
  warn: { icon: WifiOff, tone: 'text-amber-600 dark:text-amber-400' },
  error: { icon: WifiOff, tone: 'text-red-600 dark:text-red-400' },
};

function Stat({ label, value, sub, icon: Icon }) {
  return (
    <Card className="p-4 sm:p-5">
      <div className="flex items-center justify-between">
        <span className="text-sm text-slate-500 dark:text-slate-400">{label}</span>
        <Icon className="h-4 w-4 text-slate-400" />
      </div>
      <p className="mt-2 text-3xl font-semibold tracking-tight text-slate-900 dark:text-white">{value}</p>
      {sub && <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">{sub}</p>}
    </Card>
  );
}

function Activity() {
  const [rows, setRows] = useState([]);
  useEffect(() => {
    api.get(`/api/logs?limit=8&levels=${ACTIVITY_LEVELS.join(',')}`).then((r) => setRows(r.reverse())).catch(() => {});
  }, []);
  useSocketEvent('log', (row) => {
    if (!ACTIVITY_LEVELS.includes(row.level)) return;
    setRows((l) => [row, ...l.filter((x) => x.id !== row.id)].slice(0, 8));
  });
  if (!rows.length) return <p className="px-5 py-8 text-center text-sm text-slate-500">Belum ada aktivitas.</p>;
  return (
    <ul className="divide-y divide-slate-100 dark:divide-slate-800">
      {rows.map((r) => {
        const ui = LEVEL_UI[r.level] || LEVEL_UI.success;
        return (
          <li key={r.id} className="flex items-start gap-3 px-5 py-3">
            <ui.icon className={`mt-0.5 h-4 w-4 shrink-0 ${ui.tone}`} />
            <div className="min-w-0 flex-1">
              <p className="break-words text-sm text-slate-700 dark:text-slate-200">{r.message}</p>
              <p className="mt-0.5 text-xs text-slate-400">{r.scope} · {fmtTime(r.created_at)}</p>
            </div>
          </li>
        );
      })}
    </ul>
  );
}

export default function Dashboard() {
  const stats = useFetch('/api/stats', { interval: 8000 });
  const bots = useFetch('/api/bots', { interval: 8000 });
  useSocketEvent('bot:state', () => { stats.reload(); bots.reload(); });

  if (stats.loading || bots.loading) return <Spinner />;
  if (stats.error) return <ErrorBox>{stats.error}</ErrorBox>;
  const s = stats.data;

  return (
    <>
      <PageHeader
        title="Dashboard"
        subtitle="Ringkasan semua bot WhatsApp Anda."
        actions={<Link to="/bots/new"><Button><Plus className="h-4 w-4" /> Create New Bot</Button></Link>}
      />
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4 lg:gap-4">
        <Stat label="Total bot" value={fmtNumber(s.totalBots)} icon={Bot} />
        <Stat label="Bot aktif" value={fmtNumber(s.activeBots)} sub="Status Connected" icon={CheckCircle2} />
        <Stat label="Bot offline" value={fmtNumber(s.offlineBots)} icon={WifiOff} />
        <Stat label="Pesan masuk" value={fmtNumber(s.messagesIn)} sub={`${fmtNumber(s.messagesOut)} pesan keluar`} icon={MessageSquare} />
      </div>

      <div className="mt-6 grid gap-6 lg:grid-cols-5">
        <section className="lg:col-span-3">
          <h2 className="mb-3 font-semibold text-slate-900 dark:text-white">Bot Anda</h2>
          {bots.data.length === 0 ? (
            <Card><Empty icon={Bot} title="Belum ada bot" text="Buat bot pertama Anda dalam beberapa langkah. Tanpa coding." action={<Link to="/bots/new"><Button><Plus className="h-4 w-4" /> Create New Bot</Button></Link>} /></Card>
          ) : (
            <div className="space-y-2.5">
              {bots.data.map((b) => (
                <Link key={b.id} to={`/bots/${b.id}`} className="block">
                  <Card className="flex items-center gap-4 p-4 transition-colors hover:border-brand-300 dark:hover:border-brand-500/50">
                    <div className="rounded-xl bg-brand-50 p-2.5 text-brand-600 dark:bg-brand-500/10 dark:text-brand-300"><Bot className="h-5 w-5" /></div>
                    <div className="min-w-0 flex-1">
                      <p className="truncate font-medium text-slate-900 dark:text-white">{b.name}</p>
                      <p className="truncate font-mono text-xs text-slate-500 dark:text-slate-400">{b.phone}</p>
                    </div>
                    <div className="hidden text-right text-xs text-slate-500 sm:block">{fmtNumber(b.msg_in)} masuk · {fmtNumber(b.msg_out)} keluar</div>
                    <StatusBadge status={b.state.status} />
                  </Card>
                </Link>
              ))}
            </div>
          )}
          {s.externalTotal > 0 && (
            <p className="mt-3 text-sm text-slate-500 dark:text-slate-400">
              Project upload: <Link className="text-brand-600 hover:underline dark:text-brand-400" to="/external">{s.externalTotal} project</Link>, <Badge tone={s.externalRunning ? 'green' : 'slate'}>{s.externalRunning} berjalan</Badge>
            </p>
          )}
        </section>
        <section className="lg:col-span-2">
          <h2 className="mb-3 font-semibold text-slate-900 dark:text-white">Aktivitas terbaru</h2>
          <Card className="overflow-hidden"><Activity /></Card>
        </section>
      </div>

      <Card className="mt-6 flex flex-col items-center gap-5 p-5 sm:flex-row sm:items-center sm:p-6">
        <Link to="/support" aria-label="Lihat QRIS ukuran penuh" className="shrink-0">
          <img src="/qris.jpg" alt="QRIS Raesya Studio" className="h-44 w-auto rounded-xl border border-slate-200 bg-white dark:border-slate-700" />
        </Link>
        <div className="text-center sm:text-left">
          <h2 className="flex items-center justify-center gap-2 font-semibold text-slate-900 dark:text-white sm:justify-start"><Heart className="h-5 w-5 text-brand-600" /> Dukung pengembangan RaesyaCode</h2>
          <p className="mt-2 text-sm text-slate-600 dark:text-slate-300">RaesyaCode gratis dan open-source. Jika bermanfaat, dukunganmu membantu developer membeli peralatan yang lebih baik dan membuat lebih banyak proyek yang berguna. Sepenuhnya sukarela.</p>
          <Link to="/support" className="mt-3 inline-block"><Button variant="secondary" size="sm">Lihat QRIS</Button></Link>
        </div>
      </Card>
    </>
  );
}
