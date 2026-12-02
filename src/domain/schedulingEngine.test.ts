import { describe, it, expect } from 'vitest';
import { evaluateCandidate, generateCustomerSms } from './schedulingEngine';
import type { Cleaner, CleaningVisit, District } from '../types/operations';

const cl = (o: Partial<Cleaner> = {}): Cleaner => ({ id: 'c', name: 'Testi Siivooja', role: 'Kotisiivooja', status: 'active',
  shiftStartMinutes: 450, shiftEndMinutes: 960, maxDailyWorkMinutes: 450, homeDistrict: 'Kupittaa',
  skills: ['Ylläpitosiivous'], petAllergy: false, keysHeld: [], ...o });
const vi = (id: string, start: number, dur: number, o: Partial<CleaningVisit> = {}): CleaningVisit => ({ id, customerName: 'Leena Koskinen',
  customerPhone: '', address: '', district: 'Kupittaa' as District, serviceType: 'Ylläpitosiivous', startMinutes: start, durationMinutes: dur,
  assignedCleanerId: null, status: 'scheduled', hasPets: false, accessMethod: 'Ovikoodi', accessNote: '', checklist: [], ...o });

describe('schedulingEngine', () => {
  it('estää suoran päällekkäisyyden', () => {
    const e = evaluateCandidate(vi('n', 540, 60), cl(), [vi('a', 480, 120, { assignedCleanerId: 'c' })]);
    expect(e.isHardBlocked).toBe(true);
    expect(e.blockReasons[0]).toContain('08:00–10:00');
  });
  it('estää liian lyhyen siirtymäajan (15 min, alkaa 10:10)', () => {
    const prev = vi('a', 480, 120, { district: 'Räntämäki', assignedCleanerId: 'c' });
    expect(evaluateCandidate(vi('n', 610, 60), cl(), [prev]).isHardBlocked).toBe(true);
    expect(evaluateCandidate(vi('n', 615, 60), cl(), [prev]).isHardBlocked).toBe(false);
  });
  it('estää lemmikkiallergisen lemmikkikodista mutta ei lemmikittömästä', () => {
    const a = cl({ petAllergy: true });
    expect(evaluateCandidate(vi('n', 600, 60, { hasPets: true }), a, []).blockReasons).toContain('Lemmikkiallergia (kohteessa lemmikkejä)');
    expect(evaluateCandidate(vi('n', 600, 60), a, []).isHardBlocked).toBe(false);
  });
  it('priorisoi lyhyen siirtymän ja hallussa olevan avaimen', () => {
    const v = vi('n', 600, 60);
    const near = evaluateCandidate(v, cl({ keysHeld: ['n'] }), []);
    const far = evaluateCandidate(v, cl({ homeDistrict: 'Runosmäki' }), []);
    expect(near.score).toBeGreaterThan(far.score);
    expect(near.positives).toContain('Asiakkaan avain jo hallussa');
  });
  it('varoittaa ylityöstä ja alentaa pisteitä', () => {
    const busy = [vi('a', 480, 360, { assignedCleanerId: 'c' })];
    const e = evaluateCandidate(vi('n', 870, 120), cl({ shiftEndMinutes: 1020 }), busy);
    expect(e.isHardBlocked).toBe(false);
    expect(e.warnings.join()).toContain('+30 min');
    expect(e.score).toBe(75);
  });
  it('muodostaa asiakas-SMS:n', () => {
    const sms = generateCustomerSms(vi('n', 630, 60), cl({ name: 'Emilia Nieminen' }));
    expect(sms).toContain('Hei Leena!');
    expect(sms).toContain('10:30');
    expect(sms).toContain('Emilia Nieminen');
  });
  it('varoittaa puuttuvasta osaamisesta', () => {
    const e = evaluateCandidate(vi('n', 600, 60, { serviceType: 'Ikkunanpesu' }), cl(), []);
    expect(e.warnings.join()).toContain('Ei merkittyä Ikkunanpesu-osaamista');
  });
});
