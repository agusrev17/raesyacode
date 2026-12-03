import { Link } from 'react-router-dom';
import { Heart } from 'lucide-react';
import { Card, Notice, PageHeader } from '../components/ui.jsx';
import Logo from '../components/Logo.jsx';

const STACK = ['React + Vite', 'Node.js + Express', 'Baileys', 'SQLite', 'Tailwind CSS', 'Socket.IO', 'Multer', 'Lucide'];

export default function About() {
  return (
    <div className="mx-auto max-w-2xl">
      <PageHeader title="About" />
      <Card className="p-6 sm:p-8">
        <Logo size={56} />
        <h2 className="mt-4 text-2xl font-semibold tracking-tight text-slate-900 dark:text-white">RaesyaCode</h2>
        <p className="mt-1 text-brand-600 dark:text-brand-400">Your WhatsApp Bot, Without Coding.</p>
        <div className="mt-5 space-y-3 text-slate-700 dark:text-slate-300">
          <p>RaesyaCode is an open-source WhatsApp Bot management platform developed by RaesyaStudio.</p>
          <p>Built to make WhatsApp automation accessible to everyone.</p>
        </div>
        <div className="mt-6 flex flex-wrap gap-2">
          {STACK.map((s) => <span key={s} className="rounded-full bg-slate-100 px-3 py-1 text-xs font-medium text-slate-600 dark:bg-slate-800 dark:text-slate-300">{s}</span>)}
        </div>
        <Link to="/support" className="mt-6 inline-flex items-center gap-2 rounded-xl bg-brand-50 px-4 py-2.5 text-sm font-medium text-brand-700 hover:bg-brand-100 dark:bg-brand-500/10 dark:text-brand-300"><Heart className="h-4 w-4" /> Dukung developer lewat QRIS</Link>
        <div className="mt-6"><Notice>RaesyaCode memakai Baileys, library tidak resmi. Tidak berafiliasi dengan WhatsApp/Meta. Nomor yang dipakai otomatisasi bisa dibatasi atau diblokir. Gunakan dengan bijak dan jangan untuk spam.</Notice></div>
      </Card>
    </div>
  );
}
