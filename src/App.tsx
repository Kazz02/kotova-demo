import { useEffect, useReducer, useState } from 'react';
import type { Action, AppState, AuditEvent, Role } from './types/operations';
import { initialState } from './data/mockData';
import { generateCustomerSms } from './domain/schedulingEngine';
import { toHHMM } from './domain/timeUtils';
import HeaderBar from './components/HeaderBar';
import DemoGuideBanner from './components/DemoGuideBanner';
import SupervisorBoard from './components/SupervisorBoard';
import AssignmentDrawer from './components/AssignmentDrawer';
import CleanerMobileView from './components/CleanerMobileView';

const KEY = 'kotova-tyonjohto-v2';
const stamp = () => { const d = new Date(); return toHHMM(d.getHours() * 60 + d.getMinutes()); };
const ev = (type: AuditEvent['type'], summary: string, smsDraft?: string): AuditEvent => ({ id: crypto.randomUUID(), timestamp: stamp(), type, summary, smsDraft });

export function reducer(s: AppState, a: Action): AppState {
  switch (a.type) {
    case 'sick': {
      const c = s.cleaners.find(x => x.id === a.cleanerId);
      if (!c || c.status === 'sick') return s;
      const hit = (v: AppState['visits'][number]) => v.assignedCleanerId === c.id && v.status !== 'completed';
      const n = s.visits.filter(hit).length;
      return { ...s, cleaners: s.cleaners.map(x => x.id === c.id ? { ...x, status: 'sick' } : x),
        visits: s.visits.map(v => hit(v) ? { ...v, assignedCleanerId: null, status: 'needs_reassignment', previousCleanerName: c.name } : v),
        audit: [ev('sick_leave', `${c.name} ilmoitettu sairaaksi. ${n} keikkaa siirretty paikattavaksi.`), ...s.audit] };
    }
    case 'unsick':
      return { ...s, cleaners: s.cleaners.map(x => x.id === a.cleanerId ? { ...x, status: 'active' } : x) };
    case 'assign': {
      const v = s.visits.find(x => x.id === a.visitId), c = s.cleaners.find(x => x.id === a.cleanerId);
      if (!v || !c) return s;
      const replaced = Boolean(v.previousCleanerName);
      const sms = replaced ? generateCustomerSms(v, c) : undefined;
      return { ...s, visits: s.visits.map(x => x.id === v.id ? { ...x, assignedCleanerId: c.id, status: replaced ? 'reassigned' : 'scheduled' } : x),
        audit: [ev(replaced ? 'reassigned' : 'assigned', `Keikka "${v.customerName}" (${toHHMM(v.startMinutes)}) osoitettu: ${c.name}.`, sms), ...s.audit] };
    }
    case 'complete': {
      const v = s.visits.find(x => x.id === a.visitId);
      if (!v) return s;
      const c = s.cleaners.find(x => x.id === v.assignedCleanerId);
      return { ...s, visits: s.visits.map(x => x.id === v.id ? { ...x, status: 'completed', checklist: x.checklist.map(i => ({ ...i, done: true })) } : x),
        audit: [ev('completed', `${c?.name ?? 'Siivooja'} kuittasi keikan "${v.customerName}" valmiiksi.`), ...s.audit] };
    }
    case 'toggleCheck':
      return { ...s, visits: s.visits.map(v => v.id === a.visitId ? { ...v, checklist: v.checklist.map(i => i.id === a.itemId ? { ...i, done: !i.done } : i) } : v) };
    case 'reset': return initialState();
  }
}
function load(): AppState {
  try {
    const p = JSON.parse(localStorage.getItem(KEY) ?? 'null') as AppState | null;
    if (p && Array.isArray(p.cleaners) && Array.isArray(p.visits) && Array.isArray(p.audit)) return p;
  } catch { /* käytetään alkutilaa */ }
  return initialState();
}

export default function App() {
  const [state, dispatch] = useReducer(reducer, undefined, load);
  const [role, setRole] = useState<Role>('supervisor');
  const [open, setOpen] = useState<string | null>(null);
  const [guide, setGuide] = useState(true);
  useEffect(() => { try { localStorage.setItem(KEY, JSON.stringify(state)); } catch { /* ei tallennusta */ } }, [state]);
  const reset = () => { try { localStorage.removeItem(KEY); } catch { /* ohitetaan */ } dispatch({ type: 'reset' }); setOpen(null); };
  return (
    <div className="min-h-screen bg-slate-50 text-slate-800">
      <HeaderBar cleaners={state.cleaners} visits={state.visits} role={role} setRole={setRole} onReset={reset} />
      {guide && <DemoGuideBanner onClose={() => setGuide(false)} />}
      {role === 'supervisor' ? <SupervisorBoard state={state} dispatch={dispatch} onVisit={setOpen} /> : <CleanerMobileView state={state} dispatch={dispatch} />}
      {open && <AssignmentDrawer visitId={open} state={state} onClose={() => setOpen(null)}
        onAssign={(visitId, cleanerId) => { dispatch({ type: 'assign', visitId, cleanerId }); setOpen(null); }} />}
    </div>);
}
