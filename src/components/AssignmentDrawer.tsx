import { CheckCircle2, KeyRound, PawPrint, X } from 'lucide-react';
import type { AppState, CandidateEvaluation } from '../types/operations';
import { evaluateCandidatesForVisit } from '../domain/schedulingEngine';
import { fmtDuration, toHHMM, visitEnd } from '../domain/timeUtils';

interface Props { visitId: string; state: AppState; onAssign: (visitId: string, cleanerId: string) => void; onClose: () => void; }
export default function AssignmentDrawer({ visitId, state, onAssign, onClose }: Props) {
  const v = state.visits.find(x => x.id === visitId);
  if (!v) return null;
  const list = evaluateCandidatesForVisit(v, state.cleaners, state.visits);
  const Card = ({ e }: { e: CandidateEvaluation }) => {
    const tier = e.isHardBlocked ? 'blocked' : e.score >= 80 ? 'rec' : 'maybe';
    const frame = { blocked: 'border-slate-200 bg-slate-50 opacity-70', rec: 'border-emerald-400 bg-emerald-50', maybe: 'border-amber-300 bg-amber-50' }[tier];
    const badge = { blocked: 'bg-red-100 text-red-700', rec: 'bg-emerald-600 text-white', maybe: 'bg-amber-200 text-amber-900' }[tier];
    return (
      <li className={`rounded-lg border p-3 text-sm ${frame}`}>
        <div className="flex items-center justify-between"><b>{e.cleaner.name}</b>
          <span className={`rounded px-2 py-0.5 text-xs font-semibold ${badge}`}>{tier === 'blocked' ? 'Estetty' : `${tier === 'rec' ? 'Suositeltu' : 'Mahdollinen varauksin'} · ${e.score} p`}</span></div>
        <ul className="mt-1 space-y-0.5 text-xs">
          {e.blockReasons.map(r => <li key={r} className="text-red-700">✕ {r}</li>)}
          {e.warnings.map(r => <li key={r} className="text-amber-800">⚠ {r}</li>)}
          {e.positives.map(r => <li key={r} className="text-emerald-800">✓ {r}</li>)}</ul>
        <button disabled={e.isHardBlocked} onClick={() => onAssign(v.id, e.cleaner.id)}
          className="mt-2 flex items-center gap-1 rounded bg-indigo-600 px-3 py-1 text-xs font-medium text-white enabled:hover:bg-indigo-700 disabled:cursor-not-allowed disabled:bg-slate-300"><CheckCircle2 size={13} />Valitse tekijä</button>
      </li>);
  };
  return (
    <aside role="dialog" aria-label="Keikan osoitus" className="fixed inset-y-0 right-0 z-20 w-full max-w-md overflow-y-auto border-l border-slate-300 bg-white p-4 shadow-2xl">
      <div className="mb-3 flex items-start justify-between">
        <h2 className="text-lg font-bold">{v.assignedCleanerId ? 'Vaihda tekijä' : 'Etsi tekijä / korvaaja'}</h2>
        <button onClick={onClose} aria-label="Sulje"><X /></button></div>
      <div className="mb-4 rounded-lg bg-slate-50 p-3 text-sm">
        <b>{v.customerName}</b> · {v.customerPhone}<br />{v.address}, {v.district}<br />
        {toHHMM(v.startMinutes)}–{toHHMM(visitEnd(v))} ({fmtDuration(v.durationMinutes)}) · {v.serviceType}
        <div className="mt-1 flex flex-wrap gap-3 text-xs text-slate-600">
          {v.hasPets && <span className="flex items-center gap-1"><PawPrint size={12} />{v.petInfo ?? 'Lemmikkejä'}</span>}
          <span className="flex items-center gap-1"><KeyRound size={12} />{v.accessMethod}: {v.accessNote}</span></div>
        {v.previousCleanerName && <div className="mt-1 text-xs text-red-700">Aiempi tekijä: {v.previousCleanerName} (sairastapaus)</div>}
      </div>
      <ul className="space-y-2">{list.map(e => <Card key={e.cleaner.id} e={e} />)}</ul>
    </aside>);
}
