import { useEffect, useState } from 'react';
import { NavLink, Outlet, useLocation } from 'react-router-dom';
import { Activity, Heart, Info, LayoutDashboard, Menu, Moon, PackageOpen, Plus, Settings, Sun, Terminal, X } from 'lucide-react';
import Logo from './Logo.jsx';
import { cx } from './ui.jsx';
import { applyTheme, getTheme, setTheme } from '../lib/theme.js';

const NAV = [
  { to: '/', label: 'Dashboard', icon: LayoutDashboard, end: true },
  { to: '/bots/new', label: 'Create Bot', icon: Plus },
  { to: '/external', label: 'Upload Bot', icon: PackageOpen },
  { to: '/monitor', label: 'Monitor', icon: Terminal },
  { to: '/settings', label: 'Settings', icon: Settings },
  { to: '/about', label: 'About', icon: Info },
  { to: '/support', label: 'Dukung Developer', icon: Heart },
];

function Toaster() {
  const [items, setItems] = useState([]);
  useEffect(() => {
    const on = (e) => {
      const t = e.detail;
      setItems((l) => [...l.slice(-3), t]);
      setTimeout(() => setItems((l) => l.filter((x) => x.id !== t.id)), 4500);
    };
    window.addEventListener('raesya-toast', on);
    return () => window.removeEventListener('raesya-toast', on);
  }, []);
  const tone = { success: 'border-emerald-300 dark:border-emerald-500/40', error: 'border-red-300 dark:border-red-500/40', info: 'border-slate-200 dark:border-slate-700' };
  return (
    <div className="pointer-events-none fixed inset-x-0 bottom-4 z-[60] flex flex-col items-center gap-2 px-4" aria-live="polite">
      {items.map((t) => (
        <div key={t.id} className={cx('pointer-events-auto max-w-md animate-pop rounded-xl border bg-white px-4 py-3 text-sm text-slate-800 shadow-lg dark:bg-slate-900 dark:text-slate-100', tone[t.type] || tone.info)}>
          {t.message}
        </div>
      ))}
    </div>
  );
}

export default function Layout() {
  const [open, setOpen] = useState(false);
  const [theme, setT] = useState(getTheme());
  const loc = useLocation();

  useEffect(() => setOpen(false), [loc.pathname]);
  useEffect(() => {
    const sync = () => { setT(getTheme()); applyTheme(getTheme()); };
    const mq = window.matchMedia('(prefers-color-scheme: dark)');
    window.addEventListener('themechange', sync);
    mq.addEventListener('change', sync);
    return () => { window.removeEventListener('themechange', sync); mq.removeEventListener('change', sync); };
  }, []);

  const isDark = document.documentElement.classList.contains('dark');
  const nav = (
    <nav className="flex flex-col gap-1 p-3">
      {NAV.map(({ to, label, icon: Icon, end }) => (
        <NavLink
          key={to}
          to={to}
          end={end}
          className={({ isActive }) =>
            cx('flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-colors',
              isActive ? 'bg-brand-50 text-brand-700 dark:bg-brand-500/10 dark:text-brand-300' : 'text-slate-600 hover:bg-slate-100 dark:text-slate-400 dark:hover:bg-slate-800')
          }
        >
          <Icon className="h-[18px] w-[18px]" />
          {label}
        </NavLink>
      ))}
    </nav>
  );

  const themeBtn = (
    <button
      onClick={() => setTheme(isDark ? 'light' : 'dark')}
      aria-label={isDark ? 'Ganti ke tema terang' : 'Ganti ke tema gelap'}
      data-theme={theme}
      className="rounded-xl p-2 text-slate-500 hover:bg-slate-100 dark:text-slate-400 dark:hover:bg-slate-800"
    >
      {isDark ? <Sun className="h-5 w-5" /> : <Moon className="h-5 w-5" />}
    </button>
  );

  return (
    <div className="min-h-screen lg:pl-64">
      <aside className="fixed inset-y-0 left-0 z-30 hidden w-64 flex-col border-r border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900 lg:flex">
        <div className="flex h-16 items-center px-5"><Logo withText /></div>
        {nav}
        <div className="mt-auto flex items-center justify-between border-t border-slate-100 p-3 dark:border-slate-800">
          <span className="flex items-center gap-2 px-2 text-xs text-slate-500"><Activity className="h-4 w-4" /> Local · localhost</span>
          {themeBtn}
        </div>
      </aside>

      <header className="sticky top-0 z-20 flex h-14 items-center justify-between border-b border-slate-200 bg-white/90 px-4 backdrop-blur dark:border-slate-800 dark:bg-slate-900/90 lg:hidden">
        <button onClick={() => setOpen(true)} aria-label="Buka menu" className="rounded-xl p-2 text-slate-600 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800"><Menu className="h-5 w-5" /></button>
        <Logo withText size={28} />
        {themeBtn}
      </header>

      {open && (
        <div className="fixed inset-0 z-40 lg:hidden" onClick={() => setOpen(false)}>
          <div className="absolute inset-0 bg-slate-900/50" />
          <aside className="absolute inset-y-0 left-0 w-72 animate-pop bg-white dark:bg-slate-900" onClick={(e) => e.stopPropagation()}>
            <div className="flex h-14 items-center justify-between px-5">
              <Logo withText size={28} />
              <button onClick={() => setOpen(false)} aria-label="Tutup menu" className="rounded-lg p-1.5 text-slate-500"><X className="h-5 w-5" /></button>
            </div>
            {nav}
          </aside>
        </div>
      )}

      <main className="mx-auto max-w-6xl px-4 py-6 sm:px-6 lg:py-8">
        <div key={loc.pathname} className="animate-enter"><Outlet /></div>
      </main>
      <Toaster />
    </div>
  );
}
