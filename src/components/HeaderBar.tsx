import { RotateCcw, Sparkles } from 'lucide-react';
import type { Cleaner, CleaningVisit, Role } from '../types/operations';
import { workMinutes } from '../domain/schedulingEngine';

interface Props { cleaners: Cleaner[]; visits: CleaningVisit[]; role: Role; setRole: (r: Role) => void; onReset: () => void; }
export default function HeaderBar({ cleaners, visits, role, setRole, onReset }: Props) {
  const confirmed = visits.filter(v => v.assignedCleanerId && v.status !== 'needs_reassignment').length;
  const todo = visits.filter(v => !v.assignedCleanerId).length;
  const active = cleaners.filter(c => c.status === 'active');
  const load = active.length ? Math.round(active.reduce((s, c) => s + workMinutes(c.id, visits) / c.maxDailyWorkMinutes, 0) / active.length * 100) : 0;
  const Kpi = ({ label, value, alert }: { label: string; value: string; alert?: boolean }) => (
    <div className={`rounded-lg border px-3 py-1.5 ${alert ? 'border-orange-400 bg-orange-100 text-orange-900' : 'border-slate-200 bg-white'}`}>
      <div className="text-[11px] text-slate-500">{label}</div><div className="text-lg font-bold leading-tight">{value}</div></div>);
  const seg = (r: Role, label: string) => (
    <button onClick={() => setRole(r)} aria-pressed={role === r}
      className={`px-3 py-1.5 text-sm font-medium ${role === r ? 'bg-indigo-600 text-white' : 'bg-white text-slate-700 hover:bg-slate-100'}`}>{label}</button>);
  return (
    <header className="flex flex-wrap items-center gap-3 border-b border-slate-200 bg-white px-4 py-3">
      <div className="mr-auto flex items-center gap-2"><Sparkles className="text-indigo-600" aria-hidden />
        <div><h1 className="text-lg font-bold">Kotova Työnjohto</h1><p className="text-xs text-slate-500">Päivittäinen vuoro-ohjaus ja poikkeustilanteet</p></div></div>
      <Kpi label="Keikat yhteensä" value={String(visits.length)} />
      <Kpi label="Vahvistetut" value={String(confirmed)} />
      <Kpi label="Vaatii toimenpiteitä" value={String(todo)} alert={todo > 0} />
      <Kpi label="Tiimin kuormitus" value={`${load} %`} />
      <div className="flex overflow-hidden rounded-lg border border-slate-300" role="group" aria-label="Näkymän valinta">
        {seg('supervisor', 'Työnjohtajan näkymä')}{seg('cleaner', 'Siivoojan mobiilinäkymä')}</div>
      <button onClick={onReset} className="flex items-center gap-1 rounded-lg border border-slate-300 px-3 py-1.5 text-sm hover:bg-slate-100"><RotateCcw size={15} />Palauta demo-data</button>
    </header>);
}
