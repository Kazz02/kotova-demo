import type { AppState, Cleaner, CleaningVisit, District, ServiceType, AccessMethod } from '../types/operations';
const t = (h: number, m = 0) => h * 60 + m;
const LISTS: Record<ServiceType, string[]> = {
  Ylläpitosiivous: ['Pölyjen pyyhintä', 'Lattioiden imurointi ja moppaus', 'Keittiön ja kylpyhuoneen pintojen puhdistus'],
  Muuttosiivous: ['Kaappien sisäpuolet', 'Uuni ja jääkaappi', 'Ikkunalasien sisäpuoli', 'Lattiat ja kynnykset'],
  Ikkunanpesu: ['Ikkunoiden pesu sisä- ja ulkopuolelta', 'Karmien ja pellitysten pyyhintä', 'Ikkunalautojen kuivaus'],
  Suursiivous: ['Kaikkien tasojen perusteellinen pesu', 'Kodinkoneiden puhdistus', 'Lattioiden kone- tai käsinpesu', 'Kylpyhuoneen kalkinpoisto'],
};
const V = (n: number, customerName: string, address: string, district: District, serviceType: ServiceType, start: number, dur: number,
  cleaner: string | null, hasPets: boolean, petInfo: string | undefined, accessMethod: AccessMethod, accessNote: string): CleaningVisit => ({
  id: `visit-${n}`, customerName, customerPhone: `040 555 01${String(n).padStart(2, '0')}`, address, district, serviceType,
  startMinutes: start, durationMinutes: dur, assignedCleanerId: cleaner, status: 'scheduled', hasPets, petInfo, accessMethod, accessNote,
  checklist: LISTS[serviceType].map((label, i) => ({ id: `c${i}`, label, done: false })),
});
const C = (id: string, name: string, role: string, s: number, e: number, home: District, skills: ServiceType[], allergy: boolean, keys: string[]): Cleaner =>
  ({ id, name, role, status: 'active', shiftStartMinutes: s, shiftEndMinutes: e, maxDailyWorkMinutes: 450, homeDistrict: home, skills, petAllergy: allergy, keysHeld: keys });
const Y: ServiceType = 'Ylläpitosiivous', M: ServiceType = 'Muuttosiivous', I: ServiceType = 'Ikkunanpesu', S: ServiceType = 'Suursiivous';

export const initialState = (): AppState => ({
  cleaners: [
    C('c-aino', 'Aino Virtanen', 'Kotisiivooja', t(7, 30), t(16), 'Kupittaa', [Y, M, I], false, ['visit-1']),
    C('c-mikko', 'Mikko Laine', 'Tiiminvetäjä', t(7, 30), t(16, 30), 'Keskusta', [Y, M, I, S], false, ['visit-2']),
    C('c-sanna', 'Sanna Korhonen', 'Kotisiivooja', t(8), t(16), 'Martinmäki', [Y, S], true, []),
    C('c-emilia', 'Emilia Nieminen', 'Kotisiivooja', t(7, 30), t(15, 30), 'Kupittaa', [Y, M], false, []),
    C('c-joonas', 'Joonas Mäkelä', 'Erikoissiivooja', t(8), t(16, 30), 'Runosmäki', [Y, I, M], false, []),
  ],
  visits: [
    V(1, 'Leena Koskinen', 'Martinkatu 4 B 12', 'Martinmäki', Y, t(8), 120, 'c-aino', true, 'Kiltti kultainennoutaja', 'Ovikoodi', 'Ovikoodi 4812#'),
    V(2, 'Pekka Salonen', 'Kupittaankatu 22 A 5', 'Kupittaa', M, t(10, 30), 150, 'c-aino', false, undefined, 'Avain hallussa', 'Avain lukkoboksissa, koodi 0925'),
    V(3, 'Taina Lindholm', 'Eerikinkatu 18 C 31', 'Keskusta', I, t(13, 30), 120, 'c-aino', false, undefined, 'Asiakas kotona', 'Soita summeria, 3. krs'),
    V(4, 'Helmi Rantanen', 'Uudenmaantie 9 A 2', 'Kupittaa', Y, t(13, 30), 90, null, false, undefined, 'Ovikoodi', 'Ovikoodi 7731#'),
    V(5, 'Jukka Heikkilä', 'Aurakatu 11 A 7', 'Keskusta', S, t(7, 45), 150, 'c-mikko', false, undefined, 'Avain hallussa', 'Avain toimiston avainkaapissa'),
    V(6, 'Marja Ahonen', 'Martinkatu 21 B 3', 'Martinmäki', Y, t(10, 30), 150, 'c-mikko', true, '2 sisäkissaa', 'Ovikoodi', 'Ovikoodi 2290#'),
    V(7, 'Kaisa Mattila', 'Martinkatu 30 A 8', 'Martinmäki', Y, t(8, 30), 120, 'c-sanna', false, undefined, 'Ovikoodi', 'Ovikoodi 1357#'),
    V(8, 'Olli Hakala', 'Yliopistonkatu 25 B 14', 'Keskusta', Y, t(11), 120, 'c-sanna', false, undefined, 'Asiakas kotona', 'Asiakas avaa oven'),
    V(9, 'Riitta Oksanen', 'Räntämäentie 6 A 1', 'Räntämäki', S, t(13, 30), 120, 'c-sanna', false, undefined, 'Avain hallussa', 'Avain postilaatikossa, koodi 5566'),
    V(10, 'Antti Lehto', 'Rieskalähteentie 40 A 9', 'Kupittaa', Y, t(8), 90, 'c-emilia', false, undefined, 'Ovikoodi', 'Ovikoodi 8080#'),
    V(11, 'Sirpa Kallio', 'Kupittaankatu 5 B 17', 'Kupittaa', Y, t(14), 90, 'c-emilia', true, 'Pieni villakoira', 'Asiakas kotona', 'Asiakas kotona klo 14 alkaen'),
    V(12, 'Veikko Rinne', 'Runosmäentie 3 A 4', 'Runosmäki', I, t(11), 120, 'c-joonas', false, undefined, 'Ovikoodi', 'Ovikoodi 3141#'),
    V(13, 'Hanna Peltola', 'Runosmäentie 15 C 22', 'Runosmäki', I, t(15, 45), 45, 'c-joonas', false, undefined, 'Asiakas kotona', 'Parvekelasit, asiakas kotona'),
  ],
  audit: [],
});
