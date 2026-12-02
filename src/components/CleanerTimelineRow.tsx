import { KeyRound, PawPrint, Repeat, Thermometer, Undo2 } from 'lucide-react';
import type { Cleaner, CleaningVisit } from '../types/operations';
import { cleanerVisits, workMinutes } from '../domain/schedulingEngine';
import { fmtHours, toHHMM, visitEnd } from '../domain/timeUtils';

export const DAY_START = 450, DAY_END = 1020;
const pct = (m: number) => ((m - DAY_START) / (DAY_END - DAY_START)) * 100;
interface Props { cleaner: Cleaner; visits: CleaningVisit[]; onVisit: (id: string) => void; onSick: () => void; onUnsick: () => void; }
export default function CleanerTimelineRow({ cleaner: c, visits, onVisit, onSick, onUnsick }: Props) {
  const work = workMinutes(c.id, visits), sick = c.status === 'sick';
  const over = work > c.maxDailyWorkMinutes;
  return (
    <div className={`flex border-b border-slate-200 ${sick ? 'bg-red-50' : 'bg-white'}`}>
      <div className="w-60 shrink-0 space-y-1 border-r border-slate-200 p-2 text-xs">
        <div className="flex items-center justify-between"><b className="text-sm">{c.name}</b>
          <span className={`rounded px-1.5 py-0.5 ${sick ? 'bg-red-200 text-red-800' : 'bg-emerald-100 text-emerald-800'}`}>{sick ? 'Sairauspoissaolo' : 'Työvuorossa'}</span></div>
        <div className="text-slate-500">{c.role} · {toHHMM(c.shiftStartMinutes)}–{toHHMM(c.shiftEndMinutes)}</div>
        <div><div className="mb-0.5 flex justify-between"><span>Työaika</span><span className={over ? 'font-bold text-red-600' : ''}>{fmtHours(work)} / {fmtHours(c.maxDailyWorkMinutes)}</span></div>
          <div className="h-1.5 rounded bg-slate-200"><div className={`h-1.5 rounded ${over ? 'bg-red-500' : 'bg-indigo-500'}`} style={{ width: `${Math.min(100, (work / c.maxDailyWorkMinutes) * 100)}%` }} /></div></div>
        <div className="flex flex-wrap gap-1">{c.skills.map(s => <span key={s} className="rounded bg-slate-100 px-1">{s}</span>)}
          {c.petAllergy && <span className="rounded bg-amber-100 px-1 text-amber-800">Lemmikkiallergia</span>}</div>
        {sick ? <button onClick={onUnsick} className="flex items-center gap-1 rounded border px-2 py-1 hover:bg-white"><Undo2 size={12} />Peru poissaolo</button>
          : <button onClick={onSick} className="flex items-center gap-1 rounded border border-red-300 px-2 py-1 text-red-700 hover:bg-red-50"><Thermometer size={12} />Ilmoita sairastapaus</button>}
      </div>
      <div className="relative h-28 flex-1">
        {Array.from({ length: 9 }, (_, i) => 480 + i * 60).map(m => <div key={m} style={{ left: `${pct(m)}%` }} className="absolute inset-y-0 border-l border-slate-100" />)}
        <div style={{ left: `${pct(c.shiftStartMinutes)}%`, width: `${pct(c.shiftEndMinutes) - pct(c.shiftStartMinutes)}%` }} className="absolute bottom-0 h-1 bg-slate-300" />
        {cleanerVisits(c.id, visits).map(v => {
          const tone = v.status === 'completed' ? 'border-emerald-500 bg-emerald-100' : v.status === 'reassigned' ? 'border-amber-500 bg-amber-100' : 'border-indigo-400 bg-indigo-100';
          return (
            <button key={v.id} onClick={() => onVisit(v.id)} title={`${v.customerName} · ${v.serviceType}`}
              style={{ left: `${pct(v.startMinutes)}%`, width: `${pct(visitEnd(v)) - pct(v.startMinutes)}%` }}
              className={`absolute top-2 h-20 overflow-hidden rounded border-l-4 p-1 text-left text-[11px] leading-tight hover:shadow-md ${tone}`}>
              <div className="font-semibold">{toHHMM(v.startMinutes)} {v.customerName}</div>
              <div className="truncate text-slate-600">{v.district} · {v.serviceType}</div>
              <div className="mt-0.5 flex gap-1">{v.hasPets && <PawPrint size={11} />}{c.keysHeld.includes(v.id) && <KeyRound size={11} />}{v.status === 'reassigned' && <Repeat size={11} />}</div>
            </button>);
        })}
      </div>
    </div>);
}
