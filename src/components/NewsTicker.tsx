import React from 'react';
import type { Locale, MonitorEvent } from '../types/monitor';

export interface NewsTickerProps {
  events: MonitorEvent[];
  locale: Locale;
  onSelectEvent: (event: MonitorEvent) => void;
}

export const NewsTicker: React.FC<NewsTickerProps> = ({
  events,
  locale,
  onSelectEvent,
}) => {
  const isAr = locale === 'ar';

  return (
    <div className="rem-ticker" aria-label={isAr ? 'شريط الأخبار الحي' : 'Live Updates Ticker'}>
      <div className="rem-ticker-inner">
        <span className="rem-ticker-label">
          {isAr ? 'تحديثات آلية' : 'LIVE FEED'}
        </span>

        <div className="rem-ticker-track">
          {events.map((evt) => (
            <button
              key={evt.id}
              type="button"
              className="rem-ticker-item"
              onClick={() => onSelectEvent(evt)}
            >
              <strong style={{ color: 'var(--color-primary)' }}>
                [{evt.impactScore}]
              </strong>
              <span style={{ fontWeight: 600 }}>
                {isAr ? evt.city : evt.cityEn}
              </span>
              <span style={{ color: 'var(--text-secondary)' }}>—</span>
              <span>{isAr ? evt.project : evt.projectEn}</span>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
};

export default NewsTicker;
