import { useState } from 'react';
import { Check, Copy, ScrollText } from 'lucide-react';
import type { AuditEvent } from '../types/operations';
export default function AuditLogPanel({ audit }: { audit: AuditEvent[] }) {
  const [copied, setCopied] = useState<string | null>(null);
  const copy = async (e: AuditEvent) => {
    try { await navigator.clipboard.writeText(e.smsDraft ?? ''); } catch { /* leikepöytä ei käytettävissä */ }
    setCopied(e.id); setTimeout(() => setCopied(null), 1500);
  };
  return (
    <section aria-label="Muutosloki" className="rounded-xl border border-slate-200 bg-white p-3">
      <h2 className="mb-2 flex items-center gap-2 text-sm font-semibold"><ScrollText size={16} />Muutosloki ja asiakasviestit</h2>
      {audit.length === 0 ? <p className="text-sm text-slate-500">Ei muutoksia vielä.</p> : (
        <ul className="space-y-2">{audit.map(e => (
          <li key={e.id} className="border-l-2 border-indigo-400 pl-2 text-sm">
            <span className="text-xs font-mono text-slate-500">{e.timestamp}</span> {e.summary}
            {e.smsDraft && <div className="mt-1 rounded-md bg-slate-50 p-2 text-xs"><p className="italic">{e.smsDraft}</p>
              <button onClick={() => copy(e)} className="mt-1 flex items-center gap-1 font-medium text-indigo-700">
                {copied === e.id ? <><Check size={12} />Kopioitu</> : <><Copy size={12} />Kopioi SMS</>}</button></div>}
          </li>))}</ul>)}
    </section>);
}
