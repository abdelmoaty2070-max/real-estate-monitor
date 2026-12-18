import React, { useState } from 'react';
import { Activity, ExternalLink } from 'lucide-react';
import type { EventType, Locale, MonitorEvent } from '../types/monitor';

export interface EventsFeedProps {
  events: MonitorEvent[];
  selectedEventId: string | null;
  locale: Locale;
  onSelectEvent: (event: MonitorEvent) => void;
}

const EVENT_TYPE_META: Record<
  EventType,
  { ar: string; en: string; badgeClass: string }
> = {
  contract_award: {
    ar: 'ترسية عقد',
    en: 'Contract Award',
    badgeClass: 'rem-badge-milestone',
  },
  handover_start: {
    ar: 'بدء تسليم',
    en: 'Handover Start',
    badgeClass: 'rem-badge-ontrack',
  },
  progress_milestone: {
    ar: 'نسبة إنجاز',
    en: 'Progress Milestone',
    badgeClass: 'rem-badge-milestone',
  },
  delay_risk: {
    ar: 'تأخير / تعثر',
    en: 'Delay / Risk',
    badgeClass: 'rem-badge-delay',
  },
};

export const EventsFeed: React.FC<EventsFeedProps> = ({
  events,
  selectedEventId,
  locale,
  onSelectEvent,
}) => {
  const isAr = locale === 'ar';
  const [typeFilter, setTypeFilter] = useState<'ALL' | EventType>('ALL');

  const filtered =
    typeFilter === 'ALL'
      ? events
      : events.filter((evt) => evt.eventType === typeFilter);

  return (
    <section className="rem-card" aria-label={isAr ? 'سجل الأحداث المؤتمت' : 'Latest Automated Construction Events'}>
      <div className="rem-card-header">
        <div>
          <h2 className="rem-card-title">
            <Activity size={16} color="var(--color-primary)" />
            <span>{isAr ? 'سجل الأحداث الإنشائية المؤتمت' : 'Latest Automated Construction Events'}</span>
          </h2>
          <div className="rem-card-subtitle">
            {isAr ? `${filtered.length} حدث موثق بالمصدر` : `${filtered.length} source-verified events`}
          </div>
        </div>
      </div>

      <div className="rem-filter-bar">
        <button
          type="button"
          className={`rem-filter-chip ${typeFilter === 'ALL' ? 'active' : ''}`}
          onClick={() => setTypeFilter('ALL')}
        >
          {isAr ? 'الكل' : 'All'}
        </button>
        {(Object.keys(EVENT_TYPE_META) as EventType[]).map((type) => (
          <button
            key={type}
            type="button"
            className={`rem-filter-chip ${typeFilter === type ? 'active' : ''}`}
            onClick={() => setTypeFilter(type)}
          >
            {isAr ? EVENT_TYPE_META[type].ar : EVENT_TYPE_META[type].en}
          </button>
        ))}
      </div>

      <div className="rem-feed-list">
        {filtered.map((evt) => {
          const meta = EVENT_TYPE_META[evt.eventType];
          const isSelected = evt.id === selectedEventId;

          return (
            <article
              key={evt.id}
              className={`rem-feed-item ${isSelected ? 'selected' : ''}`}
              onClick={() => onSelectEvent(evt)}
            >
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 8, marginBottom: 6 }}>
                <span className={`rem-badge ${meta.badgeClass}`}>
                  {isAr ? meta.ar : meta.en}
                </span>
                <span style={{ fontSize: '0.74rem', fontWeight: 700, color: 'var(--color-primary)' }}>
                  {isAr ? `أثر ${evt.impactScore}` : `Impact ${evt.impactScore}`}
                </span>
              </div>

              <div style={{ fontWeight: 700, fontSize: '0.88rem', marginBottom: 2 }}>
                {isAr ? evt.project : evt.projectEn}
              </div>

              <div style={{ fontSize: '0.76rem', color: 'var(--text-secondary)', marginBottom: 6 }}>
                {isAr ? `${evt.developer} • ${evt.city}` : `${evt.developerEn} • ${evt.cityEn}`}
              </div>

              <p style={{ margin: '0 0 8px 0', fontSize: '0.8rem', color: 'var(--text-secondary)', lineHeight: 1.45 }}>
                {isAr ? evt.summary : evt.summaryEn}
              </p>

              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', fontSize: '0.74rem' }}>
                <a
                  href={evt.sourceUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={(e) => e.stopPropagation()}
                  style={{
                    color: 'var(--color-primary)',
                    fontWeight: 600,
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: 4,
                  }}
                >
                  <span>{isAr ? 'المصدر الأصلي' : 'Original Source'}</span>
                  <ExternalLink size={12} />
                </a>
                <span style={{ color: 'var(--text-secondary)' }}>
                  {new Date(evt.publishedAt).toLocaleDateString(isAr ? 'ar-SA' : 'en-GB', {
                    month: 'short',
                    day: 'numeric',
                  })}
                </span>
              </div>
            </article>
          );
        })}
      </div>
    </section>
  );
};

export default EventsFeed;
