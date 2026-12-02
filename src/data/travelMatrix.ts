import type { District } from '../types/operations';
const M: Record<string, number> = {
  'Keskusta|Kupittaa': 10, 'Keskusta|Martinmäki': 10, 'Kupittaa|Martinmäki': 10,
  'Keskusta|Räntämäki': 15, 'Keskusta|Runosmäki': 15, 'Kupittaa|Räntämäki': 15, 'Kupittaa|Hirvensalo': 15,
  'Martinmäki|Runosmäki': 15, 'Keskusta|Hirvensalo': 20, 'Kupittaa|Runosmäki': 20,
  'Martinmäki|Räntämäki': 20, 'Martinmäki|Hirvensalo': 20, 'Räntämäki|Runosmäki': 20,
  'Hirvensalo|Räntämäki': 25, 'Hirvensalo|Runosmäki': 25,
};
/** Siirtymäaika minuutteina kaupunginosien välillä (symmetrinen). */
export function travelMinutes(a: District, b: District): number {
  if (a === b) return 5;
  return M[`${a}|${b}`] ?? M[`${b}|${a}`] ?? 20;
}
