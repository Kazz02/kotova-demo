export const toHHMM = (m: number) => `${String(Math.floor(m / 60)).padStart(2, '0')}:${String(m % 60).padStart(2, '0')}`;
/** 330 -> "5,5 h" */
export const fmtHours = (m: number) => `${(Math.round(m / 6) / 10).toString().replace('.', ',')} h`;
export const fmtDuration = (m: number) => (m >= 60 ? `${Math.floor(m / 60)} h${m % 60 ? ` ${m % 60} min` : ''}` : `${m} min`);
export const visitEnd = (v: { startMinutes: number; durationMinutes: number }) => v.startMinutes + v.durationMinutes;
