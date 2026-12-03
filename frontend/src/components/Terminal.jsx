import { useEffect, useRef, useState } from 'react';
import { Eraser, Terminal as TerminalIcon } from 'lucide-react';
import { api } from '../lib/api.js';
import { useSocketEvent } from '../lib/hooks.js';
import { fmtTime } from '../lib/format.js';
import { cx } from './ui.jsx';

const COLORS = {
  info: 'text-slate-300',
  success: 'text-emerald-400',
  warn: 'text-amber-300',
  error: 'text-red-400',
  in: 'text-sky-300',
  out: 'text-violet-300',
};
const TAGS = { info: 'INFO', success: 'OK', warn: 'WARN', error: 'ERR', in: 'IN', out: 'OUT' };
const MAX_LINES = 400;

// scope: 'bot:1' | 'ext:2' | 'system' | null (semua)
export default function Terminal({ scope = null, title = 'Log realtime', height = 'h-72', showScope = false }) {
  const [lines, setLines] = useState([]);
  const box = useRef(null);
  const stick = useRef(true);

  useEffect(() => {
    let alive = true;
    setLines([]);
    api.get(`/api/logs?limit=200${scope ? `&scope=${encodeURIComponent(scope)}` : ''}`)
      .then((rows) => alive && setLines(rows))
      .catch(() => {});
    return () => { alive = false; };
  }, [scope]);

  useSocketEvent('log', (row) => {
    if (scope && row.scope !== scope) return;
    setLines((l) => (l.some((x) => x.id === row.id) ? l : [...l.slice(-(MAX_LINES - 1)), row]));
  });

  useEffect(() => {
    const el = box.current;
    if (el && stick.current) el.scrollTop = el.scrollHeight;
  }, [lines]);

  const onScroll = () => {
    const el = box.current;
    stick.current = el.scrollHeight - el.scrollTop - el.clientHeight < 40;
  };

  return (
    <div className="overflow-hidden rounded-2xl border border-slate-800 bg-slate-950">
      <div className="flex items-center justify-between border-b border-slate-800 px-4 py-2.5">
        <span className="flex items-center gap-2 text-sm font-medium text-slate-300"><TerminalIcon className="h-4 w-4" /> {title}</span>
        <button onClick={() => setLines([])} className="flex items-center gap-1.5 rounded-lg px-2 py-1 text-xs text-slate-400 hover:bg-slate-800 hover:text-slate-200">
          <Eraser className="h-3.5 w-3.5" /> Bersihkan tampilan
        </button>
      </div>
      <div ref={box} onScroll={onScroll} className={cx('overflow-y-auto px-4 py-3 font-mono text-[12.5px] leading-relaxed', height)}>
        {lines.length === 0 && <p className="text-slate-500">Belum ada log. Aktivitas akan muncul di sini secara realtime.</p>}
        {lines.map((l) => (
          <div key={l.id} className="flex gap-2 whitespace-pre-wrap break-words">
            <span className="shrink-0 text-slate-600">{fmtTime(l.created_at)}</span>
            <span className={cx('w-9 shrink-0', COLORS[l.level])}>{TAGS[l.level] || l.level}</span>
            {showScope && <span className="shrink-0 text-slate-500">[{l.scope}]</span>}
            <span className={COLORS[l.level]}>{l.message}</span>
          </div>
        ))}
      </div>
    </div>
  );
}
