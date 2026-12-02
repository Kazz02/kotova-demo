import { Lightbulb, X } from 'lucide-react';
export default function DemoGuideBanner({ onClose }: { onClose: () => void }) {
  return (
    <div className="flex items-start gap-3 border-b border-indigo-200 bg-indigo-50 px-4 py-2 text-sm text-indigo-900">
      <Lightbulb size={18} className="mt-0.5 shrink-0" aria-hidden />
      <ol className="flex-1 list-decimal space-y-0.5 pl-4 md:flex md:list-none md:gap-6 md:space-y-0 md:pl-0">
        <li><b>Normaali työnkulku:</b> osoita avoin lisäkeikka sopivalle siivoojalle.</li>
        <li><b>Poikkeustilanne:</b> paina Aino Virtasen kortissa "Ilmoita sairastapaus" ja jaa hänen 3 keikkaansa.</li>
        <li><b>Kenttänäkymä:</b> vaihda siivoojan mobiilinäkymään ja kuittaa keikka valmiiksi.</li>
      </ol>
      <button onClick={onClose} aria-label="Sulje opas"><X size={16} /></button>
    </div>);
}
