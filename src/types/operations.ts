export type District = 'Keskusta' | 'Kupittaa' | 'Martinmäki' | 'Hirvensalo' | 'Runosmäki' | 'Räntämäki';
export type ServiceType = 'Ylläpitosiivous' | 'Muuttosiivous' | 'Ikkunanpesu' | 'Suursiivous';
export type VisitStatus = 'scheduled' | 'needs_reassignment' | 'reassigned' | 'completed';
export type AccessMethod = 'Ovikoodi' | 'Avain hallussa' | 'Asiakas kotona';
export type Role = 'supervisor' | 'cleaner';

export interface Cleaner {
  id: string; name: string; role: string; status: 'active' | 'sick';
  shiftStartMinutes: number; shiftEndMinutes: number; maxDailyWorkMinutes: number;
  homeDistrict: District; skills: ServiceType[]; petAllergy: boolean; keysHeld: string[];
}
export interface CleaningVisit {
  id: string; customerName: string; customerPhone: string; address: string; district: District;
  serviceType: ServiceType; startMinutes: number; durationMinutes: number;
  assignedCleanerId: string | null; status: VisitStatus; previousCleanerName?: string;
  hasPets: boolean; petInfo?: string; accessMethod: AccessMethod; accessNote: string;
  checklist: { id: string; label: string; done: boolean }[];
}
export interface CandidateEvaluation {
  cleaner: Cleaner; score: number; isHardBlocked: boolean; blockReasons: string[];
  warnings: string[]; positives: string[]; estimatedTravelMinutes: number; projectedWorkMinutes: number;
}
export interface AuditEvent {
  id: string; timestamp: string; type: 'sick_leave' | 'assigned' | 'reassigned' | 'completed';
  summary: string; smsDraft?: string;
}
export interface AppState { cleaners: Cleaner[]; visits: CleaningVisit[]; audit: AuditEvent[]; }
export type Action =
  | { type: 'sick'; cleanerId: string } | { type: 'unsick'; cleanerId: string }
  | { type: 'assign'; visitId: string; cleanerId: string }
  | { type: 'complete'; visitId: string } | { type: 'toggleCheck'; visitId: string; itemId: string }
  | { type: 'reset' };
