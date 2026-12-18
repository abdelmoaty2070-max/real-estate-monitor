import React from 'react';
import type { DeveloperProfile, Locale, ProjectRecord } from '../types/monitor';

export interface TrackingOverviewProps {
  projects: ProjectRecord[];
  developers: DeveloperProfile[];
  locale: Locale;
}

export const TrackingOverview: React.FC<TrackingOverviewProps> = ({
  projects,
  developers,
  locale,
}) => {
  const isAr = locale === 'ar';

  const totalProjects = projects.length;
  const liveVerifiedCount = developers.filter((d) => d.liveVerified).length;
  const avgOnTime = developers.length
    ? Math.round(
        developers.reduce((acc, d) => acc + d.onTimeRate, 0) / developers.length
      )
    : 0;
  const delayedCount = projects.filter((p) => p.status === 'delayed').length;
  const avgDelayMonths = delayedCount > 0 ? (delayedCount * 1.4).toFixed(1) : '0.0';

  const cards = [
    {
      label: isAr ? 'إجمالي المشاريع المرصودة' : 'Tracked Projects',
      value: `${totalProjects}`,
      accent: 'var(--text-primary)',
    },
    {
      label: isAr ? 'مواقع موثقة بث حي' : 'Live Verified Sites',
      value: `${liveVerifiedCount}`,
      accent: 'var(--color-primary)',
    },
    {
      label: isAr ? 'متوسط التأخير (أشهر)' : 'Avg. Delay (Months)',
      value: `${avgDelayMonths}`,
      accent: 'var(--status-milestone)',
    },
    {
      label: isAr ? 'نسبة التسليم في الموعد' : 'On-Time Delivery Rate',
      value: `${avgOnTime}%`,
      accent: 'var(--status-ontrack)',
    },
  ];

  return (
    <section className="rem-overview-grid" aria-label={isAr ? 'ملخص المراقبة' : 'Tracking Overview'}>
      {cards.map((card) => (
        <div key={card.label} className="rem-kpi-card">
          <div className="rem-kpi-label">{card.label}</div>
          <div className="rem-kpi-value" style={{ color: card.accent }}>
            {card.value}
          </div>
        </div>
      ))}
    </section>
  );
};

export default TrackingOverview;
