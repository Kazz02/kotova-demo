import { useState } from 'react';
import { Check, KeyRound, MapPin, PawPrint, Car } from 'lucide-react';
import type { Action, AppState } from '../types/operations';
import { cleanerVisits } from '../domain/schedulingEngine';
import { travelMinutes } from '../data/travelMatrix';
import { fmtDuration, toHHMM, visitEnd } from '../domain/timeUtils';

export default function CleanerMobileView({ state, dispatch }: { state: AppState; dispatch: (a: Action) => void }) {
  const [id, setId] = useState(state.cleaners[0].id);
  const cleaner = state.cleaners.find(c => c.id === id)!;
  const mine = cleanerVisits(id, state.visits);
  return (
    <div className="mx-auto my-4 w-full max-w-[420px] rounded-[2rem] border-4 border-slate-800 bg-slate-50 p-3 shadow-xl">
      <select aria-label="Valitse siivooja" value={id} onChange={e => setId(e.target.value)} className="mb-3 w-full rounded-lg border border-slate-300 bg-white p-2 text-sm">
        {state.cleaners.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}</select>
      <h2 className="mb-2 font-bold">Päiväohjelma, {mine.length} keikkaa</h2>
      {cleaner.status === 'sick' && <p className="mb-2 rounded bg-red-100 p-2 text-sm text-red-800">Sinut on merkitty sairaaksi. Päivän keikat on siirretty muille.</p>}
      {mine.length === 0 && cleaner.status !== 'sick' && <p className="text-sm text-slate-500">Ei keikkoja tälle päivälle.</p>}
      <ul>{mine.map((v, i) => {
        const prev = mine[i - 1];
        return (
          <li key={v.id}>
            {prev && <div className="my-1 flex items-center justify-center gap-1 text-xs text-slate-500"><Car size={12} />Siirtymä {travelMinutes(prev.district, v.district)} min ({prev.district} → {v.district})</div>}
            <article className={`rounded-xl border bg-white p-3 text-sm ${v.status === 'completed' ? 'border-emerald-400 opacity-75' : 'border-slate-200'}`}>
              <div className="flex justify-between font-semibold"><span>{toHHMM(v.startMinutes)}–{toHHMM(visitEnd(v))}</span><span>{fmtDuration(v.durationMinutes)}</span></div>
              <div>{v.customerName} · {v.serviceType}</div>
              <div className="flex items-center gap-1 text-xs text-slate-600"><MapPin size={12} />{v.address}, {v.district}</div>
              <div className="flex items-center gap-1 text-xs text-slate-600"><KeyRound size={12} />{v.accessMethod}: {v.accessNote}</div>
              {v.hasPets && <div className="mt-1 flex items-center gap-1 rounded bg-amber-50 p-1 text-xs text-amber-800"><PawPrint size={12} />Huom! Lemmikki: {v.petInfo}</div>}
              <ul className="mt-2 space-y-1">{v.checklist.map(it => (
                <li key={it.id}><label className="flex items-center gap-2 text-xs"><input type="checkbox" checked={it.done} disabled={v.status === 'completed'}
                  onChange={() => dispatch({ type: 'toggleCheck', visitId: v.id, itemId: it.id })} />{it.label}</label></li>))}</ul>
              {v.status === 'completed' ? <p className="mt-2 flex items-center gap-1 text-xs font-semibold text-emerald-700"><Check size={13} />Valmis</p>
                : <button onClick={() => dispatch({ type: 'complete', visitId: v.id })} className="mt-2 w-full rounded-lg bg-emerald-600 py-2 text-sm font-semibold text-white hover:bg-emerald-700">Merkitse keikka valmiiksi</button>}
            </article>
          </li>);
      })}</ul>
    </div>);
}
