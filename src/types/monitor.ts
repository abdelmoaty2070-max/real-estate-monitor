export type Locale = 'ar' | 'en';

export type CountryCode = 'UAE' | 'KSA';

export type EventType =
  | 'contract_award'
  | 'handover_start'
  | 'progress_milestone'
  | 'delay_risk';

export interface MonitorEvent {
  id: string;
  country: CountryCode;
  city: string;
  cityEn: string;
  lat: number;
  lng: number;
  developer: string;
  developerEn: string;
  project: string;
  projectEn: string;
  eventType: EventType;
  impactScore: number;
  summary: string;
  summaryEn: string;
  sourceName: string;
  sourceUrl: string;
  publishedAt: string;
}

export interface DeveloperProfile {
  id: string;
  name: string;
  nameEn: string;
  country: CountryCode;
  city: string;
  cityEn: string;
  complianceScore: number;
  onTimeRate: number;
  activeProjects: number;
  liveVerified: boolean;
  trend: 'up' | 'stable' | 'down';
}

export interface ProjectRecord {
  id: string;
  name: string;
  nameEn: string;
  developerId: string;
  country: CountryCode;
  city: string;
  cityEn: string;
  lat: number;
  lng: number;
  completionPct: number;
  status: 'on_track' | 'handover' | 'delayed';
  expectedHandover: string;
}
