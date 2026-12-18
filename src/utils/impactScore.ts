import type { EventType, MonitorEvent } from '../types/monitor';

const EVENT_TYPE_BASE_WEIGHT: Record<EventType, number> = {
  delay_risk: 82,
  contract_award: 78,
  handover_start: 74,
  progress_milestone: 64,
};

export interface ImpactFactors {
  eventType: EventType;
  publishedAt: string;
  hasOfficialSource?: boolean;
  isMegaProject?: boolean;
}

/**
 * Calculates a deterministic Impact Score between 0 and 100
 * based on event criticality, recency, source authority, and project scale.
 */
export function calculateImpactScore(factors: ImpactFactors): number {
  let score = EVENT_TYPE_BASE_WEIGHT[factors.eventType] ?? 60;

  // Recency boost (up to +10 within 48 hours)
  const publishedTime = new Date(factors.publishedAt).getTime();
  if (!Number.isNaN(publishedTime)) {
    const ageHours = Math.max(0, (Date.now() - publishedTime) / (1000 * 60 * 60));
    if (ageHours <= 24) {
      score += 10;
    } else if (ageHours <= 72) {
      score += 6;
    } else if (ageHours <= 168) {
      score += 2;
    }
  }

  if (factors.hasOfficialSource) {
    score += 5;
  }

  if (factors.isMegaProject) {
    score += 5;
  }

  return Math.max(0, Math.min(100, Math.round(score)));
}

/**
 * Selects the highest-impact event (spotlightEvent) for the GulfMap auto-flyTo.
 * Breaks ties using the most recent publishedAt timestamp.
 */
export function getSpotlightEvent(events: MonitorEvent[]): MonitorEvent | null {
  if (!events.length) return null;

  return [...events].sort((a, b) => {
    if (b.impactScore !== a.impactScore) {
      return b.impactScore - a.impactScore;
    }
    return new Date(b.publishedAt).getTime() - new Date(a.publishedAt).getTime();
  })[0];
}

/**
 * Returns events sorted by impactScore descending, then publishedAt descending.
 */
export function sortEventsByImpact(events: MonitorEvent[]): MonitorEvent[] {
  return [...events].sort((a, b) => {
    if (b.impactScore !== a.impactScore) {
      return b.impactScore - a.impactScore;
    }
    return new Date(b.publishedAt).getTime() - new Date(a.publishedAt).getTime();
  });
}
