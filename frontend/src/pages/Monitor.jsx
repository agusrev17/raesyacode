import { useState } from 'react';
import { PageHeader, Select } from '../components/ui.jsx';
import Terminal from '../components/Terminal.jsx';
import { useFetch } from '../lib/hooks.js';

export default function Monitor() {
  const bots = useFetch('/api/bots');
  const ext = useFetch('/api/external');
  const [scope, setScope] = useState('');

  return (
    <>
      <PageHeader
        title="Monitor"
        subtitle="Log semua bot dan project secara realtime."
        actions={
          <Select value={scope} onChange={(e) => setScope(e.target.value)} aria-label="Filter log" className="min-w-48">
            <option value="">Semua log</option>
            <option value="system">Sistem</option>
            {(bots.data || []).map((b) => <option key={b.id} value={`bot:${b.id}`}>Bot: {b.name}</option>)}
            {(ext.data || []).map((p) => <option key={p.id} value={`ext:${p.id}`}>Project: {p.name}</option>)}
          </Select>
        }
      />
      <Terminal scope={scope || null} showScope={!scope} height="h-[60vh]" title={scope ? scope : 'Semua log'} />
    </>
  );
}
