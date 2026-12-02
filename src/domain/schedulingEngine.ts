import type { CandidateEvaluation, Cleaner, CleaningVisit } from '../types/operations';
import { travelMinutes } from '../data/travelMatrix';
import { fmtHours, toHHMM, visitEnd } from './timeUtils';

export const cleanerVisits = (id: string, visits: CleaningVisit[]) =>
  visits.filter(v => v.assignedCleanerId === id).sort((a, b) => a.startMinutes - b.startMinutes);

export const workMinutes = (id: string, visits: CleaningVisit[]) =>
  cleanerVisits(id, visits).reduce((s, v) => s + v.durationMinutes, 0);

export function evaluateCandidate(visit: CleaningVisit, cleaner: Cleaner, allVisits: CleaningVisit[]): CandidateEvaluation {
  const others = cleanerVisits(cleaner.id, allVisits).filter(v => v.id !== visit.id);
  const prev = [...others].filter(v => v.startMinutes < visit.startMinutes).pop();
  const travel = travelMinutes(prev ? prev.district : cleaner.homeDistrict, visit.district);
  const current = others.reduce((s, v) => s + v.durationMinutes, 0);
  const projected = current + visit.durationMinutes;
  const blockReasons: string[] = [], warnings: string[] = [], positives: string[] = [];

  for (const o of others) {
    const gap = travelMinutes(o.district, visit.district);
    if (!(visitEnd(o) + gap <= visit.startMinutes || visitEnd(visit) + gap <= o.startMinutes))
      blockReasons.push(`Päällekkäinen keikka (${toHHMM(o.startMinutes)}–${toHHMM(visitEnd(o))}) tai riittämätön siirtymäaika`);
  }
  if (visit.hasPets && cleaner.petAllergy) blockReasons.push('Lemmikkiallergia (kohteessa lemmikkejä)');
  if (visitEnd(visit) > cleaner.shiftEndMinutes + 60) blockReasons.push('Ylittää työvuoron päättymisajan selvästi');

  let score = 70;
  if (travel <= 10) { score += 15; positives.push(`Lyhyt siirtymä (${travel} min)`); }
  else if (travel >= 20) { score -= 10; warnings.push(`Pitkä siirtymä (${travel} min)`); }
  if (cleaner.keysHeld.includes(visit.id)) { score += 15; positives.push('Asiakkaan avain jo hallussa'); }
  if (cleaner.skills.includes(visit.serviceType)) { score += 5; positives.push(`Osaaminen: ${visit.serviceType}`); }
  else { score -= 25; warnings.push(`Ei merkittyä ${visit.serviceType}-osaamista`); }
  if (projected > cleaner.maxDailyWorkMinutes) {
    score -= 15; warnings.push(`Ylittää ${fmtHours(cleaner.maxDailyWorkMinutes)} tavoitetyöajan (+${projected - cleaner.maxDailyWorkMinutes} min)`);
  }
  if (current < cleaner.maxDailyWorkMinutes * 0.5) { score += 10; positives.push('Hyvin tilaa päivän työajassa'); }

  return { cleaner, score: Math.max(0, Math.min(100, score)), isHardBlocked: blockReasons.length > 0,
    blockReasons: [...new Set(blockReasons)], warnings, positives, estimatedTravelMinutes: travel, projectedWorkMinutes: projected };
}

export function evaluateCandidatesForVisit(visit: CleaningVisit, cleaners: Cleaner[], allVisits: CleaningVisit[]): CandidateEvaluation[] {
  const all = cleaners.filter(c => c.status !== 'sick').map(c => evaluateCandidate(visit, c, allVisits));
  const free = all.filter(e => !e.isHardBlocked).sort((a, b) => b.score - a.score);
  const blocked = all.filter(e => e.isHardBlocked).sort((a, b) => b.score - a.score);
  return [...free, ...blocked];
}

export function generateCustomerSms(visit: CleaningVisit, newCleaner: Cleaner): string {
  const first = visit.customerName.split(' ')[0];
  return `Hei ${first}! Tänään klo ${toHHMM(visit.startMinutes)} sovitun ${visit.serviceType.toLowerCase()}-käynnin tekee sairastapauksen vuoksi kokenut siivoojamme ${newCleaner.name}. Aikataulu ja sovitut tehtävät pysyvät ennallaan. Terveisin Kotova Oy`;
}
