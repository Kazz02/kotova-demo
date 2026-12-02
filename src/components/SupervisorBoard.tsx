import { AlertTriangle, UserSearch } from 'lucide-react';
import type { Action, AppState } from '../types/operations';
import { toHHMM, visitEnd } from '../domain/timeUtils';
import CleanerTimelineRow, { DAY_END, DAY_START } from './CleanerTimelineRow';
import AuditLogPanel from './AuditLogPanel';

interface Props { state: AppState; dispatch: (a: Action) => void; onVisit: (id: string) => void; }
export default function SupervisorBoard({ state, dispatch, onVisit }: Props) {
  const todo = state.visits.filter(v => !v.assignedCleanerId);
  const hours = Array.from({ length: 9 }, (_, i) => 480 + i * 60);
  return (
    <div className="grid gap-4 p-4 lg:grid-cols-[340px_1fr]">
      <aside className="space-y-4">
        <section aria-label="Toimenpidelista" className="rounded-xl border border-slate-200 bg-white p-3">
          <h2 className="mb-2 flex items-center gap-2 text-sm font-semibold"><AlertTriangle size={16} className="text-orange-600" />Avoimet ja paikkausta vaativat ({todo.length})</h2>
          {todo.length === 0 && <p className="text-sm text-slate-500">Kaikilla keikoilla on tekijä.</p>}
          <ul className="space-y-2">{todo.map(v => (
            <li key={v.id} className={`rounded-lg border p-2 text-sm ${v.status === 'needs_reassignment' ? 'border-red-300 bg-red-50' : 'border-amber-300 bg-amber-50'}`}>
              <div className="font-semibold">{toHHMM(v.startMinutes)}–{toHHMM(visitEnd(v))} · {v.customerName}</div>
              <div className="text-xs text-slate-600">{v.district} · {v.serviceType}{v.previousCleanerName ? ` · Sairastunut: ${v.previousCleanerName}` : ' · Avoin lisäkeikka'}</div>
              <button onClick={() => onVisit(v.id)} className="mt-2 flex items-center gap-1 rounded bg-indigo-600 px-2 py-1 text-xs font-medium text-white hover:bg-indigo-700"><UserSearch size={13} />Etsi tekijä / korvaaja</button>
            </li>))}</ul>
        </section>
        <AuditLogPanel audit={state.audit} />
      </aside>
      <section aria-label="Tiimin päiväaikajana" className="overflow-x-auto rounded-xl border border-slate-200 bg-white">
        <div className="min-w-[900px]">
          <div className="flex border-b border-slate-200 bg-slate-50 text-xs text-slate-500">
            <div className="w-60 shrink-0 p-2 font-semibold">Tiimin päiväaikajana 07:30–17:00</div>
            <div className="relative h-8 flex-1">{hours.map(m => <span key={m} style={{ left: `${((m - DAY_START) / (DAY_END - DAY_START)) * 100}%` }} className="absolute top-2 -translate-x-1/2">{toHHMM(m)}</span>)}</div>
          </div>
          {state.cleaners.map(c => (
            <CleanerTimelineRow key={c.id} cleaner={c} visits={state.visits} onVisit={onVisit}
              onSick={() => dispatch({ type: 'sick', cleanerId: c.id })} onUnsick={() => dispatch({ type: 'unsick', cleanerId: c.id })} />))}
        </div>
      </section>
    </div>);
}
