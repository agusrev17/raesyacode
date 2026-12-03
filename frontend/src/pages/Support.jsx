import { Download, Heart } from 'lucide-react';
import { Button, Card, PageHeader } from '../components/ui.jsx';

export default function Support() {
  return (
    <div className="mx-auto max-w-2xl">
      <PageHeader title="Dukung Developer" subtitle="RaesyaCode gratis dan open-source, selamanya." />
      <Card className="p-6 sm:p-8">
        <div className="mb-4 inline-flex rounded-2xl bg-brand-50 p-3 text-brand-600 dark:bg-brand-500/10 dark:text-brand-300"><Heart className="h-6 w-6" /></div>
        <div className="space-y-3 text-slate-700 dark:text-slate-300">
          <p>Terima kasih sudah memakai RaesyaCode. Aplikasi ini dibuat dan dirawat oleh satu developer dengan perangkat yang masih terbatas.</p>
          <p>Jika RaesyaCode bermanfaat untuk Anda, dukungan lewat QRIS di bawah akan dipakai untuk membeli peralatan yang lebih baik dan membuat lebih banyak proyek open-source yang berguna.</p>
          <p className="text-sm text-slate-500 dark:text-slate-400">Sepenuhnya sukarela. Semua fitur tetap bisa dipakai tanpa donasi. Dukungan lain seperti memberi bintang di GitHub, melaporkan bug, atau membagikan ke teman juga sangat berarti.</p>
        </div>
        <div className="mt-6 flex flex-col items-center">
          <img src="/qris.jpg" alt="QRIS Raesya Studio" className="w-full max-w-sm rounded-2xl border border-slate-200 bg-white dark:border-slate-700" />
          <p className="mt-3 text-center text-xs text-slate-500 dark:text-slate-400">Scan dengan aplikasi bank atau e-wallet yang mendukung QRIS. Atas nama Raesya Studio.</p>
          <a href="/qris.jpg" download="QRIS-Raesya-Studio.jpg" className="mt-3"><Button variant="secondary" size="sm"><Download className="h-4 w-4" /> Simpan gambar QRIS</Button></a>
        </div>
      </Card>
    </div>
  );
}
